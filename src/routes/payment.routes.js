const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validation.middleware");
const {
  orderIdParamSchema,
  payOrderSchema,
  listPaymentsSchema,
} = require("../validators/payments/payment.validation");
const {
  payMyOrder,
  listMyPayments,
  getMyPaymentByOrder,
} = require("../controllers/payments/payment.controller");

const router = express.Router();

router.use(requireAuth);

router.get("/", validate(listPaymentsSchema), listMyPayments);
router.get(
  "/order/:orderId",
  validate(orderIdParamSchema),
  getMyPaymentByOrder,
);
router.post("/order/:orderId/pay", validate(payOrderSchema), payMyOrder);

module.exports = router;
