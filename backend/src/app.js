const reportRoutes = require("./routes/reportRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const adminRoutes = require("./routes/adminRoutes");
const profileRoutes = require("./routes/profileRoutes");
const aiRoutes = require("./routes/aiRoutes");
const chatRoutes = require("./routes/chatRoutes");
const newsRoutes = require("./routes/newsRoutes");
const emergencyRoutes = require("./routes/emergencyRoutes");
const mapRoutes = require("./routes/mapRoutes");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

// 👇 Add this
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(cookieParser());

// 👇 Add this here (AFTER the middlewares)
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/ai", aiRoutes);

const scamScreenshotAnalyzerRoutes = require("./routes/scamScreenshotAnalyzerRoutes");
app.use("/api", scamScreenshotAnalyzerRoutes);

// Protected chat routes
app.use("/api/chat", chatRoutes);

app.use("/api/news", newsRoutes);
app.use("/api/emergency", emergencyRoutes);
app.use("/api/map", mapRoutes);
const alertRoutes = require("./routes/alertRoutes");
app.use("/api/alerts", alertRoutes);


// Test Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    project: "SafeNet AI Backend",
    version: "1.0.0",
    message: "Backend is running successfully 🚀",
  });
});

module.exports = app;

