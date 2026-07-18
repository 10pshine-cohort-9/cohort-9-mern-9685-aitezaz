const crypto = require('crypto');
const logger = require('./logger');

const algorithm = 'aes-256-cbc';

// Helper to get encryption keys safely
const getKeys = () => {
  const hexKey = process.env.ENCRYPTION_KEY;
  const hexIv = process.env.ENCRYPTION_IV;

  if (!hexKey || !hexIv) {
    logger.error('ENCRYPTION_KEY or ENCRYPTION_IV is missing from environment variables');
    throw new Error('Encryption configuration error');
  }

  return {
    key: Buffer.from(hexKey, 'hex'),
    iv: Buffer.from(hexIv, 'hex')
  };
};

/**
 * Encrypts plain text content
 * @param {string} text 
 * @returns {string} hex ciphertext
 */
const encrypt = (text) => {
  if (!text) return '';
  try {
    const { key, iv } = getKeys();
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  } catch (error) {
    logger.error({ error }, 'Encryption failed');
    throw error;
  }
};

/**
 * Decrypts ciphertext content
 * @param {string} ciphertext hex
 * @returns {string} plain text
 */
const decrypt = (ciphertext) => {
  if (!ciphertext) return '';
  try {
    const { key, iv } = getKeys();
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    logger.error({ error }, 'Decryption failed. Returning raw ciphertext.');
    return ciphertext; // Fallback to raw text in case it wasn't encrypted
  }
};

module.exports = {
  encrypt,
  decrypt
};
