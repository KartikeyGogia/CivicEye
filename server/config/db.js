const mongoose = require('mongoose');

let memoryServer = null;
let connectionPromise = null;

mongoose.connection.on('disconnected', () => {
  connectionPromise = null;
  console.warn('[Database] MongoDB disconnected.');
});

mongoose.connection.on('error', (error) => {
  console.error(`[Database] MongoDB connection error (${error.name}).`);
});

const createDatabaseError = (code, message) => {
  const error = new Error(message);
  error.code = code;
  return error;
};

const getSafeConnectionError = (error) =>
  error.message.replace(/(mongodb(?:\+srv)?:\/\/)[^@\s]+@/gi, '$1[redacted]@');

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    (process.env.NODE_ENV === 'production' || process.env.VERCEL
      ? null
      : 'mongodb://127.0.0.1:27017/civiceye');

  if (!uri) {
    throw createDatabaseError(
      'DATABASE_CONFIG_MISSING',
      'Set MONGO_URI or MONGODB_URI in the server environment.'
    );
  }

  connectionPromise = (async () => {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(
        `[Database] MongoDB connected: ${conn.connection.host} (${conn.connection.name})`
      );
      return conn;
    } catch (error) {
      console.error(
        `[Database] MongoDB connection failed (${error.name}): ${getSafeConnectionError(error)}`
      );

      if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
        throw createDatabaseError(
          'DATABASE_UNAVAILABLE',
          'The database is currently unavailable.'
        );
      }

      try {
        console.warn('[Database] Starting the development-only embedded MongoDB server.');
        const { MongoMemoryServer } = require('mongodb-memory-server');
        memoryServer = await MongoMemoryServer.create({
          instance: {
            dbName: 'civiceye',
          },
        });
        const conn = await mongoose.connect(memoryServer.getUri());
        console.log('[Database] Development embedded MongoDB connected.');
        return conn;
      } catch (memoryError) {
        console.error(
          `[Database] Development embedded MongoDB failed (${memoryError.name}).`
        );
        throw createDatabaseError(
          'DATABASE_UNAVAILABLE',
          'The database is currently unavailable.'
        );
      }
    }
  })();

  try {
    return await connectionPromise;
  } finally {
    if (mongoose.connection.readyState !== 1) {
      connectionPromise = null;
    }
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  connectionPromise = null;
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = { connectDB, disconnectDB };

