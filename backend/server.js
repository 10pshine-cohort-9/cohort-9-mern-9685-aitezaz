const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const config = require('./config/env');
const logger = require('./config/logger');
const { connectDB, disconnectDB } = require('./config/database');
const initializeSocket = require('./sockets/noteSocket');

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.set('io', io);
initializeSocket(io);

const startServer = async () => {
  try {
    await connectDB();

    const PORT = config.port || 5000;
    server.listen(PORT, () => {
      logger.info(
        {
          port: PORT,
          env: config.env,
        },
        `Notes App Server running on port ${PORT}`
      );
    });
  } catch (error) {
    logger.fatal({ err: error }, 'Fatal error during server startup');
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  logger.info({ signal }, 'Received shutdown signal. Closing gracefully...');
  server.close(async () => {
    logger.info('HTTP server closed');
    await disconnectDB();
    logger.info('Process terminated gracefully');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = { server, app, startServer };
