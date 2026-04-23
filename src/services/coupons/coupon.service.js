const { prisma } = require("../../config/prisma");
const { ApiError } = require("../../utils/api-error");
const { parsePagination } = require("../../utils/pagination");
const { serializeValue } = require("../../utils/serialize");

function normalizeCode(code) {
  return code.trim().toUpperCase();
}

function calculateDiscount(coupon, amount) {
  const orderAmount = Number(amount);

  if (coupon.type === "PERCENT") {
    const percentDiscount = (orderAmount * Number(coupon.value)) / 100;
    if (coupon.maxDiscount) {
      return Math.min(percentDiscount, Number(coupon.maxDiscount));
    }
    return percentDiscount;
  }

  return Math.min(Number(coupon.value), orderAmount);
}

function assertCouponUsable(coupon, amount) {
  const now = new Date();

  if (!coupon.isActive) {
    throw new ApiError(400, "Coupon is inactive");
  }

  if (coupon.startsAt && new Date(coupon.startsAt) > now) {
    throw new ApiError(400, "Coupon is not active yet");
  }

  if (coupon.endsAt && new Date(coupon.endsAt) < now) {
    throw new ApiError(400, "Coupon has expired");
  }

  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, "Coupon usage limit reached");
  }

  if (coupon.minOrderAmount && Number(amount) < Number(coupon.minOrderAmount)) {
    throw new ApiError(
      400,
      `Minimum order amount is ${Number(coupon.minOrderAmount)}`,
    );
  }
}

async function createCoupon(input) {
  const coupon = await prisma.coupon.create({
    data: {
      code: normalizeCode(input.code),
      type: input.type,
      value: input.value,
      minOrderAmount: input.minOrderAmount,
      maxDiscount: input.maxDiscount,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      usageLimit: input.usageLimit,
      isActive: input.isActive ?? true,
    },
  });

  return serializeValue(coupon);
}

async function updateCoupon(id, input) {
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Coupon not found");
  }

  const coupon = await prisma.coupon.update({
    where: { id },
    data: {
      ...(input.code ? { code: normalizeCode(input.code) } : {}),
      ...(input.type !== undefined ? { type: input.type } : {}),
      ...(input.value !== undefined ? { value: input.value } : {}),
      ...(input.minOrderAmount !== undefined
        ? { minOrderAmount: input.minOrderAmount }
        : {}),
      ...(input.maxDiscount !== undefined
        ? { maxDiscount: input.maxDiscount }
        : {}),
      ...(input.startsAt !== undefined ? { startsAt: input.startsAt } : {}),
      ...(input.endsAt !== undefined ? { endsAt: input.endsAt } : {}),
      ...(input.usageLimit !== undefined
        ? { usageLimit: input.usageLimit }
        : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });

  return serializeValue(coupon);
}

async function deleteCoupon(id) {
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Coupon not found");
  }

  await prisma.coupon.delete({ where: { id } });
}

async function listCoupons(query) {
  const { page, limit, skip } = parsePagination(query);

  const where = {
    ...(query.active !== undefined
      ? { isActive: query.active === "true" }
      : {}),
  };

  const [coupons, total] = await Promise.all([
    prisma.coupon.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.coupon.count({ where }),
  ]);

  return {
    data: serializeValue(coupons),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function validateCoupon(code, amount) {
  const coupon = await prisma.coupon.findUnique({
    where: { code: normalizeCode(code) },
  });

  if (!coupon) {
    throw new ApiError(404, "Coupon not found");
  }

  assertCouponUsable(coupon, amount);
  const discount = calculateDiscount(coupon, amount);

  return {
    coupon: serializeValue(coupon),
    amount: Number(amount),
    discount,
    finalAmount: Math.max(0, Number(amount) - discount),
  };
}

module.exports = {
  createCoupon,
  updateCoupon,
  deleteCoupon,
  listCoupons,
  validateCoupon,
};
