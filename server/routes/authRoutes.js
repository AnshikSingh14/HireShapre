const express = require("express");
const {
  registerUser,
  loginUser,
  getCurrentUser,
  updateAccountProfile,
  deactivateAccount,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getCurrentUser);
router.put("/profile", protect, updateAccountProfile);
router.patch("/deactivate", protect, deactivateAccount);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

module.exports = router;
