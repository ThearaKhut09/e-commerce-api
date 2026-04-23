const express = require("express");
const { validate } = require("../middleware/validation.middleware");
const {
  registerSchema,
  loginSchema,
  googleLoginSchema,
  refreshTokenSchema,
  logoutSchema,
} = require("../validators/auth/auth.validation");
const {
  register,
  login,
  googleLogin,
  refreshToken,
  logout,
} = require("../controllers/auth/auth.controller");

const router = express.Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/google", validate(googleLoginSchema), googleLogin);
router.post("/refresh", validate(refreshTokenSchema), refreshToken);
router.post("/logout", validate(logoutSchema), logout);

module.exports = router;
