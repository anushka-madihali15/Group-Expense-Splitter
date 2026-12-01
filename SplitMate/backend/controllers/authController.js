const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const makeToken = user => jwt.sign({
  userId: user.userId,
  email: user.email,
  fullName: user.fullName
}, process.env.JWT_SECRET, {
  expiresIn: '8h'
});
exports.register = async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || '').trim(),
      email = String(req.body.email || '').trim().toLowerCase(),
      password = String(req.body.password || '');
    if (fullName.length < 2 || fullName.length > 100) return res.status(400).json({
      success: false,
      message: 'Full name must be 2–100 characters.'
    });
    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 150) return res.status(400).json({
      success: false,
      message: 'Enter a valid email address.'
    });
    if (password.length < 8) return res.status(400).json({
      success: false,
      message: 'Password must contain at least 8 characters.'
    });
    const [exists] = await db.execute('SELECT userId FROM users WHERE email=?', [email]);
    if (exists.length) return res.status(409).json({
      success: false,
      message: 'An account with this email already exists.'
    });
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await db.execute('INSERT INTO users (fullName,email,passwordHash) VALUES (?,?,?)', [fullName, email, passwordHash]);
    const user = {
      userId: result.insertId,
      fullName,
      email
    };
    res.status(201).json({
      success: true,
      message: 'Account created.',
      token: makeToken(user),
      user
    });
  } catch (e) {
    next(e);
  }
};
exports.login = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase(),
      password = String(req.body.password || '');
    const [rows] = await db.execute('SELECT userId,fullName,email,passwordHash FROM users WHERE email=?', [email]);
    if (!rows.length || !(await bcrypt.compare(password, rows[0].passwordHash))) return res.status(401).json({
      success: false,
      message: 'Email or password is incorrect.'
    });
    const user = {
      userId: rows[0].userId,
      fullName: rows[0].fullName,
      email: rows[0].email
    };
    res.json({
      success: true,
      message: 'Login successful.',
      token: makeToken(user),
      user
    });
  } catch (e) {
    next(e);
  }
};
exports.me = async (req, res, next) => {
  try {
    const [rows] = await db.execute('SELECT userId,fullName,email,createdAt FROM users WHERE userId=?', [req.user.userId]);
    if (!rows.length) return res.status(404).json({
      success: false,
      message: 'User not found.'
    });
    res.json({
      success: true,
      user: rows[0]
    });
  } catch (e) {
    next(e);
  }
};
