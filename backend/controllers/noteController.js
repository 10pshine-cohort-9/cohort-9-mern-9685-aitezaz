const Note = require('../models/noteModel');
const { decrypt } = require('../utils/encryption');
const logger = require('../utils/logger');

// Create a new note
exports.createNote = async (req, res, next) => {
  try {
    const { title, content, type, tags, location } = req.body;

    const newNote = await Note.create({
      user: req.user.id,
      title,
      content,
      type,
      tags,
      location
    });

    // Decrypt the note content for response
    newNote.content = decrypt(newNote.content);

    logger.info(`Note created: ${newNote._id} by user: ${req.user.email}`);

    res.status(201).json({
      status: 'success',
      data: {
        note: newNote
      }
    });
  } catch (err) {
    next(err);
  }
};

// Retrieve all notes for the authenticated user
exports.getAllNotes = async (req, res, next) => {
  try {
    // Sort by isPinned (true first), then by updatedAt (newest first)
    const notes = await Note.find({ user: req.user.id }).sort({ isPinned: -1, updatedAt: -1 });

    // Note: post('init') automatically decrypts the content when loaded from DB,
    // but we can map over and double check decrypt as a fallback.
    const decryptedNotes = notes.map(note => {
      note.content = decrypt(note.content);
      return note;
    });

    res.status(200).json({
      status: 'success',
      results: decryptedNotes.length,
      data: {
        notes: decryptedNotes
      }
    });
  } catch (err) {
    next(err);
  }
};

// Retrieve a single note by ID
exports.getNote = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });

    if (!note) {
      return res.status(404).json({
        status: 'fail',
        message: 'No note found with that ID'
      });
    }

    note.content = decrypt(note.content);

    res.status(200).json({
      status: 'success',
      data: {
        note
      }
    });
  } catch (err) {
    next(err);
  }
};

// Update note content, title, tags, or pinning status
exports.updateNote = async (req, res, next) => {
  try {
    const { title, content, tags, isPinned, location } = req.body;

    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });

    if (!note) {
      return res.status(404).json({
        status: 'fail',
        message: 'No note found with that ID'
      });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (tags !== undefined) note.tags = tags;
    if (isPinned !== undefined) note.isPinned = isPinned;
    if (location !== undefined) note.location = location;

    await note.save(); // pre-save hook encrypts the content!

    // Decrypt the content for response
    note.content = decrypt(note.content);

    logger.info(`Note updated: ${note._id}`);

    res.status(200).json({
      status: 'success',
      data: {
        note
      }
    });
  } catch (err) {
    next(err);
  }
};

// Delete a note
exports.deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!note) {
      return res.status(404).json({
        status: 'fail',
        message: 'No note found with that ID'
      });
    }

    logger.info(`Note deleted: ${req.params.id}`);

    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (err) {
    next(err);
  }
};

// AI Summarization simulation helper (Mock response, ready to be configured)
exports.summarizeNote = async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });

    if (!note) {
      return res.status(404).json({
        status: 'fail',
        message: 'No note found with that ID'
      });
    }

    const decryptedContent = decrypt(note.content);
    
    // In a real application, you'd call the Google Gemini or OpenAI API here:
    // const response = await geminiApi.generateText(decryptedContent);
    // For the skeleton, we simulate a smart AI prompt response:
    const summary = `[AI Summary for "${note.title}"]: This note details tasks and ideas about "${decryptedContent.substring(0, 30)}..." tag-categorized under: [${note.tags.join(', ') || 'No tags'}].`;

    res.status(200).json({
      status: 'success',
      data: {
        summary
      }
    });
  } catch (err) {
    next(err);
  }
};
