const express = require("express");
const {
  submitFeedback,
  getFeedbackByInterview,
  getFeedbackByApplication,
} = require("../controllers/feedbackController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { validateObjectId, requireFields } = require("../middleware/validateMiddleware");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorizeRoles("recruiter"),
  requireFields(["interviewId", "recommendation", "comments"]),
  submitFeedback
);
router.get(
  "/interview/:interviewId",
  validateObjectId("interviewId"),
  getFeedbackByInterview
);
router.get(
  "/application/:applicationId",
  validateObjectId("applicationId"),
  getFeedbackByApplication
);

module.exports = router;
