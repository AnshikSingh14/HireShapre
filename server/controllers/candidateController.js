const CandidateProfile = require("../models/CandidateProfile");
const Application = require("../models/Application");
const Interview = require("../models/Interview");
const SavedJob = require("../models/SavedJob");
const Job = require("../models/Job");

// GET /api/candidate/profile
const getMyProfile = async (req, res, next) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user._id }).populate(
      "userId",
      "name email role status"
    );

    if (!profile) {
      profile = await CandidateProfile.create({ userId: req.user._id });
      profile = await profile.populate("userId", "name email role status");
    }

    const completionPercentage = profile.calculateCompletion();

    res.json({
      success: true,
      profile,
      completionPercentage,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/candidate/profile
const updateMyProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      "phone",
      "location",
      "headline",
      "bio",
      "totalExperienceYears",
      "skills",
      "education",
      "experience",
      "certifications",
      "projects",
      "achievements",
      "profileLinks",
    ];

    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    });

    await profile.save();
    await profile.populate("userId", "name email role status");

    res.json({
      success: true,
      message: "Candidate profile updated successfully.",
      profile,
      completionPercentage: profile.calculateCompletion(),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/candidate/resume
const uploadMyResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF resume file to upload.",
      });
    }

    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    profile.resume = {
      fileUrl: `/uploads/resumes/${req.file.filename}`,
      originalName: req.file.originalname,
      uploadedAt: new Date(),
    };

    await profile.save();

    res.json({
      success: true,
      message: "Resume uploaded successfully.",
      resume: profile.resume,
      completionPercentage: profile.calculateCompletion(),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/candidate/picture
const uploadProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image file to upload.",
      });
    }

    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    profile.profilePicture = `/uploads/avatars/${req.file.filename}`;
    await profile.save();

    res.json({
      success: true,
      message: "Profile picture updated successfully.",
      profilePicture: profile.profilePicture,
      completionPercentage: profile.calculateCompletion(),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/candidate/dashboard
const getCandidateDashboard = async (req, res, next) => {
  try {
    const candidateId = req.user._id;

    let profile = await CandidateProfile.findOne({ userId: candidateId });
    if (!profile) {
      profile = await CandidateProfile.create({ userId: candidateId });
    }

    const [applications, savedCount, upcomingInterviews] = await Promise.all([
      Application.find({ candidateId })
        .populate({
          path: "jobId",
          select: "title location jobType salaryMin salaryMax status",
          populate: { path: "companyId", select: "name logo" },
        })
        .sort({ appliedAt: -1 })
        .limit(5),
      SavedJob.countDocuments({ userId: candidateId }),
      Interview.find({
        candidateId,
        status: { $in: ["Scheduled", "Rescheduled"] },
        date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      })
        .populate("jobId", "title")
        .sort({ date: 1 })
        .limit(5),
    ]);

    const statusCountsAgg = await Application.aggregate([
      { $match: { candidateId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const statusBreakdown = {};
    let totalApplications = 0;
    statusCountsAgg.forEach((item) => {
      statusBreakdown[item._id] = item.count;
      totalApplications += item.count;
    });

    res.json({
      success: true,
      dashboard: {
        completionPercentage: profile.calculateCompletion(),
        totalApplications,
        savedJobsCount: savedCount,
        upcomingInterviewsCount: upcomingInterviews.length,
        statusBreakdown,
        recentApplications: applications,
        upcomingInterviews,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/candidate/saved-jobs
const getSavedJobs = async (req, res, next) => {
  try {
    const saved = await SavedJob.find({ userId: req.user._id })
      .populate({
        path: "jobId",
        populate: { path: "companyId", select: "name logo location industry" },
      })
      .sort({ createdAt: -1 });

    // Filter out any deleted jobs cleanly
    const validSaved = saved.filter((item) => item.jobId !== null);

    res.json({
      success: true,
      savedJobs: validSaved,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/candidate/saved-jobs/:jobId
const toggleSaveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    const existing = await SavedJob.findOne({
      userId: req.user._id,
      jobId,
    });

    if (existing) {
      await existing.deleteOne();
      return res.json({
        success: true,
        saved: false,
        message: "Job removed from saved list.",
      });
    }

    await SavedJob.create({ userId: req.user._id, jobId });
    res.status(201).json({
      success: true,
      saved: true,
      message: "Job saved to wishlist.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  uploadProfilePicture,
  getCandidateDashboard,
  getSavedJobs,
  toggleSaveJob,
};
