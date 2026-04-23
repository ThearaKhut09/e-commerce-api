const { z } = require("zod");

const adminUsersListSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    role: z.enum(["USER", "ADMIN"]).optional(),
  }),
  params: z.object({}).optional(),
  body: z.object({}).optional(),
});

const adminOrdersListSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    status: z.enum(["PENDING", "PAID", "SHIPPED", "DELIVERED"]).optional(),
  }),
  params: z.object({}).optional(),
  body: z.object({}).optional(),
});

const adminPaymentsListSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    status: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED"]).optional(),
  }),
  params: z.object({}).optional(),
  body: z.object({}).optional(),
});

const adminOverviewSchema = z.object({
  query: z.object({}).optional(),
  params: z.object({}).optional(),
  body: z.object({}).optional(),
});

module.exports = {
  adminUsersListSchema,
  adminOrdersListSchema,
  adminPaymentsListSchema,
  adminOverviewSchema,
};
