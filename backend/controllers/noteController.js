const noteService = require('../services/noteService');

const getNotes = async (req, res, next) => {
  try {
    const result = await noteService.getNotes(req.user._id, req.query);
    res.status(200).json({
      success: true,
      data: result.notes,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getNoteById = async (req, res, next) => {
  try {
    const note = await noteService.getNoteById(req.user._id, req.params.id);
    res.status(200).json({
      success: true,
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

const createNote = async (req, res, next) => {
  try {
    const note = await noteService.createNote(req.user._id, req.body);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('note:created', note);
    }

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

const updateNote = async (req, res, next) => {
  try {
    const note = await noteService.updateNote(req.user._id, req.params.id, req.body);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('note:updated', note);
    }

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

const softDeleteNote = async (req, res, next) => {
  try {
    const note = await noteService.softDeleteNote(req.user._id, req.params.id);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('note:trashed', { noteId: req.params.id });
    }

    res.status(200).json({
      success: true,
      message: 'Note moved to trash',
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

const restoreNote = async (req, res, next) => {
  try {
    const note = await noteService.restoreNote(req.user._id, req.params.id);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('note:restored', note);
    }

    res.status(200).json({
      success: true,
      message: 'Note restored from trash',
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

const permanentlyDeleteNote = async (req, res, next) => {
  try {
    const result = await noteService.permanentlyDeleteNote(req.user._id, req.params.id);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('note:deleted', { noteId: req.params.id });
    }

    res.status(200).json({
      success: true,
      message: result.message,
      data: { noteId: req.params.id },
    });
  } catch (error) {
    next(error);
  }
};

const emptyTrash = async (req, res, next) => {
  try {
    const result = await noteService.emptyTrash(req.user._id);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('trash:emptied');
    }

    res.status(200).json({
      success: true,
      message: result.message,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    next(error);
  }
};

const togglePin = async (req, res, next) => {
  try {
    const note = await noteService.togglePin(req.user._id, req.params.id);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('note:updated', note);
    }

    res.status(200).json({
      success: true,
      message: note.isPinned ? 'Note pinned to top' : 'Note unpinned',
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

const toggleFavorite = async (req, res, next) => {
  try {
    const note = await noteService.toggleFavorite(req.user._id, req.params.id);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('note:updated', note);
    }

    res.status(200).json({
      success: true,
      message: note.isFavorite ? 'Added to favorites' : 'Removed from favorites',
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

const toggleArchive = async (req, res, next) => {
  try {
    const note = await noteService.toggleArchive(req.user._id, req.params.id);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('note:updated', note);
    }

    res.status(200).json({
      success: true,
      message: note.isArchived ? 'Note moved to archive' : 'Note unarchived',
      data: note,
    });
  } catch (error) {
    next(error);
  }
};

const duplicateNote = async (req, res, next) => {
  try {
    const duplicated = await noteService.duplicateNote(req.user._id, req.params.id);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('note:created', duplicated);
    }

    res.status(201).json({
      success: true,
      message: 'Note duplicated successfully',
      data: duplicated,
    });
  } catch (error) {
    next(error);
  }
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
};
