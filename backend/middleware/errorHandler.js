const logger = require('../config/logger');
const config = require('../config/env');
const { AppError } = require('../utils/errors');

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (err.name === 'CastError') {
    const message = `Invalid resource identifier: ${err.value}`;
    error = new AppError(message, 400);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const message = `Duplicate value entered for ${field}. Please use another value.`;
    error = new AppError(message, 409, { field });
  }

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((val) => ({
      field: val.path,
      message: val.message,
    }));
    error = new AppError('Validation failed', 422, details);
  }

  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid authentication token', 401);
  }

  if (err.name === 'TokenExpiredError') {
    error = new AppError('Authentication token has expired. Please log in again.', 401);
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';
  const details = error.details || null;

  const logPayload = {
    reqId: req.id,
    method: req.method,
    url: req.originalUrl,
    statusCode,
    message,
    details,
  };

  if (statusCode >= 500) {
    logger.error({ ...logPayload, err: error, stack: error.stack }, 'Unhandled Server Exception');
  } else {
    logger.warn(logPayload, 'Client Request Error');
  }

  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    details,
    ...(config.env === 'development' ? { stack: error.stack } : {}),
  });
};

const notFoundHandler = (req, res, next) => {
  const message = `Route not found: ${req.method} ${req.originalUrl}`;
  res.status(404).json({
    success: false,
    statusCode: 404,
    message,
  });
};

module.exports = {
  errorHandler,
  notFoundHandler,
};
