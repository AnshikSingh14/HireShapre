const Report = require("../models/Report");
const logActivity = require("../utils/logActivity");

// POST /api/reports
const createReport = async (req, res, next) => {
  try {
    const { targetType, targetId, reason, details } = req.body;

    if (!targetType || !targetId || !reason) {
      return res.status(400).json({
        success: false,
        message: "Target type, target ID, and reason are required.",
      });
    }

    const report = await Report.create({
      reportedBy: req.user._id,
      targetType,
      targetId,
      reason,
      details: details || "",
    });

    await logActivity({
      userId: req.user._id,
      action: "REPORT_CREATED",
      entityType: "Report",
      entityId: report._id,
      details: `Reported ${targetType} (${reason})`,
    });

    res.status(201).json({
      success: true,
      message: "Report submitted to administrators for review.",
      report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createReport };
