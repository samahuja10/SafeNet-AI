require('dotenv').config();

const cloudinary = require('cloudinary').v2;

// Uses environment variables (already available in your .env as per your instructions)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  // If env vars are missing, Cloudinary calls will fail gracefully in upload handler.
});

module.exports = cloudinary;


