require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = Number(process.env.PORT || 5000);

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`ProblemPulse is running at http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('Server could not start:', error.message);
  process.exit(1);
});
