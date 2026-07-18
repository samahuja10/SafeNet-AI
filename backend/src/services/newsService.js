const NEWS_TIMEOUT_MS = 15000;
const NEWS_API_URL = "https://newsapi.org/v2/everything";
const DEFAULT_RSS_FEED_URL = "https://feeds.feedburner.com/TheHackersNews";

const createServiceError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const fetchWithTimeout = async (url, options = {}) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), NEWS_TIMEOUT_MS);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw createServiceError("News API unavailable", 504);
    }

    throw createServiceError("Network failure while fetching news", 503);
  } finally {
    clearTimeout(timeout);
  }
};

const stripHtml = (value = "") => {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const decodeXml = (value = "") => {
  return value
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
};

const getXmlTagValue = (item, tagName) => {
  const match = item.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i"));
  return match ? decodeXml(match[1]) : "";
};

const getXmlAttribute = (item, tagName, attributeName) => {
  const match = item.match(new RegExp(`<${tagName}[^>]*${attributeName}=["']([^"']+)["'][^>]*>`, "i"));
  return match ? decodeXml(match[1]) : "";
};

const getImageFromRssItem = (item, description) => {
  const mediaImage =
    getXmlAttribute(item, "media:content", "url") ||
    getXmlAttribute(item, "media:thumbnail", "url") ||
    getXmlAttribute(item, "enclosure", "url");

  if (mediaImage) {
    return mediaImage;
  }

  const imageMatch = description.match(/<img[^>]+src=["']([^"']+)["']/i);
  return imageMatch ? decodeXml(imageMatch[1]) : "";
};

const normalizeNewsApiArticles = (articles = []) => {
  return articles.slice(0, 10).map((article) => ({
    title: article.title || "",
    description: article.description || "",
    source: article.source?.name || "",
    publishedAt: article.publishedAt || "",
    url: article.url || "",
    image: article.urlToImage || "",
  }));
};

const normalizeRssArticles = (xml) => {
  const items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];

  return items.slice(0, 10).map((item) => {
    const rawDescription = getXmlTagValue(item, "description");

    return {
      title: stripHtml(getXmlTagValue(item, "title")),
      description: stripHtml(rawDescription),
      source: "The Hacker News",
      publishedAt: getXmlTagValue(item, "pubDate"),
      url: getXmlTagValue(item, "link"),
      image: getImageFromRssItem(item, rawDescription),
    };
  });
};

const fetchNewsFromNewsApi = async () => {
  const params = new URLSearchParams({
    q: "cybersecurity OR phishing OR ransomware OR scam OR cyber fraud OR banking fraud",
    language: "en",
    sortBy: "publishedAt",
    pageSize: "10",
    apiKey: process.env.NEWS_API_KEY,
  });

  const response = await fetchWithTimeout(`${NEWS_API_URL}?${params.toString()}`);
  const data = await response.json();

  if (!response.ok || data.status === "error") {
    if (response.status === 401 || data.code === "apiKeyInvalid") {
      throw createServiceError("Invalid News API key", 401);
    }

    throw createServiceError(data.message || "News API unavailable", 503);
  }

  return normalizeNewsApiArticles(data.articles);
};

const fetchNewsFromRss = async () => {
  const rssUrl = process.env.NEWS_RSS_URL || DEFAULT_RSS_FEED_URL;
  const response = await fetchWithTimeout(rssUrl);

  if (!response.ok) {
    throw createServiceError("News API unavailable", 503);
  }

  const xml = await response.text();
  return normalizeRssArticles(xml);
};

const getCyberFraudNews = async () => {
  const articles = process.env.NEWS_API_KEY
    ? await fetchNewsFromNewsApi()
    : await fetchNewsFromRss();

  return articles.slice(0, 10);
};

module.exports = {
  getCyberFraudNews,
};
