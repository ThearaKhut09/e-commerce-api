const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validation.middleware");
const {
  listProductReviewsSchema,
  upsertReviewSchema,
  updateReviewSchema,
  reviewIdParamSchema,
} = require("../validators/reviews/review.validation");
const {
  getProductReviews,
  upsertReview,
  updateReview,
  deleteReview,
} = require("../controllers/reviews/review.controller");

const router = express.Router();

router.get(
  "/products/:productId",
  validate(listProductReviewsSchema),
  getProductReviews,
);
router.post(
  "/products/:productId",
  requireAuth,
  validate(upsertReviewSchema),
  upsertReview,
);
router.patch("/:id", requireAuth, validate(updateReviewSchema), updateReview);
router.delete("/:id", requireAuth, validate(reviewIdParamSchema), deleteReview);

module.exports = router;
