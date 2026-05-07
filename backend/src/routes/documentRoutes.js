const express = require("express");
const router = express.Router();
const {
  getDocuments,
  getDocumentById,
  deleteDocument,
  getDocumentStats,
} = require("../controllers/documentController");
const { protect } = require("../middleware/authMiddleware");

// All document routes are protected
router.use(protect);

// GET /api/documents/stats  — must be before /:id to avoid "stats" being treated as an ID
router.get("/stats", getDocumentStats);

// GET /api/documents
router.get("/", getDocuments);

// GET /api/documents/:id
router.get("/:id", getDocumentById);

// DELETE /api/documents/:id
router.delete("/:id", deleteDocument);

module.exports = router;
