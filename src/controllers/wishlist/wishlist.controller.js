const { asyncHandler } = require("../../utils/async-handler");
const {
  addToWishlist,
  removeFromWishlist,
  listWishlist,
  clearWishlist,
} = require("../../services/wishlist/wishlist.service");

const getMyWishlist = asyncHandler(async (req, res) => {
  const result = await listWishlist(req.user.id, req.validated.query);
  res.json({
    success: true,
    ...result,
  });
});

const addWishlistItem = asyncHandler(async (req, res) => {
  const item = await addToWishlist(req.user.id, req.validated.body.productId);
  res.status(201).json({
    success: true,
    message: "Added to wishlist",
    data: item,
  });
});

const removeWishlistItem = asyncHandler(async (req, res) => {
  await removeFromWishlist(req.user.id, req.validated.params.productId);
  res.json({
    success: true,
    message: "Removed from wishlist",
  });
});

const clearMyWishlist = asyncHandler(async (req, res) => {
  await clearWishlist(req.user.id);
  res.json({
    success: true,
    message: "Wishlist cleared",
  });
});

module.exports = {
  getMyWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearMyWishlist,
};
