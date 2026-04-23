const { asyncHandler } = require("../../utils/async-handler");
const {
  registerUser,
  loginUser,
  loginWithGoogle,
  rotateRefreshToken,
  logoutUser,
} = require("../../services/auth/auth.service");

const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.validated.body);
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: result,
  });
});

const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.validated.body);
  res.json({
    success: true,
    message: "Login successful",
    data: result,
  });
});

const googleLogin = asyncHandler(async (req, res) => {
  const result = await loginWithGoogle(req.validated.body.idToken);
  res.json({
    success: true,
    message: "Google login successful",
    data: result,
  });
});

const refreshToken = asyncHandler(async (req, res) => {
  const result = await rotateRefreshToken(req.validated.body.refreshToken);
  res.json({
    success: true,
    message: "Token refreshed successfully",
    data: result,
  });
});

const logout = asyncHandler(async (req, res) => {
  await logoutUser(req.validated.body.refreshToken);
  res.json({
    success: true,
    message: "Logout successful",
  });
});

module.exports = {
  register,
  login,
  googleLogin,
  refreshToken,
  logout,
};
