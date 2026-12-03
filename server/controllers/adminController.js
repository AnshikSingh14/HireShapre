const User = require("../models/User");
const Company = require("../models/Company");
const Job = require("../models/Job");
const Application = require("../models/Application");
const Interview = require("../models/Interview");
const Report = require("../models/Report");
const ActivityLog = require("../models/ActivityLog");
const createNotification = require("../utils/createNotification");
const logActivity = require("../utils/logActivity");

// GET /api/admin/analytics
const getPlatformAnalytics = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCompanies,
      pendingCompanies,
      totalJobs,
      activeJobs,
      totalApplications,
      totalInterviews,
      pendingReports,
      usersByRole,
      applicationsByStatus,
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: "admin" } }),
      Company.countDocuments(),
      Company.countDocuments({ verificationStatus: "pending" }),
      Job.countDocuments(),
      Job.countDocuments({ status: "active", approvalStatus: "approved" }),
      Application.countDocuments(),
      Interview.countDocuments(),
      Report.countDocuments({ status: "pending" }),
      User.aggregate([
        { $match: { role: { $ne: "admin" } } },
        { $group: { _id: "$role", count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      success: true,
      analytics: {
        totalUsers,
        totalCompanies,
        pendingCompanies,
        totalJobs,
        activeJobs,
        totalApplications,
        totalInterviews,
        pendingReports,
        usersByRole,
        applicationsByStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { role = "", status = "", search = "" } = req.query;
    const query = { role: { $ne: "admin" } };

    if (role) query.role = role;
    if (status) query.status = status;
    if (search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(query).select("-passwordHash").sort({ createdAt: -1 });

    res.json({
      success: true,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/users/:id/status
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["active", "suspended", "deactivated"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value.",
      });
    }

    const user = await User.findById(req.params.id).select("-passwordHash");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot modify another admin account.",
      });
    }

    user.status = status;
    await user.save();

    await logActivity({
      userId: req.user._id,
      action: "USER_STATUS_CHANGED",
      entityType: "User",
      entityId: user._id,
      details: `Set user ${user.email} status to ${status}`,
    });

    res.json({
      success: true,
      message: `User status updated to ${status}.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/companies
const getAllCompanies = async (req, res, next) => {
  try {
    const { verificationStatus = "" } = req.query;
    const query = {};
    if (verificationStatus) {
      query.verificationStatus = verificationStatus;
    }

    const companies = await Company.find(query)
      .populate("recruiterId", "name email status")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      companies,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/companies/:id/verify
const verifyCompany = async (req, res, next) => {
  try {
    const { verificationStatus, adminRemarks } = req.body;
    if (!["approved", "rejected", "pending"].includes(verificationStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification status.",
      });
    }

    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found.",
      });
    }

    company.verificationStatus = verificationStatus;
    if (adminRemarks !== undefined) {
      company.adminRemarks = adminRemarks;
    }
    await company.save();

    await Promise.all([
      createNotification({
        userId: company.recruiterId,
        message: `Your company "${company.name}" verification status is now "${verificationStatus}".`,
        type: "company",
        relatedId: company._id,
      }),
      logActivity({
        userId: req.user._id,
        action: "COMPANY_VERIFIED",
        entityType: "Company",
        entityId: company._id,
        details: `${company.name} marked ${verificationStatus}`,
      }),
    ]);

    res.json({
      success: true,
      message: `Company marked as ${verificationStatus}.`,
      company,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/jobs
const getAllJobsAdmin = async (req, res, next) => {
  try {
    const { approvalStatus = "" } = req.query;
    const query = {};
    if (approvalStatus) query.approvalStatus = approvalStatus;

    const jobs = await Job.find(query)
      .populate("companyId", "name location")
      .populate("recruiterId", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/jobs/:id/moderate
const moderateJob = async (req, res, next) => {
  try {
    const { approvalStatus } = req.body;
    if (!["approved", "rejected", "pending"].includes(approvalStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid approval status.",
      });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    job.approvalStatus = approvalStatus;
    await job.save();

    await createNotification({
      userId: job.recruiterId,
      message: `Your job "${job.title}" moderation status is now "${approvalStatus}".`,
      type: "system",
      relatedId: job._id,
    });

    res.json({
      success: true,
      message: `Job marked as ${approvalStatus}.`,
      job,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/reports
const getAllReports = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate("reportedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      reports,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/reports/:id
const updateReportStatus = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    if (!["pending", "reviewed", "dismissed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report status.",
      });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    report.status = status;
    if (adminNotes !== undefined) report.adminNotes = adminNotes;
    await report.save();

    await logActivity({
      userId: req.user._id,
      action: "REPORT_UPDATED",
      entityType: "Report",
      entityId: report._id,
      details: `Report marked as ${status}`,
    });

    res.json({
      success: true,
      message: `Report marked as ${status}.`,
      report,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/logs
const getActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find()
      .populate("userId", "name email role")
      .sort({ timestamp: -1 })
      .limit(50);

    res.json({
      success: true,
      logs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlatformAnalytics,
  getAllUsers,
  updateUserStatus,
  getAllCompanies,
  verifyCompany,
  getAllJobsAdmin,
  moderateJob,
  getAllReports,
  updateReportStatus,
  getActivityLogs,
};
