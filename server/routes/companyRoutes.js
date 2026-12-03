const express = require("express");
const {
  createOrUpdateCompany,
  getMyCompany,
  uploadCompanyLogo,
  getCompanyById,
  getApprovedCompanies,
} = require("../controllers/companyController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { uploadImage, setUploadFolder } = require("../middleware/uploadMiddleware");
const { validateObjectId } = require("../middleware/validateMiddleware");

const router = express.Router();

router.get("/", getApprovedCompanies);
router.get("/my", protect, authorizeRoles("recruiter"), getMyCompany);
router.post("/", protect, authorizeRoles("recruiter"), createOrUpdateCompany);
router.post(
  "/logo",
  protect,
  authorizeRoles("recruiter"),
  setUploadFolder("logos"),
  uploadImage.single("logo"),
  uploadCompanyLogo
);
router.get("/:id", validateObjectId("id"), getCompanyById);

module.exports = router;
