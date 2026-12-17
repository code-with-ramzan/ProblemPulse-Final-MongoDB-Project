const User = require('../models/User');
const { COOKIE_NAME, verifyToken } = require('../utils/auth');

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies && req.cookies[COOKIE_NAME];
    if (!token) return res.status(401).json({ message: 'Please log in first.' });
    const payload = verifyToken(token);
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: 'Your login session has ended. Please log in again.' });
    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Your login session is not valid. Please log in again.' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'This page is only for the admin.' });
  }
  return next();
}

module.exports = { requireAuth, requireAdmin };
