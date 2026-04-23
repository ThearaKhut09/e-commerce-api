const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validation.middleware");
const { uploadAvatar } = require("../middleware/upload.middleware");
const { updateProfileSchema } = require("../validators/users/user.validation");
const {
  getCurrentProfile,
  updateProfile,
  updateAvatar,
} = require("../controllers/users/user.controller");

const router = express.Router();

router.use(requireAuth);

router.get("/me", getCurrentProfile);
router.patch("/me", validate(updateProfileSchema), updateProfile);
router.patch("/me/avatar", uploadAvatar.single("avatar"), updateAvatar);

module.exports = router;
