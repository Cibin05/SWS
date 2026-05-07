const Notification = require("../models/Notification");
const { emitToUser } = require("./socketService");

/**
 * Create a notification in the database and push it to the user in real time.
 *
 * @param {object} options
 * @param {string} options.userId      - Recipient user ID
 * @param {string} options.message     - Notification message
 * @param {"success"|"error"|"info"} options.type - Notification type
 * @param {string} [options.documentId] - Optional related document ID
 * @returns {Promise<import("../models/Notification").default>}
 */
const createNotification = async ({ userId, message, type = "info", documentId = null }) => {
  const notification = await Notification.create({
    userId,
    message,
    type,
    documentId,
  });

  // Push real-time event to the user's socket room
  emitToUser(userId.toString(), "new-notification", {
    _id: notification._id,
    message: notification.message,
    type: notification.type,
    read: notification.read,
    documentId: notification.documentId,
    createdAt: notification.createdAt,
  });

  return notification;
};

module.exports = { createNotification };
