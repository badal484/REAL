require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const startFeaturedExpiryJob = require('./jobs/featuredExpiry.cron');

// Set Global Server Start Time (used for token invalidation post-restart)
global.SERVER_START_TIME = Date.now();

const PORT = process.env.PORT || 5000;

// Initialize Server
const server = http.createServer(app);

// Connect to MongoDB and then start listening
connectDB().then(() => {
  // Start Cron Jobs
  startFeaturedExpiryJob();

  server.listen(PORT, () => {
    console.log(`[SERVER] Running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    console.log(`[SERVER] Start Time: ${new Date(global.SERVER_START_TIME).toLocaleString()}`);
  });
}).catch((err) => {
  console.error('[SERVER] Failed to connect to database:', err.message);
  process.exit(1);
});

// Handle Unhandled Rejections
process.on('unhandledRejection', (err) => {
  console.error('[SERVER] Unhandled Rejection! Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle Uncaught Exceptions
process.on('uncaughtException', (err) => {
  console.error('[SERVER] Uncaught Exception! Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});
