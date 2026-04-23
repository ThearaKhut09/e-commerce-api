const { asyncHandler } = require("../../utils/async-handler");
const {
  listProductReviews,
  upsertMyProductReview,
  updateReviewById,
  deleteReviewById,
} = require("../../services/reviews/review.service");

const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await listProductReviews(
    req.validated.params.productId,
    req.validated.query,
  );

  res.json({
    success: true,
    ...reviews,
  });
});

const upsertReview = asyncHandler(async (req, res) => {
  const review = await upsertMyProductReview(
    req.user.id,
    req.validated.params.productId,
    req.validated.body,
  );

  res.status(201).json({
    success: true,
    message: "Review saved successfully",
    data: review,
  });
});

const updateReview = asyncHandler(async (req, res) => {
  const review = await updateReviewById(
    req.validated.params.id,
    req.user,
    req.validated.body,
  );

  res.json({
    success: true,
    message: "Review updated successfully",
    data: review,
  });
});

const deleteReview = asyncHandler(async (req, res) => {
  await deleteReviewById(req.validated.params.id, req.user);

  res.json({
    success: true,
    message: "Review deleted successfully",
  });
});

module.exports = {
  getProductReviews,
  upsertReview,
  updateReview,
  deleteReview,
};
