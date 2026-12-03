const express = require("express");
const { getRecruiterStats } = require("../controllers/recruiterController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/stats", protect, authorizeRoles("recruiter"), getRecruiterStats);

module.exports = router;
