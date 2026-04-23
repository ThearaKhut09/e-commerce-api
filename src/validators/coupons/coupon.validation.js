const { z } = require("zod");

const createCouponSchema = z.object({
  body: z.object({
    code: z.string().min(3).max(30),
    type: z.enum(["PERCENT", "FIXED"]),
    value: z.number().positive(),
    minOrderAmount: z.number().nonnegative().optional(),
    maxDiscount: z.number().positive().optional(),
    startsAt: z.string().datetime().optional(),
    endsAt: z.string().datetime().optional(),
    usageLimit: z.number().int().positive().optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

const updateCouponSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z
    .object({
      code: z.string().min(3).max(30).optional(),
      type: z.enum(["PERCENT", "FIXED"]).optional(),
      value: z.number().positive().optional(),
      minOrderAmount: z.number().nonnegative().optional(),
      maxDiscount: z.number().positive().optional(),
      startsAt: z.string().datetime().nullable().optional(),
      endsAt: z.string().datetime().nullable().optional(),
      usageLimit: z.number().int().positive().nullable().optional(),
      isActive: z.boolean().optional(),
    })
    .refine((value) => Object.keys(value).length > 0, {
      message: "At least one field must be provided",
    }),
  query: z.object({}).optional(),
});

const couponIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional(),
});

const listCouponsSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    active: z.enum(["true", "false"]).optional(),
  }),
  body: z.object({}).optional(),
  params: z.object({}).optional(),
});

const validateCouponSchema = z.object({
  params: z.object({
    code: z.string().min(3).max(30),
  }),
  query: z.object({
    amount: z.coerce.number().positive(),
  }),
  body: z.object({}).optional(),
});

module.exports = {
  createCouponSchema,
  updateCouponSchema,
  couponIdParamSchema,
  listCouponsSchema,
  validateCouponSchema,
};
