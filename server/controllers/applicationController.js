const Application = require("../models/Application");
const Job = require("../models/Job");
const CandidateProfile = require("../models/CandidateProfile");
const Interview = require("../models/Interview");
const InterviewFeedback = require("../models/InterviewFeedback");
const createNotification = require("../utils/createNotification");
const logActivity = require("../utils/logActivity");

// POST /api/applications
const applyForJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter, useSavedResume } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: "Job ID is required.",
      });
    }

    const job = await Job.findById(jobId).populate("companyId", "name");
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    if (job.status !== "active" || job.approvalStatus !== "approved") {
      return res.status(400).json({
        success: false,
        message: "This job is no longer accepting applications.",
      });
    }

    if (new Date(job.deadline) < new Date()) {
      return res.status(400).json({
        success: false,
        message: "The application deadline for this job has passed.",
      });
    }

    const existing = await Application.findOne({
      jobId: job._id,
      candidateId: req.user._id,
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job.",
      });
    }

    let resumeData = null;

    if (req.file) {
      resumeData = {
        fileUrl: `/uploads/resumes/${req.file.filename}`,
        originalName: req.file.originalname,
      };
    } else if (useSavedResume === "true" || useSavedResume === true || !req.file) {
      const profile = await CandidateProfile.findOne({ userId: req.user._id });
      if (profile && profile.resume && profile.resume.fileUrl) {
        resumeData = {
          fileUrl: profile.resume.fileUrl,
          originalName: profile.resume.originalName || "saved-resume.pdf",
        };
      }
    }

    if (!resumeData) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF resume or save one in your profile first.",
      });
    }

    const application = await Application.create({
      jobId: job._id,
      candidateId: req.user._id,
      companyId: job.companyId._id,
      resume: resumeData,
      coverLetter: coverLetter || "",
      status: "Applied",
      statusHistory: [
        {
          status: "Applied",
          changedBy: req.user._id,
          remarks: "Application submitted",
          changedAt: new Date(),
        },
      ],
    });

    await Job.findByIdAndUpdate(job._id, { $inc: { applicantCount: 1 } });

    await Promise.all([
      createNotification({
        userId: req.user._id,
        message: `Application submitted for "${job.title}" at ${job.companyId.name}.`,
        type: "application",
        relatedId: application._id,
      }),
      createNotification({
        userId: job.recruiterId,
        message: `New application received from ${req.user.name} for "${job.title}".`,
        type: "application",
        relatedId: application._id,
      }),
      logActivity({
        userId: req.user._id,
        action: "APPLICATION_SUBMITTED",
        entityType: "Application",
        entityId: application._id,
        details: `Applied for job "${job.title}"`,
      }),
    ]);

    res.status(201).json({
      success: true,
      message: "Application submitted successfully!",
      application,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/my
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidateId: req.user._id })
      .populate({
        path: "jobId",
        select: "title location jobType salaryMin salaryMax deadline status",
        populate: { path: "companyId", select: "name logo location" },
      })
      .sort({ appliedAt: -1 });

    // Attach interview feedback visible for each application
    const appIds = applications.map((a) => a._id);
    const feedbacks = await InterviewFeedback.find({
      applicationId: { $in: appIds },
    }).select("applicationId totalScore recommendation finalDecision comments createdAt");

    const feedbackByApp = {};
    feedbacks.forEach((fb) => {
      const key = fb.applicationId.toString();
      if (!feedbackByApp[key]) feedbackByApp[key] = [];
      feedbackByApp[key].push(fb);
    });

    const enriched = applications.map((app) => ({
      ...app.toObject(),
      feedbacks: feedbackByApp[app._id.toString()] || [],
    }));

    res.json({
      success: true,
      applications: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/job/:jobId
const getJobApplications = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found.",
      });
    }

    if (job.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view applicants for this job.",
      });
    }

    const { status = "", skill = "", minExperience = "" } = req.query;

    const appQuery = { jobId: job._id };
    if (status.trim()) {
      appQuery.status = status.trim();
    }

    const applications = await Application.find(appQuery)
      .populate("candidateId", "name email status")
      .sort({ appliedAt: -1 });

    const candidateIds = applications.map((a) => a.candidateId?._id).filter(Boolean);
    const profiles = await CandidateProfile.find({
      userId: { $in: candidateIds },
    });

    const profileMap = {};
    profiles.forEach((p) => {
      profileMap[p.userId.toString()] = p;
    });

    let results = applications.map((app) => {
      const profile = app.candidateId
        ? profileMap[app.candidateId._id.toString()] || null
        : null;
      return {
        ...app.toObject(),
        candidateProfile: profile,
      };
    });

    // Optional filtering by skill or experience years
    if (skill.trim()) {
      const skillLower = skill.trim().toLowerCase();
      results = results.filter((item) =>
        item.candidateProfile?.skills?.some((s) =>
          s.toLowerCase().includes(skillLower)
        )
      );
    }

    if (minExperience !== "" && !Number.isNaN(Number(minExperience))) {
      const minExp = Number(minExperience);
      results = results.filter(
        (item) => (item.candidateProfile?.totalExperienceYears || 0) >= minExp
      );
    }

    res.json({
      success: true,
      job,
      applications: results,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/applications/:id/status
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, remarks, candidateFeedback } = req.body;
    const validStatuses = [
      "Applied",
      "Under Review",
      "Shortlisted",
      "Interview Scheduled",
      "Selected",
      "Rejected",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    const application = await Application.findById(req.params.id).populate("jobId");
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (application.jobId.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this application.",
      });
    }

    application.status = status;
    application.lastUpdated = new Date();
    if (candidateFeedback !== undefined) {
      application.candidateFeedback = candidateFeedback.trim();
    }

    application.statusHistory.push({
      status,
      changedBy: req.user._id,
      remarks: remarks || `Status changed to ${status}`,
      changedAt: new Date(),
    });

    await application.save();

    await Promise.all([
      createNotification({
        userId: application.candidateId,
        message: `Your application for "${application.jobId.title}" is now "${status}".`,
        type: "status_update",
        relatedId: application._id,
      }),
      logActivity({
        userId: req.user._id,
        action: "APPLICATION_STATUS_UPDATED",
        entityType: "Application",
        entityId: application._id,
        details: `Updated status to ${status}`,
      }),
    ]);

    res.json({
      success: true,
      message: `Application status updated to ${status}.`,
      application,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/applications/:id/notes
const updateRecruiterNotes = async (req, res, next) => {
  try {
    const { recruiterNotes, candidateFeedback } = req.body;
    const application = await Application.findById(req.params.id).populate("jobId");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (application.jobId.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to add notes to this application.",
      });
    }

    if (recruiterNotes !== undefined) {
      application.recruiterNotes = recruiterNotes;
    }
    if (candidateFeedback !== undefined) {
      application.candidateFeedback = candidateFeedback;
    }
    application.lastUpdated = new Date();
    await application.save();

    res.json({
      success: true,
      message: "Notes saved successfully.",
      application,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/:id
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate({
        path: "jobId",
        populate: { path: "companyId", select: "name logo location" },
      })
      .populate("candidateId", "name email");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const isCandidate =
      application.candidateId._id.toString() === req.user._id.toString();
    const isRecruiter =
      application.jobId.recruiterId.toString() === req.user._id.toString();

    if (!isCandidate && !isRecruiter && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    const [profile, interviews, feedbacks] = await Promise.all([
      CandidateProfile.findOne({ userId: application.candidateId._id }),
      Interview.find({ applicationId: application._id }).sort({ round: 1, date: 1 }),
      InterviewFeedback.find({ applicationId: application._id }).sort({ createdAt: 1 }),
    ]);

    res.json({
      success: true,
      application,
      candidateProfile: profile,
      interviews,
      feedbacks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  updateRecruiterNotes,
  getApplicationById,
};
