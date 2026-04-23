const { z } = require("zod");

const listWishlistSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
  body: z.object({}).optional(),
  params: z.object({}).optional(),
});

const addWishlistSchema = z.object({
  body: z.object({
    productId: z.string().min(1),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

const wishlistProductParamSchema = z.object({
  params: z.object({
    productId: z.string().min(1),
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional(),
});

module.exports = {
  listWishlistSchema,
  addWishlistSchema,
  wishlistProductParamSchema,
};
