const Report = require("../models/Report");
const mongoose = require("mongoose");
const cloudinary = require("../config/cloudinary");

const uploadToCloudinary = async (file) => {
  // file is a multer memory buffer file: { buffer, mimetype, originalname }
  if (!file?.buffer) return null;

  // Only keep safe evidence (already filtered in middleware), but double-check extension
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(file.buffer);
  });
};

// Create Report
const createReport = async (req, res) => {
  try {
    let screenshotUrl = '';
    let screenshotPublicId = '';

    if (req.file) {
      console.log("========== DEBUG: req.file ==========");
      console.log(req.file);

      try {
        const result = await uploadToCloudinary(req.file);
        console.log("========== DEBUG: cloudinary upload result ==========");
        console.log(result);

        screenshotUrl = result?.secure_url || '';
        screenshotPublicId = result?.public_id || '';
      } catch (uploadError) {
        console.error("========== CLOUDINARY ERROR ==========");
        console.error(uploadError);
        // Handle upload failures gracefully: do not prevent report creation
        screenshotUrl = '';
        screenshotPublicId = '';
      }

      console.log("========== DEBUG: screenshotUrl before Report.create ==========");
      console.log(screenshotUrl);
      console.log("========== DEBUG: screenshotPublicId before Report.create ==========");
      console.log(screenshotPublicId);
    }

    console.log("========== DEBUG: Upload values used in Report.create ==========");
    console.log({ screenshotUrl, screenshotPublicId });

    const report = await Report.create({
      user: req.user._id,
      title: req.body.title,
      description: req.body.description,
      scamType: req.body.scamType,
      amountLost: req.body.amountLost,
      phoneNumber: req.body.phoneNumber,
      location: req.body.location,
      screenshot: screenshotUrl,
      screenshotPublicId,
    });


    return res.status(201).json({
      success: true,
      message: "Fraud Report Submitted Successfully",
      report,
      screenshotUrl: report?.screenshot || '',
    });


  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get My Reports
const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reports.length,
      reports,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Report
const updateReport = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Report ID",
      });
    }

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    if (report.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. You can only update your own reports.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "scamType",
      "amountLost",
      "phoneNumber",
      "location",
      "screenshot",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        report[field] = req.body[field];
      }
    });

    const updatedReport = await report.save();

    return res.status(200).json({
      success: true,
      message: "Report Updated Successfully",
      report: updatedReport,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Report
const deleteReport = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Report ID",
      });
    }

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    if (report.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. You can only delete your own reports.",
      });
    }

    await report.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Report Deleted Successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createReport,
  getMyReports,
  updateReport,
  deleteReport,
};
