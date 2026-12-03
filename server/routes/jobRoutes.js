const express = require("express");
const {
  getJobs,
  getJobById,
  getRecruiterJobs,
  createJob,
  updateJob,
  toggleJobStatus,
  deleteJob,
} = require("../controllers/jobController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { validateObjectId, requireFields } = require("../middleware/validateMiddleware");

const router = express.Router();

router.get("/", getJobs);
router.get("/recruiter/my", protect, authorizeRoles("recruiter"), getRecruiterJobs);
router.get("/:id", validateObjectId("id"), getJobById);

router.post(
  "/",
  protect,
  authorizeRoles("recruiter"),
  requireFields([
    "title",
    "description",
    "jobType",
    "location",
    "experienceLevel",
    "salaryMin",
    "salaryMax",
    "deadline",
    "vacancyCount",
  ]),
  createJob
);
router.put("/:id", protect, authorizeRoles("recruiter"), validateObjectId("id"), updateJob);
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("recruiter"),
  validateObjectId("id"),
  toggleJobStatus
);
router.delete(
  "/:id",
  protect,
  authorizeRoles("recruiter", "admin"),
  validateObjectId("id"),
  deleteJob
);

module.exports = router;
