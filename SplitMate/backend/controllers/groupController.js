const db = require('../config/database');
const {
  sendInvitation
} = require('../utils/email');
exports.list = async (req, res, next) => {
  try {
    const [groups] = await db.execute('SELECT g.groupId,g.groupName,g.category,g.description,g.createdBy,g.createdAt,(SELECT COUNT(*) FROM groupMembers x WHERE x.groupId=g.groupId) memberCount FROM `groups` g JOIN groupMembers gm ON gm.groupId=g.groupId WHERE gm.userId=? ORDER BY g.createdAt DESC', [req.user.userId]);
    res.json({
      success: true,
      groups
    });
  } catch (e) {
    next(e);
  }
};
exports.create = async (req, res, next) => {
  const groupName = String(req.body.groupName || '').trim(),
    category = String(req.body.category || 'Other'),
    description = String(req.body.description || '').trim();
  if (groupName.length < 2 || groupName.length > 100) return res.status(400).json({
    success: false,
    message: 'Group name must be 2–100 characters.'
  });
  if (!['Travel', 'Home', 'Trip', 'Food', 'Other'].includes(category)) return res.status(400).json({
    success: false,
    message: 'Choose a valid category.'
  });
  let c;
  try {
    c = await db.getConnection();
    await c.beginTransaction();
    const [result] = await c.execute('INSERT INTO `groups` (groupName,createdBy,category,description) VALUES (?,?,?,?)', [groupName, req.user.userId, category, description]);
    await c.execute('INSERT IGNORE INTO groupMembers (groupId,userId) VALUES (?,?)', [result.insertId, req.user.userId]);
    await c.commit();
    res.status(201).json({
      success: true,
      message: 'Group created.',
      group: {
        groupId: result.insertId,
        groupName,
        category,
        description,
        createdBy: req.user.userId,
        memberCount: 1
      }
    });
  } catch (e) {
    if (c) await c.rollback();
    next(e);
  } finally {
    if (c) c.release();
  }
};
exports.details = async (req, res, next) => {
  try {
    const id = Number(req.params.groupId);
    const [g] = await db.execute('SELECT g.* FROM `groups` g JOIN groupMembers gm ON gm.groupId=g.groupId WHERE g.groupId=? AND gm.userId=?', [id, req.user.userId]);
    if (!g.length) return res.status(404).json({
      success: false,
      message: 'Group not found or you are not a member.'
    });
    const [members] = await db.execute('SELECT u.userId,u.fullName,u.email,gm.joinedAt FROM groupMembers gm JOIN users u ON u.userId=gm.userId WHERE gm.groupId=? ORDER BY u.fullName', [id]);
    const [expenses] = await db.execute('SELECT e.*,p.fullName paidByName,a.fullName addedByName FROM expenses e JOIN users p ON p.userId=e.paidByUserId JOIN users a ON a.userId=e.createdByUserId WHERE e.groupId=? ORDER BY e.createdAt DESC', [id]);
    const [shares] = await db.execute('SELECT es.expenseId,es.userId,es.shareAmount,u.fullName FROM expenseShares es JOIN users u ON u.userId=es.userId JOIN expenses e ON e.expenseId=es.expenseId WHERE e.groupId=?', [id]);
    const [settlements] = await db.execute('SELECT s.*,f.fullName fromName,t.fullName toName FROM settlements s JOIN users f ON f.userId=s.paidByUserId JOIN users t ON t.userId=s.receivedByUserId WHERE s.groupId=? ORDER BY s.settledAt DESC', [id]);
    res.json({
      success: true,
      group: g[0],
      members,
      expenses: expenses.map(e => ({
        ...e,
        createdBy: e.createdByUserId,
        paidBy: e.paidByUserId,
        shares: shares.filter(s => s.expenseId === e.expenseId)
      })),
      settlements: settlements.map(s => ({
        ...s,
        fromUserId: s.paidByUserId,
        toUserId: s.receivedByUserId,
        createdAt: s.settledAt
      }))
    });
  } catch (e) {
    next(e);
  }
};
exports.invite = async (req, res, next) => {
  try {
    const groupId = Number(req.params.groupId),
      email = String(req.body.email || '').trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({
      success: false,
      message: 'Enter a valid email.'
    });
    const [g] = await db.execute('SELECT g.groupName,u.fullName inviter FROM `groups` g JOIN groupMembers gm ON gm.groupId=g.groupId JOIN users u ON u.userId=? WHERE g.groupId=? AND gm.userId=?', [req.user.userId, groupId, req.user.userId]);
    if (!g.length) return res.status(404).json({
      success: false,
      message: 'Group not found or you are not a member.'
    });
    const [users] = await db.execute('SELECT userId,email FROM users WHERE email=?', [email]);
    if (!users.length) return res.status(404).json({
      success: false,
      message: 'Only registered users can be invited. Ask them to register first.'
    });
    const invitee = users[0];
    if (invitee.userId === req.user.userId) return res.status(400).json({
      success: false,
      message: 'You cannot invite yourself.'
    });
    const [members] = await db.execute('SELECT 1 FROM groupMembers WHERE groupId=? AND userId=?', [groupId, invitee.userId]);
    if (members.length) return res.status(409).json({
      success: false,
      message: 'This person is already a group member.'
    });
    const [pending] = await db.execute('SELECT invitationId FROM invitations WHERE groupId=? AND invitedUserId=? AND status="Pending"', [groupId, invitee.userId]);
    if (pending.length) return res.status(409).json({
      success: false,
      message: 'An invitation is already pending.'
    });
    const [result] = await db.execute('INSERT INTO invitations (groupId,invitedBy,invitedUserId,status) VALUES (?,?,?,"Pending")', [groupId, req.user.userId, invitee.userId]);
    let emailResult;
    try {
      emailResult = await sendInvitation({
        to: invitee.email,
        inviter: g[0].inviter,
        groupName: g[0].groupName,
        accepted: false
      });
    } catch (e) {
      console.error('SMTP send failed:', e.message);
      emailResult = {
        sent: false,
        reason: 'Email delivery failed; invitation was saved.'
      };
    }
    res.status(201).json({
      success: true,
      message: 'Invitation saved. The user must accept to join the group.',
      invitation: {
        invitationId: result.insertId,
        email: invitee.email,
        status: 'Pending'
      },
      email: emailResult
    });
  } catch (e) {
    next(e);
  }
};
exports.myInvitations = async (req, res, next) => {
  try {
    const [invitations] = await db.execute('SELECT i.invitationId,i.status,i.createdAt,g.groupId,g.groupName,u.fullName invitedByName,invitee.email FROM invitations i JOIN `groups` g ON g.groupId=i.groupId JOIN users u ON u.userId=i.invitedBy JOIN users invitee ON invitee.userId=i.invitedUserId WHERE i.status="Pending" AND i.invitedUserId=? ORDER BY i.createdAt DESC', [req.user.userId]);
    res.json({
      success: true,
      invitations
    });
  } catch (e) {
    next(e);
  }
};
exports.respondInvitation = async (req, res, next) => {
  try {
    const id = Number(req.params.invitationId),
      status = req.body.action === 'accept' ? 'Accepted' : req.body.action === 'reject' ? 'Rejected' : null;
    if (!status) return res.status(400).json({
      success: false,
      message: 'Action must be accept or reject.'
    });
    const [rows] = await db.execute('SELECT * FROM invitations WHERE invitationId=? AND invitedUserId=? AND status="Pending"', [id, req.user.userId]);
    if (!rows.length) return res.status(404).json({
      success: false,
      message: 'Invitation not found.'
    });
    let c;
    try {
      c = await db.getConnection();
      await c.beginTransaction();
      await c.execute('UPDATE invitations SET status=?,respondedAt=CURRENT_TIMESTAMP WHERE invitationId=?', [status, id]);
      if (status === 'Accepted') await c.execute('INSERT IGNORE INTO groupMembers (groupId,userId) VALUES (?,?)', [rows[0].groupId, req.user.userId]);
      await c.commit();
    } catch (e) {
      if (c) await c.rollback();
      throw e;
    } finally {
      if (c) c.release();
    }
    res.json({
      success: true,
      message: status === 'Accepted' ? 'Invitation accepted. You joined the group.' : 'Invitation rejected.'
    });
  } catch (e) {
    next(e);
  }
};
