const db = require('../config/database');
exports.create = async (req, res, next) => {
  let c;
  try {
    const groupId = Number(req.params.groupId),
      title = String(req.body.title || '').trim(),
      amount = Number(req.body.amount),
      paidBy = Number(req.body.paidBy),
      splitType = req.body.splitType === 'Custom' ? 'Unequal' : 'Equal',
      input = Array.isArray(req.body.shares) ? req.body.shares : [];
    const [memberRows] = await db.execute('SELECT userId FROM groupMembers WHERE groupId=?', [groupId]);
    const isMember = id => memberRows.some(m => Number(m.userId) === Number(id));
    if (!isMember(req.user.userId)) return res.status(404).json({
      success: false,
      message: 'Group not found or you are not a member.'
    });
    if (title.length < 2 || title.length > 150) return res.status(400).json({
      success: false,
      message: 'Expense title must be 2–150 characters.'
    });
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) return res.status(400).json({
      success: false,
      message: 'Enter a valid positive amount.'
    });
    if (!Number.isInteger(paidBy) || !isMember(paidBy)) return res.status(400).json({
      success: false,
      message: 'Payer must be a group member.'
    });
    const ids = [...new Set(input.map(x => Number(x.userId)))];
    if (!ids.length || ids.length !== input.length || ids.some(id => !Number.isInteger(id) || !isMember(id))) return res.status(400).json({
      success: false,
      message: 'Select unique valid group members to share this expense.'
    });
    let shares;
    if (splitType === 'Unequal') {
      shares = input.map(x => ({
        userId: Number(x.userId),
        shareAmount: Number(x.shareAmount)
      }));
      if (shares.some(x => !Number.isFinite(x.shareAmount) || x.shareAmount < 0)) return res.status(400).json({
        success: false,
        message: 'Custom shares must be non-negative amounts.'
      });
      if (Math.abs(shares.reduce((s, x) => s + x.shareAmount, 0) - amount) > 0.011) return res.status(400).json({
        success: false,
        message: 'Custom shares must add up to the expense total.'
      });
      shares = shares.map(x => ({
        ...x,
        shareAmount: Math.round(x.shareAmount * 100) / 100
      }));
      if (Math.abs(shares.reduce((s, x) => s + x.shareAmount, 0) - amount) > 0.011) return res.status(400).json({
        success: false,
        message: 'Rounded custom shares must equal the expense total.'
      });
    } else {
      const cents = Math.round(amount * 100),
        base = Math.floor(cents / ids.length),
        remainder = cents % ids.length;
      shares = ids.map((userId, i) => ({
        userId,
        shareAmount: (base + (i < remainder ? 1 : 0)) / 100
      }));
    }
    c = await db.getConnection();
    await c.beginTransaction();
    const [result] = await c.execute('INSERT INTO expenses (groupId,title,amount,paidByUserId,createdByUserId,splitType,expenseDate) VALUES (?,?,?,?,?,?,CURRENT_DATE)', [groupId, title, Math.round(amount * 100) / 100, paidBy, req.user.userId, splitType]);
    for (const share of shares) await c.execute('INSERT INTO expenseShares (expenseId,userId,shareAmount) VALUES (?,?,?)', [result.insertId, share.userId, share.shareAmount]);
    await c.commit();
    res.status(201).json({
      success: true,
      message: 'Expense added.',
      expense: {
        expenseId: result.insertId,
        groupId,
        title,
        amount,
        paidBy,
        createdBy: req.user.userId,
        splitType: splitType === 'Unequal' ? 'Custom' : 'Equal',
        shares
      }
    });
  } catch (e) {
    if (c) await c.rollback();
    next(e);
  } finally {
    if (c) c.release();
  }
};
exports.remove = async (req, res, next) => {
  try {
    const [rows] = await db.execute('SELECT e.createdByUserId FROM expenses e JOIN groupMembers gm ON gm.groupId=e.groupId AND gm.userId=? WHERE e.expenseId=?', [req.user.userId, Number(req.params.expenseId)]);
    if (!rows.length) return res.status(404).json({
      success: false,
      message: 'Expense not found.'
    });
    if (Number(rows[0].createdByUserId) !== Number(req.user.userId)) return res.status(403).json({
      success: false,
      message: 'Only the person who added this expense can delete it.'
    });
    await db.execute('DELETE FROM expenses WHERE expenseId=?', [Number(req.params.expenseId)]);
    res.json({
      success: true,
      message: 'Expense deleted.'
    });
  } catch (e) {
    next(e);
  }
};
