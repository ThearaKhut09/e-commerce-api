const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validation.middleware");
const {
  addCartItemSchema,
  updateCartItemSchema,
  removeCartItemSchema,
} = require("../validators/cart/cart.validation");
const {
  getCart,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart,
} = require("../controllers/cart/cart.controller");

const router = express.Router();

router.use(requireAuth);

router.get("/", getCart);
router.post("/items", validate(addCartItemSchema), addItem);
router.patch(
  "/items/:productId",
  validate(updateCartItemSchema),
  updateItemQuantity,
);
router.delete("/items/:productId", validate(removeCartItemSchema), removeItem);
router.delete("/clear", clearCart);

module.exports = router;
