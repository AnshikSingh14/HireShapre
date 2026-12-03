const express = require("express");
const {
  scheduleInterview,
  getMyInterviews,
  updateInterview,
  cancelInterview,
} = require("../controllers/interviewController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { validateObjectId, requireFields } = require("../middleware/validateMiddleware");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("recruiter"),
  requireFields([
    "applicationId",
    "interviewerName",
    "date",
    "time",
    "interviewType",
    "meetingLink",
  ]),
  scheduleInterview
);
router.get("/my", authorizeRoles("candidate", "recruiter"), getMyInterviews);
router.patch(
  "/:id",
  authorizeRoles("recruiter"),
  validateObjectId("id"),
  updateInterview
);
router.patch(
  "/:id/cancel",
  authorizeRoles("recruiter"),
  validateObjectId("id"),
  cancelInterview
);

module.exports = router;
