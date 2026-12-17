const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'problempulse_token';

function getSecret() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
    throw new Error('JWT_SECRET is missing or too short. Put a long random value in the .env file.');
  }
  return process.env.JWT_SECRET;
}

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    getSecret(),
    { expiresIn: '7d' }
  );
}

function setAuthCookie(res, user) {
  res.cookie(COOKIE_NAME, signToken(user), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
}

function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

module.exports = { COOKIE_NAME, setAuthCookie, clearAuthCookie, verifyToken };
