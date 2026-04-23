const { z } = require("zod");

const shippingAddressSchema = z
  .object({
    line1: z.string().min(2).max(120),
    line2: z.string().max(120).optional(),
    city: z.string().min(2).max(60),
    state: z.string().min(2).max(60),
    postalCode: z.string().min(3).max(20),
    country: z.string().min(2).max(60),
  })
  .strict();

const createOrderSchema = z.object({
  body: z.object({
    shippingAddress: shippingAddressSchema.optional(),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

const listOrdersSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
  body: z.object({}).optional(),
  params: z.object({}).optional(),
});

const orderIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional(),
});

const updateOrderStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    status: z.enum(["PENDING", "PAID", "SHIPPED", "DELIVERED"]),
  }),
  query: z.object({}).optional(),
});

module.exports = {
  createOrderSchema,
  listOrdersSchema,
  orderIdParamSchema,
  updateOrderStatusSchema,
};
