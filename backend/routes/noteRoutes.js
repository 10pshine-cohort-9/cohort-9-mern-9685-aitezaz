const express = require('express');
const Joi = require('joi');
const noteController = require('../controllers/noteController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const noteCreateSchema = Joi.object({
  title: Joi.string().max(250).allow('').optional().default('Untitled Note'),
  content: Joi.string().allow('').optional().default(''),
  richContent: Joi.string().allow('').optional().default(''),
  tags: Joi.array().items(Joi.string()).optional().default([]),
  category: Joi.string().max(50).optional().default('General'),
  color: Joi.string().valid('warm-stone', 'terracotta', 'forest-sage', 'ochre-amber', 'olive-slate', 'warm-sand', 'espresso').optional().default('warm-stone'),
  isPinned: Joi.boolean().optional().default(false),
  isFavorite: Joi.boolean().optional().default(false),
});

const noteUpdateSchema = Joi.object({
  title: Joi.string().max(250).allow('').optional(),
  content: Joi.string().allow('').optional(),
  richContent: Joi.string().allow('').optional(),
  tags: Joi.array().items(Joi.string()).optional(),
  category: Joi.string().max(50).optional(),
  color: Joi.string().valid('warm-stone', 'terracotta', 'forest-sage', 'ochre-amber', 'olive-slate', 'warm-sand', 'espresso').optional(),
  isPinned: Joi.boolean().optional(),
  isFavorite: Joi.boolean().optional(),
  isArchived: Joi.boolean().optional(),
});

router.use(authenticate);

router.route('/')
  .get(noteController.getNotes)
  .post(validate(noteCreateSchema), noteController.createNote);

router.delete('/trash/empty', noteController.emptyTrash);

router.route('/:id')
  .get(noteController.getNoteById)
  .put(validate(noteUpdateSchema), noteController.updateNote)
  .delete(noteController.softDeleteNote);

router.delete('/:id/permanent', noteController.permanentlyDeleteNote);
router.patch('/:id/restore', noteController.restoreNote);
router.patch('/:id/pin', noteController.togglePin);
router.patch('/:id/favorite', noteController.toggleFavorite);
router.patch('/:id/archive', noteController.toggleArchive);
router.post('/:id/duplicate', noteController.duplicateNote);

module.exports = router;
