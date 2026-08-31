const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Note = require('../models/Note');
const config = require('../config/env');
const logger = require('../config/logger');
const { BadRequestError, UnauthorizedError, ConflictError, NotFoundError } = require('../utils/errors');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

const register = async ({ name, email, password, avatarColor }) => {
  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    throw new ConflictError('A user with this email address already exists');
  }

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    avatarColor: avatarColor || '#C85A32',
    lastLoginAt: new Date(),
  });

  const token = generateToken(user._id);

  logger.info({ userId: user._id, email: user.email }, 'New user successfully registered');

  await Note.create({
    user: user._id,
    title: 'Welcome to your Notes workspace',
    content: 'Start writing your thoughts, checklists, or project drafts. Use tags to organize, pin your priorities, and format your notes with rich styling.',
    richContent: '<h2>Welcome to your Notes workspace!</h2><p>Start writing your thoughts, checklists, or project drafts. Use <strong>tags</strong> to organize, pin your priorities, and format your notes with rich styling.</p><ul><li>Create and organize rich notes</li><li>Tag notes for quick access</li><li>Pin critical notes to the top</li><li>Export to JSON or Markdown</li></ul>',
    tags: ['welcome', 'getting-started'],
    category: 'General',
    color: 'terracotta',
    isPinned: true,
  });

  return { user, token };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user) {
    throw new UnauthorizedError('Invalid email or password credentials');
  }

  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    throw new UnauthorizedError('Invalid email or password credentials');
  }

  if (!user.isActive) {
    throw new UnauthorizedError('Your account has been deactivated. Please contact support.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id);

  logger.info({ userId: user._id, email: user.email }, 'User logged in successfully');

  return { user, token };
};

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User profile not found');
  }

  const [activeCount, pinnedCount, archivedCount, trashedCount, totalStats] = await Promise.all([
    Note.countDocuments({ user: userId, isTrashed: false, isArchived: false }),
    Note.countDocuments({ user: userId, isPinned: true, isTrashed: false, isArchived: false }),
    Note.countDocuments({ user: userId, isArchived: true, isTrashed: false }),
    Note.countDocuments({ user: userId, isTrashed: true }),
    Note.aggregate([
      { $match: { user: user._id, isTrashed: false } },
      { $group: { _id: null, totalWords: { $sum: '$wordCount' } } },
    ]),
  ]);

  const stats = {
    activeNotes: activeCount,
    pinnedNotes: pinnedCount,
    archivedNotes: archivedCount,
    trashedNotes: trashedCount,
    totalWords: totalStats[0]?.totalWords || 0,
  };

  return { user, stats };
};

const updateProfile = async (userId, updateData) => {
  const allowedFields = ['name', 'themePreference', 'avatarColor'];
  const filteredData = {};

  Object.keys(updateData).forEach((key) => {
    if (allowedFields.includes(key)) {
      filteredData[key] = updateData[key];
    }
  });

  const user = await User.findByIdAndUpdate(userId, filteredData, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new NotFoundError('User profile not found');
  }

  logger.info({ userId: user._id }, 'User profile updated');
  return user;
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new NotFoundError('User profile not found');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new BadRequestError('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  logger.info({ userId: user._id }, 'User password updated successfully');
  return { message: 'Password updated successfully' };
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
};
