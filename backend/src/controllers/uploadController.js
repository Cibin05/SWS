const Document = require("../models/Document");
const { createNotification } = require("../services/notificationService");
const { emitToUser } = require("../services/socketService");

/**
 * Simulate background processing for a document:
 *   pending → uploading → processing → completed (or failed)
 *
 * Emits socket progress events and creates notifications at key stages.
 *
 * @param {string} documentId
 * @param {string} userId
 */
const simulateProcessing = async (documentId, userId) => {
  try {
    // Stage 1: uploading
    await Document.findByIdAndUpdate(documentId, {
      status: "uploading",
      processingProgress: 10,
    });
    emitToUser(userId, "upload-progress", {
      documentId,
      status: "uploading",
      progress: 10,
    });

    await delay(1000);

    // Stage 2: processing (simulate incremental progress)
    for (let progress = 20; progress <= 80; progress += 20) {
      await Document.findByIdAndUpdate(documentId, {
        status: "processing",
        processingProgress: progress,
      });
      emitToUser(userId, "upload-progress", {
        documentId,
        status: "processing",
        progress,
      });
      await delay(800);
    }

    // Stage 3: completed
    const completed = await Document.findByIdAndUpdate(
      documentId,
      { status: "completed", processingProgress: 100 },
      { new: true }
    );

    emitToUser(userId, "upload-progress", {
      documentId,
      status: "completed",
      progress: 100,
    });

    await createNotification({
      userId,
      message: `Document "${completed.originalname}" processed successfully`,
      type: "success",
      documentId,
    });
  } catch (error) {
    // Mark as failed on any processing error
    await Document.findByIdAndUpdate(documentId, {
      status: "failed",
      processingProgress: 0,
    });

    emitToUser(userId, "upload-progress", {
      documentId,
      status: "failed",
      progress: 0,
    });

    await createNotification({
      userId,
      message: `Document processing failed`,
      type: "error",
      documentId,
    });

    console.error(`Processing error for document ${documentId}:`, error.message);
  }
};

/** Simple promise-based delay */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * @desc    Upload multiple PDF documents
 * @route   POST /api/upload
 * @access  Private
 */
const uploadDocuments = async (req, res, next) => {
  try {
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No files uploaded. Please attach at least one PDF.",
      });
    }

    const userId = req.user._id;

    // Persist document metadata with initial "pending" status
    const documentPromises = files.map((file) =>
      Document.create({
        filename: file.filename,
        originalname: file.originalname,
        filesize: file.size,
        mimetype: file.mimetype,
        path: file.path,
        status: "pending",
        uploadedBy: userId,
        uploadDate: new Date(),
      })
    );

    const documents = await Promise.all(documentPromises);

    // Respond immediately — processing happens in the background
    res.status(202).json({
      success: true,
      message: `${documents.length} document(s) accepted for processing`,
      data: documents.map((doc) => ({
        _id: doc._id,
        filename: doc.filename,
        originalname: doc.originalname,
        filesize: doc.filesize,
        status: doc.status,
        uploadDate: doc.uploadDate,
      })),
    });

    // Kick off background processing for each document (non-blocking)
    for (const doc of documents) {
      simulateProcessing(doc._id.toString(), userId.toString());
    }

    // Emit bulk upload started event
    emitToUser(userId.toString(), "bulk-upload-started", {
      count: documents.length,
      documentIds: documents.map((d) => d._id),
    });

    // After all processing completes, emit bulk-upload-complete
    // We use a separate async chain so the response is already sent
    Promise.allSettled(
      documents.map((doc) =>
        waitForCompletion(doc._id.toString(), userId.toString())
      )
    ).then(() => {
      emitToUser(userId.toString(), "bulk-upload-complete", {
        count: documents.length,
        message: `All ${documents.length} document(s) have been processed`,
      });
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Poll the DB until a document reaches a terminal state (completed/failed).
 * Used to know when to fire the bulk-upload-complete event.
 */
const waitForCompletion = async (documentId, userId, maxWait = 30000) => {
  const interval = 1000;
  let elapsed = 0;

  while (elapsed < maxWait) {
    await delay(interval);
    elapsed += interval;

    const doc = await Document.findById(documentId).select("status");
    if (!doc) break;
    if (doc.status === "completed" || doc.status === "failed") return;
  }
};

/**
 * @desc    Upload a single PDF document
 * @route   POST /api/upload/single
 * @access  Private
 */
const uploadSingleDocument = async (req, res, next) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded. Please attach a PDF.",
      });
    }

    const userId = req.user._id;

    const document = await Document.create({
      filename: file.filename,
      originalname: file.originalname,
      filesize: file.size,
      mimetype: file.mimetype,
      path: file.path,
      status: "pending",
      uploadedBy: userId,
      uploadDate: new Date(),
    });

    res.status(202).json({
      success: true,
      message: "Document accepted for processing",
      data: {
        _id: document._id,
        filename: document.filename,
        originalname: document.originalname,
        filesize: document.filesize,
        status: document.status,
        uploadDate: document.uploadDate,
      },
    });

    // Background processing
    simulateProcessing(document._id.toString(), userId.toString());
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadDocuments, uploadSingleDocument };
