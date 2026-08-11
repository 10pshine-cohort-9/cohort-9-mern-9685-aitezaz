const jwt = require('jsonwebtoken');
const config = require('../config/env');
const logger = require('../config/logger');

const initializeSocket = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      return next(new Error('Authentication token required for WebSocket connection'));
    }

    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      logger.warn({ err: err.message }, 'WebSocket authentication failed');
      return next(new Error('Invalid WebSocket authentication token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    logger.info({ socketId: socket.id, userId }, 'Client connected to WebSocket');

    socket.join(userId);

    socket.on('note:join', (noteId) => {
      socket.join(`note:${noteId}`);
      socket.to(`note:${noteId}`).emit('note:user-joined', { userId, socketId: socket.id });
    });

    socket.on('note:leave', (noteId) => {
      socket.leave(`note:${noteId}`);
      socket.to(`note:${noteId}`).emit('note:user-left', { userId, socketId: socket.id });
    });

    socket.on('note:typing', ({ noteId, isTyping }) => {
      socket.to(`note:${noteId}`).emit('note:user-typing', { userId, isTyping });
    });

    socket.on('disconnect', () => {
      logger.info({ socketId: socket.id, userId }, 'Client disconnected from WebSocket');
    });
  });
};

module.exports = initializeSocket;
