const fs = require('fs');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const app = require('./app');
// Mounted routes in app.js: /organizer, /api/organizer, /api/events

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    const conn = await connectDB();
    if (conn && process.env.SEED_DATABASE === 'true' && process.env.NODE_ENV !== 'production') {
      if (fs.existsSync('./seed.js')) {
        const seedData = require('./seed');
        if (typeof seedData === 'function') {
          await seedData();
        }
      }
    }
    return app.listen(PORT, () => {
      console.log(`✅ Server running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
      console.log(`API endpoint: http://localhost:${PORT}/api`);
      if (!conn) {
        console.log(`ℹ️ Notice: Operating with application in-memory fallback datasets (Database offline).`);
      }
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message || error);
    process.exitCode = 1;
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
    return null;
  }
};

if (require.main === module && process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;
module.exports.startServer = startServer;
