const express = require("express");

const router = express.Router();

const { analyzeScam } = require("../controllers/aiController");
const { protect } = require("../middlewares/authMiddleware");

// Protected Routes
router.post("/analyze", protect, analyzeScam);

module.exports = router;

