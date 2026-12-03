const express = require("express");
const {
  applyForJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  updateRecruiterNotes,
  getApplicationById,
} = require("../controllers/applicationController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { uploadResume } = require("../middleware/uploadMiddleware");
const { validateObjectId } = require("../middleware/validateMiddleware");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("candidate"),
  uploadResume.single("resume"),
  applyForJob
);
router.get("/my", authorizeRoles("candidate"), getMyApplications);
router.get(
  "/job/:jobId",
  authorizeRoles("recruiter"),
  validateObjectId("jobId"),
  getJobApplications
);
router.get("/:id", validateObjectId("id"), getApplicationById);
router.patch(
  "/:id/status",
  authorizeRoles("recruiter"),
  validateObjectId("id"),
  updateApplicationStatus
);
router.patch(
  "/:id/notes",
  authorizeRoles("recruiter"),
  validateObjectId("id"),
  updateRecruiterNotes
);

module.exports = router;
