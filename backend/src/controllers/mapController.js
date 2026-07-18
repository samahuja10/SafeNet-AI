const Report = require("../models/Report");

const getMapReports = async (req, res) => {
  try {
    // Map needs only reports that have a non-empty location
    const reports = await Report.find({
      location: { $exists: true, $ne: "" },
    })
      .select("title scamType location status createdAt")
      .sort({ createdAt: -1 });

    const response = reports.map((r) => ({
      id: r._id,
      title: r.title,
      scamType: r.scamType,
      location: r.location,
      status: r.status,
      createdAt: r.createdAt,
    }));

    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getMapReports,
};

