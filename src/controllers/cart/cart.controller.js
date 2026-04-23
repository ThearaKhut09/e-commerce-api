const { asyncHandler } = require("../../utils/async-handler");
const {
  getCart: getCartService,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCartItems,
} = require("../../services/cart/cart.service");

const getCart = asyncHandler(async (req, res) => {
  const cart = await getCartService(req.user.id);
  res.json({
    success: true,
    data: cart,
  });
});

const addItem = asyncHandler(async (req, res) => {
  const cart = await addCartItem(req.user.id, req.validated.body);
  res.status(201).json({
    success: true,
    message: "Item added to cart",
    data: cart,
  });
});

const updateItemQuantity = asyncHandler(async (req, res) => {
  const cart = await updateCartItem(
    req.user.id,
    req.validated.params.productId,
    req.validated.body.quantity,
  );
  res.json({
    success: true,
    message: "Cart item updated",
    data: cart,
  });
});

const removeItem = asyncHandler(async (req, res) => {
  const cart = await removeCartItem(
    req.user.id,
    req.validated.params.productId,
  );
  res.json({
    success: true,
    message: "Item removed from cart",
    data: cart,
  });
});

const clearCart = asyncHandler(async (req, res) => {
  await clearCartItems(req.user.id);
  res.json({
    success: true,
    message: "Cart cleared",
  });
});

module.exports = {
  getCart,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart,
};
