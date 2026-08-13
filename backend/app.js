const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const httpLogger = require('./middleware/requestLogger');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const routes = require('./routes');
const config = require('./config/env');

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
  })
);

app.use(compression());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (config.env !== 'test') {
  app.use(httpLogger);
}

app.use('/api', apiLimiter);

app.use('/api/v1', routes);

app.get('/', (req, res) => {
  res.status(200).json({
    name: 'Notes App API',
    version: '1.0.0',
    status: 'online',
    documentation: '/api/v1/health',
  });
});

app.use(notFoundHandler);

app.use(errorHandler);

module.exports = app;
