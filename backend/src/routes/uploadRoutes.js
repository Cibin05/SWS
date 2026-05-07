const express = require("express");
const router = express.Router();
const { uploadDocuments, uploadSingleDocument } = require("../controllers/uploadController");
const { protect } = require("../middleware/authMiddleware");
const { handleMultipleUpload, handleSingleUpload } = require("../middleware/uploadMiddleware");

// POST /api/upload          — bulk upload (up to 10 PDFs)
router.post("/", protect, handleMultipleUpload, uploadDocuments);

// POST /api/upload/single   — single PDF upload
router.post("/single", protect, handleSingleUpload, uploadSingleDocument);

module.exports = router;
