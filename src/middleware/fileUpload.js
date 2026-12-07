const multer = require('multer');
const { BadRequestError } = require('./errors');

// Set up multer to store files in memory
const storage = multer.memoryStorage();

// File filter to ensure only images are uploaded
const fileFilter = (req, file, cb) => {
  // Accept image files only
  if (!file.mimetype.startsWith('image/')) {
    return cb(new BadRequestError('Only image files are allowed'), false);
  }
  cb(null, true);
};

// Initialize multer with our configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Limit file size to 5MB
  },
});

// Export a middleware function that can handle multiple images
const uploadImages = upload.array('images', 5); // Allow up to 5 images

// Middleware to handle multer errors
const handleMulterErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new BadRequestError('File too large (max 5MB)'));
    }
    return next(new BadRequestError(err.message));
  } else if (err) {
    return next(err);
  }
  next();
};

module.exports = {
  uploadImages,
  handleMulterErrors,
};