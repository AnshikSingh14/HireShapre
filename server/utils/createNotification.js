const Notification = require("../models/Notification");

// Helper to create an in-app notification record
const createNotification = async ({ userId, message, type = "system", relatedId = null }) => {
  try {
    if (!userId || !message) return null;
    return await Notification.create({
      userId,
      message,
      type,
      relatedId,
    });
  } catch (err) {
    console.error("Failed to create notification:", err.message);
    return null;
  }
};

module.exports = createNotification;
