const Job = require("../models/Job");
const Company = require("../models/Company");
const Application = require("../models/Application");
const logActivity = require("../utils/logActivity");

// GET /api/jobs - Public search, filter, sort, and pagination
const getJobs = async (req, res, next) => {
  try {
    const {
      search = "",
      location = "",
      jobType = "",
      experienceLevel = "",
      companyId = "",
      minSalary = "",
      sort = "newest",
      page = 1,
      limit = 9,
    } = req.query;

    const query = {
      status: "active",
      approvalStatus: "approved",
    };

    if (location.trim()) {
      query.location = { $regex: location.trim(), $options: "i" };
    }

    if (jobType.trim()) {
      query.jobType = jobType.trim();
    }

    if (experienceLevel.trim()) {
      query.experienceLevel = experienceLevel.trim();
    }

    if (companyId.trim()) {
      query.companyId = companyId.trim();
    }

    if (minSalary && !Number.isNaN(Number(minSalary))) {
      query.salaryMax = { $gte: Number(minSalary) };
    }

    if (search.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");
      const matchingCompanies = await Company.find({ name: searchRegex }).select("_id");
      const companyIds = matchingCompanies.map((c) => c._id);

      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { requiredSkills: searchRegex },
        { location: searchRegex },
        { companyId: { $in: companyIds } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    let sortOption = { createdAt: -1 };
    if (sort === "salary_high") {
      sortOption = { salaryMax: -1, createdAt: -1 };
    } else if (sort === "deadline") {
      sortOption = { deadline: 1 };
    }

    const [jobs, totalJobs] = await Promise.all([
      Job.find(query)
        .populate("companyId", "name logo location industry verificationStatus")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(query),
    ]);

    res.json({
      success: true,
      jobs,
      pagination: {
        totalJobs,
        currentPage: pageNum,
        totalPages: Math.ceil(totalJobs / limitNum) || 1,
        limit: limitNum,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/:id
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("companyId", "name logo description industry location website verificationStatus")
      .populate("recruiterId", "name email");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job posting not found.",
      });
    }

    res.json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/recruiter/my
const getRecruiterJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user._id })
      .populate("companyId", "name logo")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/jobs
const createJob = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user._id });
    if (!company) {
      return res.status(400).json({
        success: false,
        message: "Please create your company profile before posting a job.",
      });
    }

    if (company.verificationStatus !== "approved") {
      return res.status(403).json({
        success: false,
        message: `Your company profile is currently "${company.verificationStatus}". An admin must approve your company before you can post jobs.`,
      });
    }

    const {
      title,
      description,
      responsibilities,
      qualifications,
      jobType,
      location,
      experienceLevel,
      salaryMin,
      salaryMax,
      requiredSkills,
      deadline,
      vacancyCount,
    } = req.body;

    if (Number(salaryMax) < Number(salaryMin)) {
      return res.status(400).json({
        success: false,
        message: "Maximum salary cannot be less than minimum salary.",
      });
    }

    const skillsArray = Array.isArray(requiredSkills)
      ? requiredSkills.map((s) => String(s).trim()).filter(Boolean)
      : String(requiredSkills || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const job = await Job.create({
      title,
      description,
      responsibilities: responsibilities || "",
      qualifications: qualifications || "",
      jobType,
      location,
      experienceLevel,
      salaryMin: Number(salaryMin),
      salaryMax: Number(salaryMax),
      requiredSkills: skillsArray,
      deadline,
      vacancyCount: Number(vacancyCount),
      companyId: company._id,
      recruiterId: req.user._id,
      approvalStatus: "approved",
    });

    await logActivity({
      userId: req.user._id,
      action: "JOB_CREATED",
      entityType: "Job",
      entityId: job._id,
      details: `Posted job "${job.title}"`,
    });

    res.status(201).json({
      success: true,
      message: "Job posted successfully.",
      job,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/jobs/:id
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job posting not found.",
      });
    }

    if (job.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to edit this job.",
      });
    }

    const updatableFields = [
      "title",
      "description",
      "responsibilities",
      "qualifications",
      "jobType",
      "location",
      "experienceLevel",
      "salaryMin",
      "salaryMax",
      "deadline",
      "vacancyCount",
      "status",
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    if (req.body.requiredSkills !== undefined) {
      job.requiredSkills = Array.isArray(req.body.requiredSkills)
        ? req.body.requiredSkills.map((s) => String(s).trim()).filter(Boolean)
        : String(req.body.requiredSkills)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
    }

    if (Number(job.salaryMax) < Number(job.salaryMin)) {
      return res.status(400).json({
        success: false,
        message: "Maximum salary cannot be less than minimum salary.",
      });
    }

    await job.save();

    res.json({
      success: true,
      message: "Job updated successfully.",
      job,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/jobs/:id/status
const toggleJobStatus = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job posting not found.",
      });
    }

    if (job.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to change this job status.",
      });
    }

    const nextStatus = req.body.status || (job.status === "active" ? "closed" : "active");
    job.status = nextStatus;
    await job.save();

    res.json({
      success: true,
      message: `Job marked as ${nextStatus}.`,
      job,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/jobs/:id
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job posting not found.",
      });
    }

    if (
      job.recruiterId.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this job.",
      });
    }

    await Application.deleteMany({ jobId: job._id });
    await job.deleteOne();

    await logActivity({
      userId: req.user._id,
      action: "JOB_DELETED",
      entityType: "Job",
      entityId: job._id,
      details: `Deleted job "${job.title}"`,
    });

    res.json({
      success: true,
      message: "Job deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobById,
  getRecruiterJobs,
  createJob,
  updateJob,
  toggleJobStatus,
  deleteJob,
};
