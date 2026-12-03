const mongoose = require("mongoose");

const interviewFeedbackSchema = new mongoose.Schema(
  {
    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Interview",
      required: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    interviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    evaluatorName: {
      type: String,
      required: true,
      trim: true,
    },
    ratings: {
      technicalKnowledge: {
        type: Number,
        required: true,
        min: 0,
        max: 30,
      },
      problemSolving: {
        type: Number,
        required: true,
        min: 0,
        max: 25,
      },
      communication: {
        type: Number,
        required: true,
        min: 0,
        max: 20,
      },
      practicalSkills: {
        type: Number,
        required: true,
        min: 0,
        max: 15,
      },
      confidenceApproach: {
        type: Number,
        required: true,
        min: 0,
        max: 10,
      },
    },
    totalScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    recommendation: {
      type: String,
      enum: ["Strong Hire", "Hire", "Hold", "No Hire"],
      required: true,
    },
    finalDecision: {
      type: String,
      enum: ["Pending", "Proceed to Next Round", "Selected", "Rejected"],
      default: "Pending",
    },
    comments: {
      type: String,
      required: [true, "Evaluation comments are required"],
      trim: true,
    },
  },
  { timestamps: true }
);

// Automatically calculate totalScore out of 100 before saving
interviewFeedbackSchema.pre("save", function (next) {
  const r = this.ratings;
  this.totalScore =
    Number(r.technicalKnowledge || 0) +
    Number(r.problemSolving || 0) +
    Number(r.communication || 0) +
    Number(r.practicalSkills || 0) +
    Number(r.confidenceApproach || 0);
  next();
});

interviewFeedbackSchema.index({ interviewId: 1 });
interviewFeedbackSchema.index({ applicationId: 1 });

module.exports = mongoose.model("InterviewFeedback", interviewFeedbackSchema);
