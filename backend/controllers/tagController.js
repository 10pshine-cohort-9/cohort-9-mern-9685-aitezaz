const noteService = require('../services/noteService');

const getTags = async (req, res, next) => {
  try {
    const tags = await noteService.getAllTags(req.user._id);
    res.status(200).json({
      success: true,
      data: tags,
    });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await noteService.getAllCategories(req.user._id);
    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTags,
  getCategories,
};
