require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../server/config/db');
const { seedAdminFromEnv } = require('../server/utils/seedAdmin');

async function main() {
  await connectDB();
  const admin = await seedAdminFromEnv();
  console.log(`Admin account is ready: ${admin.email}`);
  console.log('Log in on the website with this email and your ADMIN_PASSWORD.');
}

main()
  .catch((error) => {
    console.error('Admin account could not be created:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
