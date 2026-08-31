const express = require('express');
const tagController = require('../controllers/tagController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/tags', tagController.getTags);
router.get('/categories', tagController.getCategories);

module.exports = router;
