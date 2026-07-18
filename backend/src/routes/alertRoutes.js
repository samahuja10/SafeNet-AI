const express = require("express");

const router = express.Router();

const { protect } = require("../middlewares/authMiddleware");
const { adminOnly } = require("../middlewares/adminMiddleware");
const { uploadEvidence } = require("../middlewares/uploadEvidence");

const {
  createAlert,
  getVerifiedAlerts,
  getAllAlerts,
  verifyAlert,
  deleteAlert,
} = require("../controllers/alertController");

// Admin Protected Routes
router.get("/admin", protect, adminOnly, getAllAlerts);

router.put("/:id/verify", protect, adminOnly, verifyAlert);

router.delete("/:id", protect, adminOnly, deleteAlert);

// Citizen/Authenticated Routes
router.post("/", protect, uploadEvidence, createAlert);

// Verified alerts only
router.get("/", protect, getVerifiedAlerts);

module.exports = router;

