require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const db = require('./config/database');
const app = express();
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173']
}));
app.use(express.json({
  limit: '100kb'
}));
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false
}), require('./routes/authRoutes'));
// Feature routes are separated for easier learning, while keeping the same /api/groups URLs.
app.use('/api/groups', require('./routes/friendRoutes'));
app.use('/api/groups', require('./routes/invitationRoutes'));
app.use('/api/groups', require('./routes/expenseRoutes'));
app.use('/api/groups', require('./routes/financeRoutes'));
app.use('/api/groups', require('./routes/groupRoutes'));
app.get('/api/health', async (_req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({
      success: true,
      message: 'API and database connected successfully'
    });
  } catch {
    res.status(503).json({
      success: false,
      message: 'API is running but database connection failed.'
    });
  }
});
app.use((req, res) => res.status(404).json({
  success: false,
  message: 'API route not found.'
}));
app.use((err, req, res, _next) => {
  console.error(err);
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({
    success: false,
    message: 'This record already exists.'
  });
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({
    success: false,
    message: 'A referenced user or group does not exist.'
  });
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong.' : 'Server error. Check backend console and database schema.'
  });
});
const port = Number(process.env.PORT || 5000);
if (require.main === module) app.listen(port, 
  () => console.log(`SplitMate API listening on http://localhost:${port}`));
module.exports = app;
