const Document = require("../models/Document");

/**
 * @desc    Get all documents for the authenticated user
 * @route   GET /api/documents
 * @access  Private
 */
const getDocuments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20, sort = "-uploadDate" } = req.query;

    const filter = { uploadedBy: req.user._id };
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const [documents, total] = await Promise.all([
      Document.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .select("-path -__v"),
      Document.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: documents,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single document by ID
 * @route   GET /api/documents/:id
 * @access  Private
 */
const getDocumentById = async (req, res, next) => {
  try {
    const document = await Document.findOne({
      _id: req.params.id,
      uploadedBy: req.user._id,
    }).select("-path -__v");

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a document by ID
 * @route   DELETE /api/documents/:id
 * @access  Private
 */
const deleteDocument = async (req, res, next) => {
  try {
    const fs = require("fs");

    const document = await Document.findOne({
      _id: req.params.id,
      uploadedBy: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Remove file from disk if it exists
    if (document.path && fs.existsSync(document.path)) {
      fs.unlinkSync(document.path);
    }

    await document.deleteOne();

    res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get document statistics for the authenticated user
 * @route   GET /api/documents/stats
 * @access  Private
 */
const getDocumentStats = async (req, res, next) => {
  try {
    const stats = await Document.aggregate([
      { $match: { uploadedBy: req.user._id } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalSize: { $sum: "$filesize" },
        },
      },
    ]);

    const result = {
      total: 0,
      totalSize: 0,
      byStatus: {},
    };

    stats.forEach(({ _id, count, totalSize }) => {
      result.byStatus[_id] = { count, totalSize };
      result.total += count;
      result.totalSize += totalSize;
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDocuments, getDocumentById, deleteDocument, getDocumentStats };
