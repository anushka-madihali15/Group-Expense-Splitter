const db = require('../config/database'),
  PDFDocument = require('pdfkit'),
  {
    minimizePayments
  } = require('../utils/settlement');
async function groupData(groupId, userId) {
  const [g] = await db.execute('SELECT g.* FROM `groups` g JOIN groupMembers gm ON gm.groupId=g.groupId WHERE g.groupId=? AND gm.userId=?', [groupId, userId]);
  if (!g.length) return null;
  const [members] = await db.execute('SELECT u.userId,u.fullName,u.email FROM groupMembers gm JOIN users u ON u.userId=gm.userId WHERE gm.groupId=?', [groupId]);
  const [shares] = await db.execute('SELECT e.paidByUserId paidBy,es.userId,es.shareAmount FROM expenses e JOIN expenseShares es ON es.expenseId=e.expenseId WHERE e.groupId=?', [groupId]);
  const [settlements] = await db.execute('SELECT paidByUserId fromUserId,receivedByUserId toUserId,amount FROM settlements WHERE groupId=?', [groupId]);
  const map = new Map(members.map(m => [Number(m.userId), {
    ...m,
    balance: 0
  }]));
  for (const s of shares) {
    if (map.has(Number(s.paidBy))) map.get(Number(s.paidBy)).balance += Number(s.shareAmount);
    if (map.has(Number(s.userId))) map.get(Number(s.userId)).balance -= Number(s.shareAmount);
  }
  for (const s of settlements) {
    if (map.has(Number(s.fromUserId))) map.get(Number(s.fromUserId)).balance += Number(s.amount);
    if (map.has(Number(s.toUserId))) map.get(Number(s.toUserId)).balance -= Number(s.amount);
  }
  const balances = [...map.values()].map(m => ({
    ...m,
    balance: Math.round(m.balance * 100) / 100
  }));
  return {
    group: g[0],
    balances,
    transfers: minimizePayments(balances)
  };
}
exports.balances = async (req, res, next) => {
  try {
    const d = await groupData(Number(req.params.groupId), req.user.userId);
    if (!d) return res.status(404).json({
      success: false,
      message: 'Group not found or you are not a member.'
    });
    res.json({
      success: true,
      balances: d.balances,
      transfers: d.transfers
    });
  } catch (e) {
    next(e);
  }
};
exports.dashboard = async (req, res, next) => {
  try {
    const uid = Number(req.user.userId);
    const [shares] = await db.execute('SELECT e.paidByUserId paidBy,es.userId,es.shareAmount FROM expenses e JOIN expenseShares es ON es.expenseId=e.expenseId JOIN groupMembers gm ON gm.groupId=e.groupId AND gm.userId=?', [uid]);
    const [settlements] = await db.execute('SELECT s.paidByUserId fromUserId,s.receivedByUserId toUserId,s.amount FROM settlements s JOIN groupMembers gm ON gm.groupId=s.groupId AND gm.userId=?', [uid]);
    let total = 0;
    for (const s of shares) {
      if (Number(s.paidBy) === uid) total += Number(s.shareAmount);
      if (Number(s.userId) === uid) total -= Number(s.shareAmount);
    }
    for (const s of settlements) {
      if (Number(s.fromUserId) === uid) total += Number(s.amount);
      if (Number(s.toUserId) === uid) total -= Number(s.amount);
    }
    const [inv] = await db.execute('SELECT COUNT(*) count FROM invitations WHERE invitedUserId=? AND status="Pending"', [uid]);
    const [activity] = await db.execute('SELECT e.title,e.amount,e.createdAt,g.groupName,u.fullName FROM expenses e JOIN `groups` g ON g.groupId=e.groupId JOIN users u ON u.userId=e.createdByUserId JOIN groupMembers gm ON gm.groupId=e.groupId AND gm.userId=? ORDER BY e.createdAt DESC LIMIT 5', [uid]);
    res.json({
      success: true,
      totalBalance: Math.round(total * 100) / 100,
      pendingInvitations: Number(inv[0].count),
      recentActivity: activity
    });
  } catch (e) {
    next(e);
  }
};
exports.settle = async (req, res, next) => {
  try {
    const groupId = Number(req.params.groupId),
      from = Number(req.body.fromUserId),
      to = Number(req.body.toUserId),
      amount = Number(req.body.amount),
      note = String(req.body.note || '').trim();
    const [g] = await db.execute('SELECT 1 FROM groupMembers WHERE groupId=? AND userId=?', [groupId, req.user.userId]);
    if (!g.length) return res.status(404).json({
      success: false,
      message: 'Group not found or you are not a member.'
    });
    const [m] = await db.execute('SELECT userId FROM groupMembers WHERE groupId=? AND userId IN (?,?)', [groupId, from, to]);
    if (m.length !== 2) return res.status(400).json({
      success: false,
      message: 'Both people must be group members.'
    });
    if (from === to || !Number.isFinite(amount) || amount <= 0 || amount > 100000000) return res.status(400).json({
      success: false,
      message: 'Enter a valid amount and two different members.'
    });
    const [result] = await db.execute('INSERT INTO settlements (groupId,paidByUserId,receivedByUserId,amount,recordedByUserId,note) VALUES (?,?,?,?,?,?)', [groupId, from, to, Math.round(amount * 100) / 100, req.user.userId, note || null]);
    res.status(201).json({
      success: true,
      message: 'Settlement recorded.',
      settlementId: result.insertId
    });
  } catch (e) {
    next(e);
  }
};
exports.pdf = async (req, res, next) => {
  try {
    const d = await groupData(Number(req.params.groupId), req.user.userId);
    if (!d) return res.status(404).json({
      success: false,
      message: 'Group not found or you are not a member.'
    });
    const [expenses] = await db.execute('SELECT e.title,e.amount,e.createdAt,u.fullName paidByName FROM expenses e JOIN users u ON u.userId=e.paidByUserId WHERE e.groupId=? ORDER BY e.createdAt', [req.params.groupId]);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="group-${req.params.groupId}-summary.pdf"`);
    const doc = new PDFDocument({
      margin: 48
    });
    doc.pipe(res);
    doc.fillColor('#123047').fontSize(22).text('SplitMate — Group Summary');
    doc.moveDown(.4).fontSize(16).text(d.group.groupName);
    doc.moveDown().fontSize(14).text('Member balances');
    d.balances.forEach(m => doc.moveDown(.25).fillColor(m.balance >= 0 ? '#168653' : '#c43d4b').fontSize(10).text(`${m.fullName}: ${m.balance >= 0 ? 'gets back' : 'owes'} ₹${Math.abs(m.balance).toFixed(2)}`));
    doc.moveDown().fillColor('#123047').fontSize(14).text('Suggested payments');
    if (!d.transfers.length) doc.fontSize(10).text('Everyone is settled up.');else d.transfers.forEach(t => doc.fontSize(10).text(`${t.fromName} pays ${t.toName}: ₹${t.amount.toFixed(2)}`));
    doc.moveDown().fontSize(14).text('Expenses');
    expenses.forEach(e => doc.moveDown(.25).fontSize(10).fillColor('#333').text(`${e.title} — ₹${Number(e.amount).toFixed(2)} — paid by ${e.paidByName} — ${new Date(e.createdAt).toLocaleDateString()}`));
    doc.end();
  } catch (e) {
    next(e);
  }
};
