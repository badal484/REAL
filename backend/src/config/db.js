const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Modern Mongoose doesn't need deprecated options anymore, 
      // but we ensure production-grade connection settings
      autoIndex: true,
    });

    console.log(`[DATABASE] Connected: ${conn.connection.host}`);
    
    // Handle connection errors after initial connection
    mongoose.connection.on('error', (err) => {
      console.error(`[DATABASE] Error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[DATABASE] Disconnected. Attempting to reconnect...');
    });

  } catch (error) {
    console.error(`[DATABASE] Initial Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
