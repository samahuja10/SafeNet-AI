const express = require("express");

const router = express.Router();

const {
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/profileController");

const { protect } = require("../middlewares/authMiddleware");

const { uploadProfileImage, removeProfileImage } = require("../controllers/profileImageController");
const { uploadEvidence } = require("../middlewares/uploadEvidence");

// Protected Routes
router.get("/", protect, getProfile);

router.put("/", protect, updateProfile);

router.put("/change-password", protect, changePassword);

// Profile image upload/remove
router.post("/upload-image", protect, uploadEvidence, uploadProfileImage);
router.delete("/remove-image", protect, removeProfileImage);

module.exports = router;

