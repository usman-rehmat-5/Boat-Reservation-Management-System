const jwt = require('jsonwebtoken');
const { execute } = require('../config/db');

const blacklistedTokens = new Set();

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }
  const token = authHeader.split(' ')[1];
  if (blacklistedTokens.has(token)) {
    return res.status(401).json({ success: false, message: 'Token invalidated' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await execute(
      `SELECT is_banned FROM USERS WHERE user_id = :id`,
      { id: decoded.id }
    );
    if (result.rows.length === 0 || result.rows[0].IS_BANNED) {
      blacklistedTokens.add(token);
      return res.status(403).json({ success: false, message: 'Account banned or not found' });
    }
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access only' });
  }
  next();
};

const invalidateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    blacklistedTokens.add(authHeader.split(' ')[1]);
  }
  next();
};

module.exports = { protect, adminOnly, invalidateToken };
