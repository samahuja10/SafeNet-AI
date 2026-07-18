const express = require("express");

const { protect } = require("../middlewares/authMiddleware");
const { getMapReports } = require("../controllers/mapController");

const router = express.Router();

// Logged-in users only
router.get("/reports", protect, getMapReports);

module.exports = router;

