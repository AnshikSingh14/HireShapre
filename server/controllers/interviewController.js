const Interview = require("../models/Interview");
const Application = require("../models/Application");
const createNotification = require("../utils/createNotification");
const logActivity = require("../utils/logActivity");

// POST /api/interviews
const scheduleInterview = async (req, res, next) => {
  try {
    const {
      applicationId,
      round,
      roundTitle,
      interviewerName,
      interviewerEmail,
      date,
      time,
      interviewType,
      meetingLink,
      notes,
    } = req.body;

    const application = await Application.findById(applicationId).populate("jobId");
    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    if (application.jobId.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to schedule interviews for this job.",
      });
    }

    const interviewDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(interviewDate.getTime()) || interviewDate < today) {
      return res.status(400).json({
        success: false,
        message: "Please choose today or a future date for the interview.",
      });
    }

    const existingRounds = await Interview.countDocuments({ applicationId });

    const interview = await Interview.create({
      applicationId: application._id,
      jobId: application.jobId._id,
      candidateId: application.candidateId,
      recruiterId: req.user._id,
      round: round ? Number(round) : existingRounds + 1,
      roundTitle: roundTitle || `Round ${existingRounds + 1}`,
      interviewerName,
      interviewerEmail: interviewerEmail || "",
      date: interviewDate,
      time,
      interviewType,
      meetingLink,
      notes: notes || "",
      status: "Scheduled",
    });

    // Update application status to Interview Scheduled
    application.status = "Interview Scheduled";
    application.lastUpdated = new Date();
    application.statusHistory.push({
      status: "Interview Scheduled",
      changedBy: req.user._id,
      remarks: `${interview.roundTitle} scheduled for ${interviewDate.toDateString()} at ${time}`,
      changedAt: new Date(),
    });
    await application.save();

    await Promise.all([
      createNotification({
        userId: application.candidateId,
        message: `Interview (${interview.roundTitle}) scheduled for "${application.jobId.title}" on ${interviewDate.toDateString()} at ${time}.`,
        type: "interview",
        relatedId: interview._id,
      }),
      logActivity({
        userId: req.user._id,
        action: "INTERVIEW_SCHEDULED",
        entityType: "Interview",
        entityId: interview._id,
        details: `Scheduled ${interview.roundTitle} for job "${application.jobId.title}"`,
      }),
    ]);

    res.status(201).json({
      success: true,
      message: "Interview scheduled successfully.",
      interview,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/interviews/my
const getMyInterviews = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "recruiter"
        ? { recruiterId: req.user._id }
        : { candidateId: req.user._id };

    const interviews = await Interview.find(filter)
      .populate({
        path: "jobId",
        select: "title location",
        populate: { path: "companyId", select: "name logo" },
      })
      .populate("candidateId", "name email")
      .populate("recruiterId", "name email")
      .sort({ date: 1, time: 1 });

    res.json({
      success: true,
      interviews,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/interviews/:id
const updateInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id).populate("jobId", "title");
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    if (interview.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to modify this interview.",
      });
    }

    const { date, time, interviewType, meetingLink, interviewerName, roundTitle, notes, status } =
      req.body;

    if (date) interview.date = new Date(date);
    if (time) interview.time = time;
    if (interviewType) interview.interviewType = interviewType;
    if (meetingLink) interview.meetingLink = meetingLink;
    if (interviewerName) interview.interviewerName = interviewerName;
    if (roundTitle) interview.roundTitle = roundTitle;
    if (notes !== undefined) interview.notes = notes;
    interview.status = status || "Rescheduled";

    await interview.save();

    await createNotification({
      userId: interview.candidateId,
      message: `Your interview (${interview.roundTitle}) for "${interview.jobId.title}" was updated (${interview.status}) - ${new Date(
        interview.date
      ).toDateString()} at ${interview.time}.`,
      type: "interview",
      relatedId: interview._id,
    });

    res.json({
      success: true,
      message: "Interview updated successfully.",
      interview,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/interviews/:id/cancel
const cancelInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id).populate("jobId", "title");
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    if (interview.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this interview.",
      });
    }

    interview.status = "Cancelled";
    await interview.save();

    await createNotification({
      userId: interview.candidateId,
      message: `Your interview (${interview.roundTitle}) for "${interview.jobId.title}" has been cancelled.`,
      type: "interview",
      relatedId: interview._id,
    });

    res.json({
      success: true,
      message: "Interview cancelled.",
      interview,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  scheduleInterview,
  getMyInterviews,
  updateInterview,
  cancelInterview,
};
