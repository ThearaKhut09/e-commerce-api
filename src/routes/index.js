const express = require("express");
const authRoutes = require("./auth.routes");
const userRoutes = require("./user.routes");
const productRoutes = require("./product.routes");
const categoryRoutes = require("./category.routes");
const searchRoutes = require("./search.routes");
const cartRoutes = require("./cart.routes");
const orderRoutes = require("./order.routes");
const paymentRoutes = require("./payment.routes");
const reviewRoutes = require("./review.routes");
const couponRoutes = require("./coupon.routes");
const wishlistRoutes = require("./wishlist.routes");
const adminRoutes = require("./admin.routes");

const router = express.Router();

router.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "E-commerce API v1",
    endpoints: [
      "/api/v1/auth",
      "/api/v1/users",
      "/api/v1/products",
      "/api/v1/categories",
      "/api/v1/search",
      "/api/v1/cart",
      "/api/v1/orders",
      "/api/v1/payments",
      "/api/v1/reviews",
      "/api/v1/coupons",
      "/api/v1/wishlist",
      "/api/v1/admin",
    ],
  });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/search", searchRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/payments", paymentRoutes);
router.use("/reviews", reviewRoutes);
router.use("/coupons", couponRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/admin", adminRoutes);

module.exports = router;
