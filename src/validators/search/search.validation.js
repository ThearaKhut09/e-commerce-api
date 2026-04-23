const { z } = require("zod");

const searchSchema = z.object({
  query: z.object({
    q: z.string().trim().min(2).max(120),
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
  body: z.object({}).optional(),
  params: z.object({}).optional(),
});

module.exports = {
  searchSchema,
};
