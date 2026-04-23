const { asyncHandler } = require("../../utils/async-handler");
const {
  createCoupon,
  updateCoupon,
  deleteCoupon,
  listCoupons,
  validateCoupon,
} = require("../../services/coupons/coupon.service");

const createCouponController = asyncHandler(async (req, res) => {
  const coupon = await createCoupon(req.validated.body);
  res.status(201).json({
    success: true,
    message: "Coupon created successfully",
    data: coupon,
  });
});

const updateCouponController = asyncHandler(async (req, res) => {
  const coupon = await updateCoupon(
    req.validated.params.id,
    req.validated.body,
  );
  res.json({
    success: true,
    message: "Coupon updated successfully",
    data: coupon,
  });
});

const deleteCouponController = asyncHandler(async (req, res) => {
  await deleteCoupon(req.validated.params.id);
  res.json({
    success: true,
    message: "Coupon deleted successfully",
  });
});

const listCouponsController = asyncHandler(async (req, res) => {
  const result = await listCoupons(req.validated.query);
  res.json({
    success: true,
    ...result,
  });
});

const validateCouponController = asyncHandler(async (req, res) => {
  const result = await validateCoupon(
    req.validated.params.code,
    req.validated.query.amount,
  );

  res.json({
    success: true,
    data: result,
  });
});

module.exports = {
  createCouponController,
  updateCouponController,
  deleteCouponController,
  listCouponsController,
  validateCouponController,
};
