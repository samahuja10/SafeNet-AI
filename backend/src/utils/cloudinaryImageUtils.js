const https = require("https");

// Fetch image bytes from a public Cloudinary URL.
// This is used only for embedding into the generated PDF.
const fetchUrlAsBuffer = (url) => {
  return new Promise((resolve, reject) => {
    if (!url) return resolve(null);

    const req = https.get(url, (resp) => {
      if (resp.statusCode && resp.statusCode >= 400) {
        // Consume response to free memory
        resp.resume();
        return resolve(null);
      }

      const chunks = [];
      resp.on("data", (chunk) => chunks.push(chunk));
      resp.on("end", () => resolve(Buffer.concat(chunks)));
    });

    req.on("error", reject);
  });
};

const getSecureImageBufferFromCloudinaryUrl = async (cloudinaryUrl) => {
  // Many Cloudinary URLs already support https; ensure it.
  const url = (cloudinaryUrl || "").toString().replace(/^http:\/\//i, "https://");
  return fetchUrlAsBuffer(url);
};

module.exports = {
  getSecureImageBufferFromCloudinaryUrl,
};

