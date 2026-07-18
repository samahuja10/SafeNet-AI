const { getCyberFraudNews } = require("../services/newsService");

const getNews = async (req, res) => {
  try {
    const articles = await getCyberFraudNews();

    return res.status(200).json({
      success: true,
      count: articles.length,
      articles,
    });

  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

module.exports = {
  getNews,
};
