const Company = require("../models/Company");
const Job = require("../models/Job");
const logActivity = require("../utils/logActivity");

// POST /api/companies
const createOrUpdateCompany = async (req, res, next) => {
  try {
    const { name, description, industry, location, website } = req.body;

    if (!name || !description || !industry || !location) {
      return res.status(400).json({
        success: false,
        message: "Name, description, industry, and location are required.",
      });
    }

    let company = await Company.findOne({ recruiterId: req.user._id });

    if (company) {
      company.name = name.trim();
      company.description = description.trim();
      company.industry = industry.trim();
      company.location = location.trim();
      company.website = website ? website.trim() : "";
      if (company.verificationStatus === "rejected") {
        company.verificationStatus = "pending";
      }
      await company.save();

      return res.json({
        success: true,
        message: "Company profile updated successfully.",
        company,
      });
    }

    company = await Company.create({
      name: name.trim(),
      description: description.trim(),
      industry: industry.trim(),
      location: location.trim(),
      website: website ? website.trim() : "",
      recruiterId: req.user._id,
      verificationStatus: "pending",
    });

    await logActivity({
      userId: req.user._id,
      action: "COMPANY_CREATED",
      entityType: "Company",
      entityId: company._id,
      details: `Company "${company.name}" registered for verification`,
    });

    res.status(201).json({
      success: true,
      message: "Company profile created and submitted for admin approval.",
      company,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/companies/my
const getMyCompany = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user._id });
    res.json({
      success: true,
      company: company || null,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/companies/logo
const uploadCompanyLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image file for the company logo.",
      });
    }

    const company = await Company.findOne({ recruiterId: req.user._id });
    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Please create your company profile before uploading a logo.",
      });
    }

    company.logo = `/uploads/logos/${req.file.filename}`;
    await company.save();

    res.json({
      success: true,
      message: "Company logo uploaded successfully.",
      logo: company.logo,
      company,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/companies/:id
const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id).populate(
      "recruiterId",
      "name email"
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found.",
      });
    }

    const activeJobs = await Job.find({
      companyId: company._id,
      status: "active",
      approvalStatus: "approved",
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      company,
      jobs: activeJobs,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/companies (public list of approved companies for filter dropdowns)
const getApprovedCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find({ verificationStatus: "approved" })
      .select("name logo industry location")
      .sort({ name: 1 });

    res.json({
      success: true,
      companies,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrUpdateCompany,
  getMyCompany,
  uploadCompanyLogo,
  getCompanyById,
  getApprovedCompanies,
};
