const { Storage } = require("@google-cloud/storage");
const path = require("path");
const { BadRequestError } = require("../middleware/errors");

// Initialize Google Cloud Storage
// const storage = new Storage({
//   keyFilename: process.env.GOOGLE_STORAGE_SECRET_PATH || './storageCredentials.json',
//   projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
// });
const storage = new Storage({
  credentials: process.env.GOOGLE_STORAGE_SECRET_PATH
    ? JSON.parse(process.env.GOOGLE_STORAGE_SECRET_PATH)
    : undefined,
  keyFilename: process.env.GOOGLE_STORAGE_SECRET_PATH
    ? undefined
    : "./storageCredentials.json",
  projectId: process.env.GOOGLE_STORAGE_SECRET_PATH,
});

const bucketName = process.env.GOOGLE_CLOUD_BUCKET_NAME || "holycrapr-img";
const bucket = storage.bucket(bucketName);

// Generate a unique filename for uploaded images
const generateUniqueFilename = (originalname) => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  const extension = path.extname(originalname);
  return `${timestamp}-${random}${extension}`;
};

// Upload a file to Google Cloud Storage
const uploadFile = async (file) => {
  try {
    if (!file) {
      throw new BadRequestError("No file uploaded");
    }

    // Create a unique filename
    const filename = generateUniqueFilename(file.originalname);

    // Simple upload without ACL operations
    await bucket.file(filename).save(file.buffer, {
      metadata: {
        contentType: file.mimetype,
      },
      // Remove the public: true setting since it uses legacy ACLs
      validation: false,
    });

    // Form the public URL directly - this will work if the bucket has public access
    const publicUrl = `https://storage.googleapis.com/${bucketName}/${filename}`;
    return publicUrl;
  } catch (error) {
    console.error("Upload error:", error);
    throw new BadRequestError("Error uploading file");
  }
};

module.exports = {
  uploadFile,
};
