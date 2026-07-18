const express = require("express");

const router = express.Router();

const {
  getAllReports,
  getReportById,
  updateReportStatus,
} = require("../controllers/adminReportController");

const { getAdminAnalytics } = require("../controllers/adminAnalyticsController");

const { protect } = require("../middlewares/authMiddleware");
const { adminOnly } = require("../middlewares/adminMiddleware");

// Admin Protected Routes
router.get("/reports", protect, adminOnly, getAllReports);

router.get("/reports/:id", protect, adminOnly, getReportById);

router.patch("/reports/:id/status", protect, adminOnly, updateReportStatus);

// Admin Analytics
router.get("/analytics", protect, adminOnly, getAdminAnalytics);

module.exports = router;

