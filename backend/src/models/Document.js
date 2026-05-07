const mongoose = require("mongoose");

const DOCUMENT_STATUSES = ["pending", "uploading", "processing", "completed", "failed"];

const documentSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: [true, "Filename is required"],
      trim: true,
    },
    originalname: {
      type: String,
      required: [true, "Original filename is required"],
      trim: true,
    },
    filesize: {
      type: Number,
      required: [true, "File size is required"],
      min: [0, "File size cannot be negative"],
    },
    mimetype: {
      type: String,
      default: "application/pdf",
    },
    path: {
      type: String,
      required: [true, "File path is required"],
    },
    status: {
      type: String,
      enum: {
        values: DOCUMENT_STATUSES,
        message: `Status must be one of: ${DOCUMENT_STATUSES.join(", ")}`,
      },
      default: "pending",
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Uploader reference is required"],
    },
    uploadDate: {
      type: Date,
      default: Date.now,
    },
    processingProgress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries by user and status
documentSchema.index({ uploadedBy: 1, status: 1 });
documentSchema.index({ uploadDate: -1 });

module.exports = mongoose.model("Document", documentSchema);
