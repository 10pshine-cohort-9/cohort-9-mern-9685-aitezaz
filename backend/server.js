const dotenv = require('dotenv');
const mongoose = require('mongoose');
const logger = require('./utils/logger');

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error({ err }, 'UNCAUGHT EXCEPTION! Shutting down...');
  process.exit(1);
});

// Configure Environment Variables
dotenv.config({ path: './config.env' });

const app = require('./app');

// Connect to MongoDB
const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/vibe-notes';
mongoose.connect(dbUri)
  .then(() => logger.info('MongoDB database connection established successfully'))
  .catch((err) => {
    logger.error({ err }, 'MongoDB database connection failed');
    process.exit(1);
  });

// Start Server
const port = process.env.PORT || 5000;
const server = app.listen(port, () => {
  logger.info(`Server is running on port ${port} in ${process.env.NODE_ENV || 'development'} mode`);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
  logger.error({ err }, 'UNHANDLED REJECTION! Shutting down...');
  server.close(() => {
    process.exit(1);
  });
});
