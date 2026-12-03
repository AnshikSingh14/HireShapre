const ActivityLog = require("../models/ActivityLog");

// Helper to record important actions for audit/activity history
const logActivity = async ({ userId, action, entityType, entityId = null, details = "" }) => {
  try {
    if (!userId || !action || !entityType) return null;
    return await ActivityLog.create({
      userId,
      action,
      entityType,
      entityId,
      details,
    });
  } catch (err) {
    console.error("Failed to log activity:", err.message);
    return null;
  }
};

module.exports = logActivity;
