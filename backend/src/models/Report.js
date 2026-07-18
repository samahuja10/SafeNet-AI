const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    scamType: {
      type: String,
      enum: [
        "UPI Fraud",
        "Bank Fraud",
        "Fake Job",
        "OTP Scam",
        "Investment Scam",
        "Fake Website",
        "Other",
      ],
      default: "Other",
    },

    amountLost: {
      type: Number,
      default: 0,
    },

    phoneNumber: {
      type: String,
      default: "",
    },

    location: {
      type: String,
      default: "",
    },

    screenshot: {
      type: String,
      default: "",
    },

    screenshotPublicId: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["Pending", "Under Review", "Resolved", "Rejected"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Report", reportSchema);
