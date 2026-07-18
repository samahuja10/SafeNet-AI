const { analyzeScamText, analyzeScamImageScreenshot } = require("../services/geminiService");

// Analyze Scam Text
const analyzeScam = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required",
      });
    }

    const analysis = await analyzeScamText(text.trim());

    return res.status(200).json({
      success: true,
      analysis,
    });

  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

// Analyze Scam Screenshot (Vision)
const analyzeScamScreenshotImage = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: "Image is required",
      });
    }

    const analysis = await analyzeScamImageScreenshot(
      req.file.buffer,
      req.file.mimetype,
      req.file.originalname
    );

    // Prevent accidental reuse of memory buffers
    req.file.buffer = null;

    // Must return ONLY JSON in the requested shape
    return res.status(200).json(analysis);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

module.exports = {
  analyzeScam,
  analyzeScamScreenshotImage,
};

