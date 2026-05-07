const express = require("express");
const router = express.Router();
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
} = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

// All notification routes are protected
router.use(protect);

// GET  /api/notifications
router.get("/", getNotifications);

// PATCH /api/notifications/read-all  — must be before /:id
router.patch("/read-all", markAllAsRead);

// PATCH /api/notifications/:id/read
router.patch("/:id/read", markAsRead);

// DELETE /api/notifications
router.delete("/", deleteAllNotifications);

// DELETE /api/notifications/:id
router.delete("/:id", deleteNotification);

module.exports = router;
