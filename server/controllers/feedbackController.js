const InterviewFeedback = require("../models/InterviewFeedback");
const Interview = require("../models/Interview");
const Application = require("../models/Application");
const createNotification = require("../utils/createNotification");
const logActivity = require("../utils/logActivity");

// POST /api/feedback
const submitFeedback = async (req, res, next) => {
  try {
    const {
      interviewId,
      evaluatorName,
      ratings,
      recommendation,
      finalDecision,
      comments,
    } = req.body;

    const interview = await Interview.findById(interviewId).populate("jobId", "title");
    if (!interview) {
      return res.status(404).json({
        success: false,
        message: "Interview not found.",
      });
    }

    if (interview.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to submit feedback for this interview.",
      });
    }

    if (!ratings) {
      return res.status(400).json({
        success: false,
        message: "Ratings object is required.",
      });
    }

    const feedback = await InterviewFeedback.create({
      interviewId: interview._id,
      applicationId: interview.applicationId,
      interviewerId: req.user._id,
      evaluatorName: evaluatorName || interview.interviewerName || req.user.name,
      ratings: {
        technicalKnowledge: Number(ratings.technicalKnowledge || 0),
        problemSolving: Number(ratings.problemSolving || 0),
        communication: Number(ratings.communication || 0),
        practicalSkills: Number(ratings.practicalSkills || 0),
        confidenceApproach: Number(ratings.confidenceApproach || 0),
      },
      recommendation,
      finalDecision: finalDecision || "Pending",
      comments,
    });

    // Mark interview completed
    interview.status = "Completed";
    await interview.save();

    // Update application if final hiring decision is Selected or Rejected
    if (finalDecision === "Selected" || finalDecision === "Rejected") {
      const app = await Application.findById(interview.applicationId);
      if (app) {
        app.status = finalDecision;
        app.lastUpdated = new Date();
        app.candidateFeedback = comments;
        app.statusHistory.push({
          status: finalDecision,
          changedBy: req.user._id,
          remarks: `Final hiring decision recorded after interview (${feedback.totalScore}/100)`,
          changedAt: new Date(),
        });
        await app.save();

        await createNotification({
          userId: app.candidateId,
          message: `Final decision for "${interview.jobId.title}": ${finalDecision}.`,
          type: "status_update",
          relatedId: app._id,
        });
      }
    }

    await logActivity({
      userId: req.user._id,
      action: "FEEDBACK_SUBMITTED",
      entityType: "InterviewFeedback",
      entityId: feedback._id,
      details: `Score ${feedback.totalScore}/100 (${recommendation})`,
    });

    res.status(201).json({
      success: true,
      message: "Interview evaluation submitted successfully.",
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/feedback/interview/:interviewId
const getFeedbackByInterview = async (req, res, next) => {
  try {
    const feedbacks = await InterviewFeedback.find({
      interviewId: req.params.interviewId,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      feedbacks,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/feedback/application/:applicationId
const getFeedbackByApplication = async (req, res, next) => {
  try {
    const feedbacks = await InterviewFeedback.find({
      applicationId: req.params.applicationId,
    })
      .populate("interviewId", "round roundTitle date time interviewType")
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      feedbacks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitFeedback,
  getFeedbackByInterview,
  getFeedbackByApplication,
};
