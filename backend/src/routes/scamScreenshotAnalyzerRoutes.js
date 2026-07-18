const express = require("express");

const router = express.Router();

const { protect } = require("../middlewares/authMiddleware");
const { uploadEvidence } = require("../middlewares/uploadEvidence");
const { analyzeScamScreenshotImage } = require("../controllers/aiController");

// NOTE: This router is mounted at /api (in app.js) so paths here are /scam-analyzer/image


router.post(
  "/scam-analyzer/image",

  protect,
  uploadEvidence,
  analyzeScamScreenshotImage
);

module.exports = router;

