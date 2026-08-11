const express = require('express');
const authRoutes = require('./authRoutes');
const noteRoutes = require('./noteRoutes');
const tagRoutes = require('./tagRoutes');
const exportRoutes = require('./exportRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'Notes App Backend API',
    version: '1.0.0',
  });
});

router.use('/auth', authRoutes);
router.use('/notes', noteRoutes);
router.use('/meta', tagRoutes);
router.use('/data', exportRoutes);

module.exports = router;
