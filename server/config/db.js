const mongoose = require('mongoose');

let memoryServer = null;

const connectDB = async () => {
  // Return cached connection if already connected (vital for serverless functions)
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/civiceye';

  try {
    // Attempt standard connection first with a fast timeout
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host} (${conn.connection.name})`);
    return conn;
  } catch (error) {
    console.warn(`[Database] Could not connect to primary MongoDB at ${uri}. Reason: ${error.message}`);

    // In production or on Vercel, do not attempt MongoMemoryServer (which is a devDependency)
    if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
      throw new Error(
        `Cloud database connection failed. Please ensure MONGODB_URI environment variable is properly set with your MongoDB Atlas connection string. Details: ${error.message}`
      );
    }

    // In development or if local MongoDB is not running, spin up MongoMemoryServer for immediate functionality
    try {
      console.log('[Database] Initializing embedded MongoDB server for instant zero-config development...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'civiceye',
        },
      });
      const memUri = memoryServer.getUri();
      const conn = await mongoose.connect(memUri);
      console.log(`[Database] Embedded MongoDB running at: ${memUri}`);
      return conn;
    } catch (memError) {
      console.error('[Database] Failed to initialize embedded MongoDB:', memError.message);
      process.exit(1);
    }
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
};

module.exports = { connectDB, disconnectDB };

