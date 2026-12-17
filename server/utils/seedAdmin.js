const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { clean, isEmail } = require('./validation');

async function seedAdminFromEnv(env = process.env) {
  const name = clean(env.ADMIN_NAME || 'ProblemPulse Admin', 80);
  const email = clean(env.ADMIN_EMAIL, 160).toLowerCase();
  const password = String(env.ADMIN_PASSWORD || '');
  const phone = clean(env.ADMIN_PHONE, 30);

  if (!isEmail(email) || email === 'admin@example.com') throw new Error('Set a real ADMIN_EMAIL value in the .env file.');
  if (password.length < 10 || password === 'change-this-password') throw new Error('Set ADMIN_PASSWORD in the .env file using at least 10 characters.');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.findOneAndUpdate(
    { email },
    { name, email, phone, passwordHash, role: 'admin' },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  return user;
}

module.exports = { seedAdminFromEnv };
