const mongoose = require("mongoose");
const Alert = require("../models/Alert");
const cloudinary = require("../config/cloudinary");

const uploadToCloudinary = async (file) => {
  // file is a multer memory buffer file: { buffer, mimetype, originalname }
  if (!file?.buffer) return null;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(file.buffer);
  });
};

// POST /api/alerts
const createAlert = async (req, res) => {
  try {
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Access Denied. User not found.",
      });
    }

    const { title, description, location, scamType, riskLevel } = req.body;

    if (!title || !description || !riskLevel) {
      return res.status(400).json({
        success: false,
        message: "title, description, riskLevel are required",
      });
    }

    let image = "";
    let imagePublicId = "";

    if (req.file) {
      try {
        const result = await uploadToCloudinary(req.file);
        image = result?.secure_url || "";
        imagePublicId = result?.public_id || "";
      } catch (uploadError) {
        // Fail gracefully: allow creating alert even if image upload fails
        image = "";
        imagePublicId = "";
      }
    }

    const alert = await Alert.create({
      title,
      description,
      location: location || "",
      scamType: scamType || "Other",
      riskLevel,
      image,
      imagePublicId,
      isVerified: false,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Alert Created Successfully",
      alert,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /api/alerts (verified only)
const getVerifiedAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ isVerified: true })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: alerts.length,
      alerts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /api/alerts/admin (all alerts)
const getAllAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({})
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: alerts.length,
      alerts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// PUT /api/alerts/:id/verify
const verifyAlert = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Alert ID",
      });
    }

    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    alert.isVerified = true;

    const updated = await alert.save();

    return res.status(200).json({
      success: true,
      message: "Alert Verified Successfully",
      alert: updated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE /api/alerts/:id
const deleteAlert = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Alert ID",
      });
    }

    const alert = await Alert.findById(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    // Optional: delete image from Cloudinary if we have public id.
    // Keep it best-effort; deletion should not fail the endpoint.
    if (alert.imagePublicId) {
      try {
        await cloudinary.uploader.destroy(alert.imagePublicId);
      } catch (e) {
        // ignore
      }
    }

    await alert.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Alert Deleted Successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createAlert,
  getVerifiedAlerts,
  getAllAlerts,
  verifyAlert,
  deleteAlert,
};

