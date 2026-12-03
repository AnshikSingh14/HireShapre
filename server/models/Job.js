const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Job description is required"],
      trim: true,
    },
    responsibilities: {
      type: String,
      trim: true,
      default: "",
    },
    qualifications: {
      type: String,
      trim: true,
      default: "",
    },
    jobType: {
      type: String,
      enum: ["Full-Time", "Part-Time", "Internship", "Contract", "Remote"],
      required: [true, "Job type is required"],
    },
    location: {
      type: String,
      required: [true, "Job location is required"],
      trim: true,
    },
    experienceLevel: {
      type: String,
      enum: ["Fresher", "Junior (1-3 yrs)", "Mid-Level (3-5 yrs)", "Senior (5+ yrs)"],
      required: [true, "Experience level is required"],
    },
    salaryMin: {
      type: Number,
      required: [true, "Minimum salary is required"],
      min: [0, "Minimum salary cannot be negative"],
    },
    salaryMax: {
      type: Number,
      required: [true, "Maximum salary is required"],
      min: [0, "Maximum salary cannot be negative"],
    },
    requiredSkills: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one required skill must be added",
      },
    },
    deadline: {
      type: Date,
      required: [true, "Application deadline is required"],
    },
    vacancyCount: {
      type: Number,
      required: [true, "Vacancy count is required"],
      min: [1, "Vacancy count must be at least 1"],
    },
    status: {
      type: String,
      enum: ["active", "closed"],
      default: "active",
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    applicantCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

jobSchema.index({ title: "text", description: "text", location: "text" });
jobSchema.index({ status: 1, approvalStatus: 1, createdAt: -1 });
jobSchema.index({ companyId: 1 });
jobSchema.index({ recruiterId: 1 });

module.exports = mongoose.model("Job", jobSchema);
