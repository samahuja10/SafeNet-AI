const express = require("express");

const router = express.Router();

const { getDashboardStats } = require("../controllers/dashboardController");
const { protect } = require("../middlewares/authMiddleware");

// Protected Routes
router.get("/stats", protect, getDashboardStats);

module.exports = router;
