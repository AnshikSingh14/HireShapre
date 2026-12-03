const express = require("express");
const {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  uploadProfilePicture,
  getCandidateDashboard,
  getSavedJobs,
  toggleSaveJob,
} = require("../controllers/candidateController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const {
  uploadResume,
  uploadImage,
  setUploadFolder,
} = require("../middleware/uploadMiddleware");
const { validateObjectId } = require("../middleware/validateMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("candidate"));

router.get("/dashboard", getCandidateDashboard);
router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);
router.post("/resume", uploadResume.single("resume"), uploadMyResume);
router.post(
  "/picture",
  setUploadFolder("avatars"),
  uploadImage.single("picture"),
  uploadProfilePicture
);
router.get("/saved-jobs", getSavedJobs);
router.post("/saved-jobs/:jobId", validateObjectId("jobId"), toggleSaveJob);

module.exports = router;
