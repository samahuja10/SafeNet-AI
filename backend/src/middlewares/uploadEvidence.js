const multer = require('multer');

// Multer memory storage: buffers only (no local file write)
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
  if (!allowed.has(file.mimetype)) {
    return cb(new Error('Invalid file type. Only jpg, jpeg, png, webp are allowed.'));
  }
  return cb(null, true);
};

const limits = {
  fileSize: 10 * 1024 * 1024, // 10MB
};

const upload = multer({
  storage,
  limits,
  fileFilter,
});

// Expect single field named `image`
const uploadEvidence = upload.single('image');

module.exports = { uploadEvidence };

