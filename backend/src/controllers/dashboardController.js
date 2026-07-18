const Report = require("../models/Report");

// Get Dashboard Stats
const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const startOfTomorrow = new Date(startOfToday);
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const [stats] = await Report.aggregate([
      {
        $match: {
          user: req.user._id,
        },
      },
      {
        $group: {
          _id: null,
          totalReports: { $sum: 1 },
          pendingReports: {
            $sum: {
              $cond: [{ $eq: ["$status", "Pending"] }, 1, 0],
            },
          },
          resolvedReports: {
            $sum: {
              $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0],
            },
          },
          underReviewReports: {
            $sum: {
              $cond: [{ $eq: ["$status", "Under Review"] }, 1, 0],
            },
          },
          totalAmountLost: { $sum: "$amountLost" },
          reportsToday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", startOfToday] },
                    { $lt: ["$createdAt", startOfTomorrow] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          reportsThisMonth: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", startOfMonth] },
                    { $lt: ["$createdAt", startOfNextMonth] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalReports: 1,
          pendingReports: 1,
          resolvedReports: 1,
          underReviewReports: 1,
          totalAmountLost: 1,
          reportsToday: 1,
          reportsThisMonth: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      stats: stats || {
        totalReports: 0,
        pendingReports: 0,
        resolvedReports: 0,
        underReviewReports: 0,
        totalAmountLost: 0,
        reportsToday: 0,
        reportsThisMonth: 0,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard stats",
    });
  }
};

module.exports = {
  getDashboardStats,
};
