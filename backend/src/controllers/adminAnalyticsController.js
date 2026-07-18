const User = require("../models/User");
const Report = require("../models/Report");
const Alert = require("../models/Alert");

// GET /api/admin/analytics
// Returns aggregated analytics for admins.
const getAdminAnalytics = async (req, res) => {
  try {
    const now = new Date();
    const year = now.getFullYear();
    const monthIndex = now.getMonth(); // 0-11

    const startOfCurrentMonth = new Date(year, monthIndex, 1, 0, 0, 0, 0);
    const startOfNextMonth = new Date(year, monthIndex + 1, 1, 0, 0, 0, 0);

    // Total users
    const totalUsers = await User.countDocuments({});

    // Reports - totals + recent + monthly breakdown
    const [
      totalReports,
      verifiedAlertsCount,
      pendingAlertsCount,
      totalAlerts,
      totalAmountLostAgg,
      reportsThisMonthAgg,
      fraudTypesAgg,
      reportsByMonthAgg,
      recentReports,
      recentAlerts,
    ] = await Promise.all([
      // total reports
      Report.countDocuments({}),

      // Alerts: verified/pending totals
      Alert.countDocuments({ isVerified: true }),
      Alert.countDocuments({ isVerified: false }),
      Alert.countDocuments({}),

      // Total amount lost
      Report.aggregate([
        {
          $group: {
            _id: null,
            totalAmountLost: { $sum: "$amountLost" },
          },
        },
      ]),

      // Reports submitted this month
      Report.aggregate([
        {
          $match: {
            createdAt: { $gte: startOfCurrentMonth, $lt: startOfNextMonth },
          },
        },
        {
          $group: {
            _id: null,
            reportsThisMonth: { $sum: 1 },
          },
        },
      ]),

      // Fraud types pie data (by report scamType)
      Report.aggregate([
        {
          $group: {
            _id: "$scamType",
            count: { $sum: 1 },
          },
        },
      ]),

      // Reports per month for the last 6 months (including current)
      (() => {
        const start = new Date(year, monthIndex - 5, 1, 0, 0, 0, 0);
        return Report.aggregate([
          {
            $match: {
              createdAt: { $gte: start, $lt: startOfNextMonth },
            },
          },
          {
            $group: {
              _id: {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
        ]);
      })(),

      // Latest 5 reports
      Report.find({}).sort({ createdAt: -1 }).limit(5).lean(),

      // Latest 5 alerts
      Alert.find({}).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const totalAmountLost =
      (totalAmountLostAgg?.[0]?.totalAmountLost ?? 0) || 0;

    const reportsThisMonth =
      (reportsThisMonthAgg?.[0]?.reportsThisMonth ?? 0) || 0;

    // Recent reports need minimal fields for UI; keep whatever exists.
    const reportsThisMonthSafe = Number(reportsThisMonth) || 0;

    // Map monthly breakdown into last-6-month series
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    // Build complete last-6-month labels and fill zeros.
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(year, monthIndex - i, 1);
      months.push({
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        name: monthNames[d.getMonth()],
      });
    }

    const monthCountsByKey = new Map();
    for (const row of reportsByMonthAgg || []) {
      const key = `${row?._id?.year}-${row?._id?.month}`;
      monthCountsByKey.set(key, row?.count ?? 0);
    }

    const reportsByMonth = months.map((m) => {
      const key = `${m.year}-${m.month}`;
      return { name: m.name, reports: monthCountsByKey.get(key) ?? 0 };
    });

    // Fraud type pie: aggregate result to { name, value }
    const fraudTypes = (fraudTypesAgg || []).map((r) => ({
      name: r?._id || "Other",
      value: r?.count ?? 0,
    }));

    return res.status(200).json({
      success: true,
      totalUsers,
      totalReports,
      totalAlerts,
      verifiedAlerts: verifiedAlertsCount,
      pendingAlerts: pendingAlertsCount,
      totalAmountLost,
      reportsThisMonth: reportsThisMonthSafe,
      recentReports,
      recentAlerts,
      // Extra shapes to power charts in frontend (non-breaking; still within analytics response)
      reportsByMonth,
      fraudTypes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch admin analytics",
    });
  }
};

module.exports = {
  getAdminAnalytics,
};

