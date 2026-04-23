const { z } = require("zod");

const addCartItemSchema = z.object({
  body: z.object({
    productId: z.string().min(1),
    quantity: z.number().int().positive().default(1),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

const updateCartItemSchema = z.object({
  params: z.object({
    productId: z.string().min(1),
  }),
  body: z.object({
    quantity: z.number().int().positive(),
  }),
  query: z.object({}).optional(),
});

const removeCartItemSchema = z.object({
  params: z.object({
    productId: z.string().min(1),
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional(),
});

module.exports = {
  addCartItemSchema,
  updateCartItemSchema,
  removeCartItemSchema,
};
