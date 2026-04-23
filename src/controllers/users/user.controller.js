const { env } = require("../../config/env");
const { ApiError } = require("../../utils/api-error");
const { asyncHandler } = require("../../utils/async-handler");
const {
  getProfile,
  updateProfile: updateUserProfile,
  updateUserAvatar,
} = require("../../services/users/user.service");

const getCurrentProfile = asyncHandler(async (req, res) => {
  const profile = await getProfile(req.user.id);
  res.json({
    success: true,
    data: profile,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const profile = await updateUserProfile(req.user.id, req.validated.body);
  res.json({
    success: true,
    message: "Profile updated successfully",
    data: profile,
  });
});

const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Avatar file is required");
  }

  const avatarUrl = `/${env.UPLOAD_DIR}/${req.file.filename}`;
  const profile = await updateUserAvatar(req.user.id, avatarUrl);

  res.json({
    success: true,
    message: "Avatar uploaded successfully",
    data: profile,
  });
});

module.exports = {
  getCurrentProfile,
  updateProfile,
  updateAvatar,
};
