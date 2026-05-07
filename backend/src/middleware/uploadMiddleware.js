const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/**
 * Multer disk storage configuration.
 * Files are stored in backend/uploads/ with a timestamped unique filename.
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext)
      .replace(/\s+/g, "-")
      .toLowerCase();
    cb(null, `${baseName}-${uniqueSuffix}${ext}`);
  },
});

/**
 * File filter — only accept PDF files.
 */
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ["application/pdf"];
  const allowedExtensions = [".pdf"];
  const ext = path.extname(file.originalname).toLowerCase();

  if (
    allowedMimeTypes.includes(file.mimetype) &&
    allowedExtensions.includes(ext)
  ) {
    cb(null, true);
  } else {
    cb(
      Object.assign(new Error("Only PDF files are allowed"), {
        code: "INVALID_FILE_TYPE",
      }),
      false
    );
  }
};

// 50 MB per file limit
const MAX_FILE_SIZE = 50 * 1024 * 1024;

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 10, // max 10 files per bulk upload
  },
});

/**
 * Middleware for single PDF upload (field name: "document")
 */
const uploadSingle = upload.single("document");

/**
 * Middleware for multiple PDF uploads (field name: "documents", max 10)
 */
const uploadMultiple = upload.array("documents", 10);

/**
 * Wrapper to convert multer callback errors into Express next(err) calls.
 */
const handleSingleUpload = (req, res, next) => {
  uploadSingle(req, res, (err) => {
    if (err) return next(err);
    next();
  });
};

const handleMultipleUpload = (req, res, next) => {
  uploadMultiple(req, res, (err) => {
    if (err) return next(err);
    next();
  });
};

module.exports = { handleSingleUpload, handleMultipleUpload };
