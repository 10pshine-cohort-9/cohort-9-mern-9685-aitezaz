const Note = require('../models/Note');
const logger = require('../config/logger');
const { NotFoundError, BadRequestError } = require('../utils/errors');
const { sanitizeTag } = require('../utils/helpers');

const getNotes = async (userId, queryParams = {}) => {
  const {
    view = 'all',
    search,
    tag,
    category,
    sortBy = 'updatedAt',
    order = 'desc',
    page = 1,
    limit = 50,
  } = queryParams;

  const filter = { user: userId };

  if (view === 'trash') {
    filter.isTrashed = true;
  } else if (view === 'archived') {
    filter.isArchived = true;
    filter.isTrashed = false;
  } else if (view === 'pinned') {
    filter.isPinned = true;
    filter.isArchived = false;
    filter.isTrashed = false;
  } else if (view === 'favorites') {
    filter.isFavorite = true;
    filter.isTrashed = false;
  } else {
    filter.isTrashed = false;
    filter.isArchived = false;
  }

  if (tag) {
    filter.tags = sanitizeTag(tag);
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: { $regex: searchRegex } },
      { content: { $regex: searchRegex } },
      { tags: { $in: [search.trim().toLowerCase()] } },
    ];
  }

  const sortOrder = order === 'asc' ? 1 : -1;
  const sortOptions = {};

  if (view === 'all' || view === 'favorites') {
    sortOptions.isPinned = -1;
  }
  sortOptions[sortBy] = sortOrder;

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
  const skip = (pageNum - 1) * limitNum;

  const [notes, totalCount] = await Promise.all([
    Note.find(filter).sort(sortOptions).skip(skip).limit(limitNum),
    Note.countDocuments(filter),
  ]);

  return {
    notes,
    pagination: {
      total: totalCount,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(totalCount / limitNum) || 1,
    },
  };
};

const getNoteById = async (userId, noteId) => {
  const note = await Note.findOne({ _id: noteId, user: userId });
  if (!note) {
    throw new NotFoundError('Note not found');
  }
  return note;
};

const createNote = async (userId, noteData) => {
  const payload = {
    ...noteData,
    user: userId,
  };

  if (payload.tags && Array.isArray(payload.tags)) {
    payload.tags = payload.tags.map(sanitizeTag).filter(Boolean);
  }

  const note = await Note.create(payload);

  logger.info({ userId, noteId: note._id, title: note.title }, 'Note created successfully');
  return note;
};

const updateNote = async (userId, noteId, updateData) => {
  const note = await Note.findOne({ _id: noteId, user: userId });
  if (!note) {
    throw new NotFoundError('Note not found');
  }

  const allowedFields = [
    'title',
    'content',
    'richContent',
    'tags',
    'category',
    'color',
    'isPinned',
    'isFavorite',
    'isArchived',
  ];

  allowedFields.forEach((field) => {
    if (updateData[field] !== undefined) {
      if (field === 'tags' && Array.isArray(updateData[field])) {
        note[field] = updateData[field].map(sanitizeTag).filter(Boolean);
      } else {
        note[field] = updateData[field];
      }
    }
  });

  await note.save();

  logger.info({ userId, noteId: note._id }, 'Note updated successfully');
  return note;
};

const softDeleteNote = async (userId, noteId) => {
  const note = await Note.findOne({ _id: noteId, user: userId });
  if (!note) {
    throw new NotFoundError('Note not found');
  }

  note.isTrashed = true;
  note.trashedAt = new Date();
  note.isPinned = false;
  await note.save();

  logger.info({ userId, noteId: note._id }, 'Note moved to trash');
  return note;
};

const restoreNote = async (userId, noteId) => {
  const note = await Note.findOne({ _id: noteId, user: userId });
  if (!note) {
    throw new NotFoundError('Note not found');
  }

  note.isTrashed = false;
  note.trashedAt = null;
  await note.save();

  logger.info({ userId, noteId: note._id }, 'Note restored from trash');
  return note;
};

const permanentlyDeleteNote = async (userId, noteId) => {
  const note = await Note.findOneAndDelete({ _id: noteId, user: userId });
  if (!note) {
    throw new NotFoundError('Note not found');
  }

  logger.info({ userId, noteId }, 'Note permanently deleted');
  return { message: 'Note permanently deleted successfully', noteId };
};

const emptyTrash = async (userId) => {
  const result = await Note.deleteMany({ user: userId, isTrashed: true });
  logger.info({ userId, deletedCount: result.deletedCount }, 'Trash emptied successfully');
  return { message: 'Trash emptied successfully', deletedCount: result.deletedCount };
};

const togglePin = async (userId, noteId) => {
  const note = await Note.findOne({ _id: noteId, user: userId });
  if (!note) {
    throw new NotFoundError('Note not found');
  }

  note.isPinned = !note.isPinned;
  await note.save();

  logger.info({ userId, noteId: note._id, isPinned: note.isPinned }, 'Note pin state toggled');
  return note;
};

const toggleFavorite = async (userId, noteId) => {
  const note = await Note.findOne({ _id: noteId, user: userId });
  if (!note) {
    throw new NotFoundError('Note not found');
  }

  note.isFavorite = !note.isFavorite;
  await note.save();

  logger.info({ userId, noteId: note._id, isFavorite: note.isFavorite }, 'Note favorite state toggled');
  return note;
};

const toggleArchive = async (userId, noteId) => {
  const note = await Note.findOne({ _id: noteId, user: userId });
  if (!note) {
    throw new NotFoundError('Note not found');
  }

  note.isArchived = !note.isArchived;
  if (note.isArchived) {
    note.isPinned = false;
  }
  await note.save();

  logger.info({ userId, noteId: note._id, isArchived: note.isArchived }, 'Note archive state toggled');
  return note;
};

const duplicateNote = async (userId, noteId) => {
  const originalNote = await Note.findOne({ _id: noteId, user: userId });
  if (!originalNote) {
    throw new NotFoundError('Note not found');
  }

  const duplicated = await Note.create({
    user: userId,
    title: `${originalNote.title} (Copy)`,
    content: originalNote.content,
    richContent: originalNote.richContent,
    tags: [...originalNote.tags],
    category: originalNote.category,
    color: originalNote.color,
    isPinned: false,
    isFavorite: false,
    isArchived: false,
    isTrashed: false,
  });

  logger.info({ userId, originalId: noteId, duplicateId: duplicated._id }, 'Note duplicated successfully');
  return duplicated;
};

const getAllTags = async (userId) => {
  const tagsAggregation = await Note.aggregate([
    { $match: { user: userId, isTrashed: false } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
  ]);

  return tagsAggregation.map((t) => ({ name: t._id, count: t.count }));
};

const getAllCategories = async (userId) => {
  const catAggregation = await Note.aggregate([
    { $match: { user: userId, isTrashed: false } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
  ]);

  return catAggregation.map((c) => ({ name: c._id || 'General', count: c.count }));
};

module.exports = {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  softDeleteNote,
  restoreNote,
  permanentlyDeleteNote,
  emptyTrash,
  togglePin,
  toggleFavorite,
  toggleArchive,
  duplicateNote,
  getAllTags,
  getAllCategories,
};
