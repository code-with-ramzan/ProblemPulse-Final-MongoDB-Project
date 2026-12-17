const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { setAuthCookie, clearAuthCookie } = require('../utils/auth');
const { clean, isEmail, isPhone } = require('../utils/validation');

const router = express.Router();

router.post('/signup', async (req, res, next) => {
  try {
    const name = clean(req.body.name, 80);
    const email = clean(req.body.email, 160).toLowerCase();
    const phone = clean(req.body.phone, 30);
    const password = String(req.body.password || '');

    if (name.length < 2) return res.status(400).json({ message: 'Please enter your full name.' });
    if (!isEmail(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });
    if (phone && !isPhone(phone)) return res.status(400).json({ message: 'Please enter a valid phone number.' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters long.' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'An account already exists with this email. Please log in.' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, phone, passwordHash, role: 'member' });
    setAuthCookie(res, user);
    return res.status(201).json({ message: 'Your account has been created.', user: user.toSafeJSON() });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ message: 'An account already exists with this email. Please log in.' });
    }
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = clean(req.body.email, 160).toLowerCase();
    const password = String(req.body.password || '');
    if (!isEmail(email) || !password) {
      return res.status(400).json({ message: 'Please enter your email and password.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }

    setAuthCookie(res, user);
    return res.json({ message: 'You are now logged in.', user: user.toSafeJSON() });
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'You have been logged out.' });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

module.exports = router;
