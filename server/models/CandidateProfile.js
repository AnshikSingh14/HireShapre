const mongoose = require("mongoose");

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, trim: true, default: "" },
    startYear: { type: String, trim: true, default: "" },
    endYear: { type: String, trim: true, default: "" },
    grade: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    jobTitle: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, trim: true, default: "" },
    startDate: { type: String, trim: true, default: "" },
    endDate: { type: String, trim: true, default: "" },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    issuer: { type: String, trim: true, default: "" },
    issueDate: { type: String, trim: true, default: "" },
    credentialUrl: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    technologies: [{ type: String, trim: true }],
    projectUrl: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const candidateProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    phone: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    headline: { type: String, trim: true, default: "" },
    bio: { type: String, trim: true, default: "" },
    totalExperienceYears: { type: Number, min: 0, default: 0 },
    profilePicture: { type: String, default: "" },
    skills: [{ type: String, trim: true }],
    education: [educationSchema],
    experience: [experienceSchema],
    certifications: [certificationSchema],
    projects: [projectSchema],
    achievements: [{ type: String, trim: true }],
    resume: {
      fileUrl: { type: String, default: "" },
      originalName: { type: String, default: "" },
      uploadedAt: { type: Date, default: null },
    },
    profileLinks: {
      linkedin: { type: String, trim: true, default: "" },
      github: { type: String, trim: true, default: "" },
      portfolio: { type: String, trim: true, default: "" },
    },
  },
  { timestamps: true }
);

// Helper method to compute profile completion percentage (0 to 100)
candidateProfileSchema.methods.calculateCompletion = function () {
  const checks = [
    Boolean(this.phone),
    Boolean(this.location),
    Boolean(this.headline),
    Boolean(this.bio),
    Boolean(this.profilePicture),
    Array.isArray(this.skills) && this.skills.length > 0,
    Array.isArray(this.education) && this.education.length > 0,
    Array.isArray(this.experience) && this.experience.length > 0,
    Array.isArray(this.projects) && this.projects.length > 0,
    Boolean(this.resume && this.resume.fileUrl),
    Boolean(
      this.profileLinks &&
        (this.profileLinks.linkedin || this.profileLinks.github)
    ),
  ];
  const completedCount = checks.filter(Boolean).length;
  return Math.round((completedCount / checks.length) * 100);
};

candidateProfileSchema.index({ skills: 1 });

module.exports = mongoose.model("CandidateProfile", candidateProfileSchema);
