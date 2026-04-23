const { z } = require("zod");

const listProductReviewsSchema = z.object({
  params: z.object({
    productId: z.string().min(1),
  }),
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
  body: z.object({}).optional(),
});

const upsertReviewSchema = z.object({
  params: z.object({
    productId: z.string().min(1),
  }),
  body: z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().max(1000).optional(),
  }),
  query: z.object({}).optional(),
});

const updateReviewSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z
    .object({
      rating: z.number().int().min(1).max(5).optional(),
      comment: z.string().max(1000).optional(),
    })
    .refine((value) => Object.keys(value).length > 0, {
      message: "At least one field must be provided",
    }),
  query: z.object({}).optional(),
});

const reviewIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional(),
});

module.exports = {
  listProductReviewsSchema,
  upsertReviewSchema,
  updateReviewSchema,
  reviewIdParamSchema,
};
