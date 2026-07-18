const mongoose = require('mongoose');
const { encrypt, decrypt } = require('../utils/encryption');

const noteSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'Note must belong to a user']
  },
  title: {
    type: String,
    required: [true, 'Note must have a title'],
    trim: true
  },
  content: {
    type: String,
    required: [true, 'Note content cannot be empty']
  },
  type: {
    type: String,
    enum: ['quick', 'smart', 'geo'],
    default: 'quick'
  },
  tags: [String],
  isPinned: {
    type: Boolean,
    default: false
  },
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  }
}, {
  timestamps: true
});

// Middleware to automatically encrypt note content before saving
noteSchema.pre('save', function (next) {
  if (this.isModified('content')) {
    this.content = encrypt(this.content);
  }
  next();
});

// Middleware to automatically decrypt note content after query retrieval
noteSchema.post('init', function (doc) {
  if (doc.content) {
    doc.content = decrypt(doc.content);
  }
});

// For find and findOne queries, we can map over results and decrypt in the controller,
// but adding a custom schema method helps ensure consistent decryption.
noteSchema.methods.decryptContent = function () {
  this.content = decrypt(this.content);
  return this;
};

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;
