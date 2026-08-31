const mongoose = require('mongoose');
const { calculateWordCount, calculateReadingTime, sanitizeTag } = require('../utils/helpers');

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Note must belong to a user'],
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [250, 'Note title cannot exceed 250 characters'],
      default: 'Untitled Note',
    },
    content: {
      type: String,
      default: '',
    },
    richContent: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    color: {
      type: String,
      enum: ['warm-stone', 'terracotta', 'forest-sage', 'ochre-amber', 'olive-slate', 'warm-sand', 'espresso'],
      default: 'warm-stone',
    },
    isPinned: {
      type: Boolean,
      default: false,
      index: true,
    },
    isFavorite: {
      type: Boolean,
      default: false,
      index: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
    isTrashed: {
      type: Boolean,
      default: false,
      index: true,
    },
    trashedAt: {
      type: Date,
      default: null,
    },
    wordCount: {
      type: Number,
      default: 0,
    },
    readingTime: {
      type: Number,
      default: 1,
    },
    version: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

noteSchema.index({ user: 1, isTrashed: 1, isArchived: 1, isPinned: -1, updatedAt: -1 });
noteSchema.index({ user: 1, tags: 1 });
noteSchema.index({ title: 'text', content: 'text', tags: 'text' });

noteSchema.pre('save', function (next) {
  if (this.tags && Array.isArray(this.tags)) {
    this.tags = [...new Set(this.tags.map(sanitizeTag).filter(Boolean))];
  }

  const textToCount = this.content || this.richContent || '';
  this.wordCount = calculateWordCount(textToCount);
  this.readingTime = calculateReadingTime(this.wordCount);

  if (this.isModified('title') || this.isModified('content') || this.isModified('richContent')) {
    this.version = (this.version || 1) + 1;
  }

  next();
});

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;
