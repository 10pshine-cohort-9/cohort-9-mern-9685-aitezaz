const express = require('express');
const noteController = require('../controllers/noteController');
const authController = require('../controllers/authController');

const router = express.Router();

// Guard all note routes using protect middleware
router.use(authController.protect);

router.route('/')
  .get(noteController.getAllNotes)
  .post(noteController.createNote);

router.route('/:id')
  .get(noteController.getNote)
  .patch(noteController.updateNote)
  .delete(noteController.deleteNote);

router.post('/:id/summarize', noteController.summarizeNote);

module.exports = router;
