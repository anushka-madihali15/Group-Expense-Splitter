const db = require('../config/database');
exports.list = async (req, res, next) => {
  try {
    const [friends] = await db.execute('SELECT u.userId,u.fullName,u.email FROM users u WHERE u.userId<>? ORDER BY u.fullName', [req.user.userId]);
    res.json({
      success: true,
      friends
    });
  } catch (e) {
    next(e);
  }
};
