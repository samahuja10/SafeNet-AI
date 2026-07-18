const { chatWithAssistant } = require("../services/geminiService");

const chat = async (req, res) => {
  try {
    const { message } = req.body;

    if (message === undefined) {
      return res.status(400).json({
        success: false,
        message: "Message missing",
      });
    }

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Empty message",
      });
    }

    const reply = await chatWithAssistant(message.trim());

    return res.status(200).json({
      success: true,
      reply,
    });

  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

module.exports = {
  chat,
};
