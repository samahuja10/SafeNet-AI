const User = require("../models/User");

const formatProfile = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  profileImage: user.profileImage,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// Get Profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: formatProfile(user),
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Profile
const updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (
      (name !== undefined && !name.trim()) ||
      (email !== undefined && !email.trim()) ||
      (phone !== undefined && !phone.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid input",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (name !== undefined) {
      user.name = name;
    }

    if (email !== undefined) {
      user.email = email;
    }

    // NOTE: User model currently doesn't have phone/memberSince fields in schema,
    // but assigning them won't error in JS; Mongo will ignore unknown fields unless schema has them.
    // If phone is not persisted, frontend will still keep existing value in local state.
    if (phone !== undefined) {
      user.phone = phone;
    }

    const updatedUser = await user.save();

    // Attach phone back (if schema supports it it will persist)
    const profile = formatProfile(updatedUser);
    profile.phone = updatedUser.phone || undefined;

    return res.status(200).json({
      success: true,
      user: profile,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid input",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Change Password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Invalid input",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Wrong current password",
      });
    }

    user.password = newPassword;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password Updated Successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
