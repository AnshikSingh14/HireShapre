const Job = require("../models/Job");
const Application = require("../models/Application");
const Interview = require("../models/Interview");
const Company = require("../models/Company");
const ActivityLog = require("../models/ActivityLog");

// GET /api/recruiter/stats
const getRecruiterStats = async (req, res, next) => {
  try {
    const recruiterId = req.user._id;

    const [company, jobs, upcomingInterviews, recentLogs] = await Promise.all([
      Company.findOne({ recruiterId }),
      Job.find({ recruiterId }).select("_id title status applicantCount createdAt"),
      Interview.find({
        recruiterId,
        status: { $in: ["Scheduled", "Rescheduled"] },
        date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      })
        .populate("jobId", "title")
        .populate("candidateId", "name email")
        .sort({ date: 1 })
        .limit(5),
      ActivityLog.find({ userId: recruiterId }).sort({ timestamp: -1 }).limit(10),
    ]);

    const jobIds = jobs.map((j) => j._id);

    // MongoDB Aggregation for applications by status
    const statusAggregation = await Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const statusCounts = {
      Applied: 0,
      "Under Review": 0,
      Shortlisted: 0,
      "Interview Scheduled": 0,
      Selected: 0,
      Rejected: 0,
    };

    let totalApplications = 0;
    statusAggregation.forEach((row) => {
      statusCounts[row._id] = row.count;
      totalApplications += row.count;
    });

    const activeJobsCount = jobs.filter((j) => j.status === "active").length;
    const totalJobsCount = jobs.length;
    const hiredCount = statusCounts.Selected || 0;

    res.json({
      success: true,
      stats: {
        company,
        activeJobsCount,
        totalJobsCount,
        totalApplications,
        hiredCount,
        statusCounts,
        upcomingInterviews,
        recentJobs: jobs.slice(0, 5),
        recentLogs,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRecruiterStats };
