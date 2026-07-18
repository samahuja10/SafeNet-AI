const cloudinary = require("../config/cloudinary");
const User = require("../models/User");

// Upload a new profile image to Cloudinary and store its URL in user.profileImage
const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Image is required",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Multer memoryStorage provides a Buffer
    const result = await new Promise((resolve, reject) => {
      const streamUpload = cloudinary.uploader.upload_stream(
        {
          folder: "safenet/profile-images",
          resource_type: "image",
          overwrite: true,
        },
        (error, cloudinaryResult) => {
          if (error) return reject(error);
          resolve(cloudinaryResult);
        }
      );

      streamUpload.end(req.file.buffer);
    });

    user.profileImage = result.secure_url || "";

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        profileImage: updatedUser.profileImage,
        isVerified: updatedUser.isVerified,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Remove the profile image
const removeProfileImage = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.profileImage = "";

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        profileImage: updatedUser.profileImage,
        isVerified: updatedUser.isVerified,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  uploadProfileImage,
  removeProfileImage,
};

