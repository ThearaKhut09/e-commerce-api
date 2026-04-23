const { z } = require("zod");

const productIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional(),
});

const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    description: z.string().max(2000).optional(),
    price: z.number().positive(),
    stock: z.number().int().min(0),
    imageUrl: z.string().url().optional(),
    categoryId: z.string().min(1),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

const updateProductSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z
    .object({
      name: z.string().min(2).max(120).optional(),
      description: z.string().max(2000).optional(),
      price: z.number().positive().optional(),
      stock: z.number().int().min(0).optional(),
      imageUrl: z.string().url().optional(),
      categoryId: z.string().min(1).optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided",
    }),
  query: z.object({}).optional(),
});

const listProductsSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    search: z.string().optional(),
    category: z.string().optional(),
    minPrice: z.string().optional(),
    maxPrice: z.string().optional(),
    sortBy: z.enum(["createdAt", "name", "price"]).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
  }),
  body: z.object({}).optional(),
  params: z.object({}).optional(),
});

module.exports = {
  productIdParamSchema,
  createProductSchema,
  updateProductSchema,
  listProductsSchema,
};
