const mongoose = require('mongoose');
const config = require('./env');
const logger = require('./logger');

let isConnected = false;

const connectDB = async (customUri = null) => {
  if (isConnected && mongoose.connection.readyState === 1) {
    logger.info('Using existing MongoDB connection');
    return mongoose.connection;
  }

  const uri = customUri || config.mongodb.uri;

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: true,
    });

    isConnected = true;
    logger.info({ host: conn.connection.host, port: conn.connection.port, db: conn.connection.name }, 'Connected to MongoDB successfully');

    mongoose.connection.on('error', (err) => {
      logger.error({ err }, 'MongoDB connection error');
    });

    mongoose.connection.on('disconnected', () => {
      isConnected = false;
      logger.warn('MongoDB connection disconnected');
    });

    return conn;
  } catch (error) {
    logger.error({ err: error, uri }, 'Failed to connect to MongoDB');
    if (config.env !== 'test') {
      throw error;
    }
  }
};

const disconnectDB = async () => {
  if (!isConnected && mongoose.connection.readyState === 0) {
    return;
  }
  try {
    await mongoose.disconnect();
    isConnected = false;
    logger.info('MongoDB disconnected gracefully');
  } catch (error) {
    logger.error({ err: error }, 'Error disconnecting MongoDB');
  }
};

module.exports = {
  connectDB,
  disconnectDB,
  getConnection: () => mongoose.connection,
};
