const mongoose = require("mongoose");

// Validate MongoDB ObjectId parameter
const validateObjectId = (paramName = "id") => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} parameter.`,
      });
    }
    next();
  };
};

// Simple helper to check required body fields
const requireFields = (fields) => {
  return (req, res, next) => {
    const missing = fields.filter((field) => {
      const val = req.body[field];
      return val === undefined || val === null || String(val).trim() === "";
    });

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(", ")}`,
      });
    }
    next();
  };
};

module.exports = { validateObjectId, requireFields };
