const express = require("express");

const router = express.Router();

const {
  createReport,
  getMyReports,
  updateReport,
  deleteReport,
} = require("../controllers/reportController");

const { downloadPdfForReport } = require("../controllers/pdfReportController");


const { protect } = require("../middlewares/authMiddleware");
const { uploadEvidence } = require("../middlewares/uploadEvidence");

// Protected Routes
// Upload evidence if present (multipart/form-data with field name: image)
router.post("/", protect, uploadEvidence, createReport);

router.get("/my-reports", protect, getMyReports);

router.put("/:id", protect, updateReport);

router.delete("/:id", protect, deleteReport);

// Protected: Download PDF for a single report
router.get("/:id/pdf", protect, downloadPdfForReport);

module.exports = router;

