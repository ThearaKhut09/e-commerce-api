const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validation.middleware");
const {
  listWishlistSchema,
  addWishlistSchema,
  wishlistProductParamSchema,
} = require("../validators/wishlist/wishlist.validation");
const {
  getMyWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearMyWishlist,
} = require("../controllers/wishlist/wishlist.controller");

const router = express.Router();

router.use(requireAuth);

router.get("/", validate(listWishlistSchema), getMyWishlist);
router.post("/", validate(addWishlistSchema), addWishlistItem);
router.delete(
  "/:productId",
  validate(wishlistProductParamSchema),
  removeWishlistItem,
);
router.delete("/", clearMyWishlist);

module.exports = router;
