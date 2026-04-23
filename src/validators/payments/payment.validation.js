const { z } = require("zod");

const orderIdParamSchema = z.object({
  params: z.object({
    orderId: z.string().min(1),
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional(),
});

const payOrderSchema = z.object({
  params: z.object({
    orderId: z.string().min(1),
  }),
  body: z.object({
    method: z.enum(["CASH_ON_DELIVERY", "CARD", "BANK_TRANSFER"]),
    providerReference: z.string().max(120).optional(),
  }),
  query: z.object({}).optional(),
});

const listPaymentsSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
  params: z.object({}).optional(),
  body: z.object({}).optional(),
});

module.exports = {
  orderIdParamSchema,
  payOrderSchema,
  listPaymentsSchema,
};
