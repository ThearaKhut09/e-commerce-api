const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validation.middleware");
const {
  createCouponSchema,
  updateCouponSchema,
  couponIdParamSchema,
  listCouponsSchema,
  validateCouponSchema,
} = require("../validators/coupons/coupon.validation");
const {
  createCouponController,
  updateCouponController,
  deleteCouponController,
  listCouponsController,
  validateCouponController,
} = require("../controllers/coupons/coupon.controller");

const router = express.Router();

router.get(
  "/validate/:code",
  validate(validateCouponSchema),
  validateCouponController,
);

router.get(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate(listCouponsSchema),
  listCouponsController,
);
router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate(createCouponSchema),
  createCouponController,
);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate(updateCouponSchema),
  updateCouponController,
);
router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate(couponIdParamSchema),
  deleteCouponController,
);

module.exports = router;
