const { z } = require("zod");

const updateProfileSchema = z.object({
  body: z
    .object({
      name: z.string().min(2).max(100).optional(),
      email: z.string().email().optional(),
    })
    .refine((data) => data.name !== undefined || data.email !== undefined, {
      message: "At least one field must be provided",
    }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

module.exports = { updateProfileSchema };
