const cloudinary = require('cloudinary').v2;
const asyncHandler = require('../utils/asyncHandler');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Image file is required');
  }

  const uploadResult = await cloudinary.uploader.upload(req.file.path, {
    folder: 'vinyl-vault',
  });

  return res.status(200).json({
    imageUrl: uploadResult.secure_url,
    publicId: uploadResult.public_id,
  });
});

module.exports = { uploadImage };
