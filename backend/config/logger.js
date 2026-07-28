const pino = require('pino');
const config = require('./env');

const isDev = config.env === 'development';
const isTest = config.env === 'test';

const loggerOptions = {
  level: isTest ? 'silent' : (config.logging.level || 'info'),
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
  },
  redact: ['req.headers.authorization', 'password', 'token', 'refreshToken'],
};

let logger;

if (isDev) {
  logger = pino({
    ...loggerOptions,
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
        ignore: 'pid,hostname',
      },
    },
  });
} else {
  logger = pino(loggerOptions);
}

module.exports = logger;
