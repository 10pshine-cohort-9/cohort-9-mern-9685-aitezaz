const exportService = require('../services/exportService');

const exportNotes = async (req, res, next) => {
  try {
    const { format = 'json', ids } = req.query;
    const noteIds = ids ? ids.split(',') : null;
    const exportResult = await exportService.exportNotes(req.user._id, format, noteIds);

    res.setHeader('Content-Type', exportResult.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${exportResult.filename}"`);
    return res.send(exportResult.data);
  } catch (error) {
    next(error);
  }
};

const importNotes = async (req, res, next) => {
  try {
    const result = await exportService.importNotes(req.user._id, req.body);

    const io = req.app.get('io');
    if (io) {
      io.to(req.user._id.toString()).emit('notes:imported', { count: result.count });
    }

    res.status(201).json({
      success: true,
      message: result.message,
      data: {
        count: result.count,
        notes: result.notes,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  exportNotes,
  importNotes,
};
