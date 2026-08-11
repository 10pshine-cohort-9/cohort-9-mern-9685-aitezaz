const express = require('express');
const exportController = require('../controllers/exportController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/export', exportController.exportNotes);
router.post('/import', exportController.importNotes);

module.exports = router;
