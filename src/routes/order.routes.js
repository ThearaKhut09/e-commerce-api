const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validation.middleware");
const {
  createOrderSchema,
  listOrdersSchema,
  orderIdParamSchema,
  updateOrderStatusSchema,
} = require("../validators/orders/order.validation");
const {
  createOrder,
  getMyOrders,
  getOrderDetails,
  updateOrderStatus,
} = require("../controllers/orders/order.controller");

const router = express.Router();

router.use(requireAuth);

router.post("/", validate(createOrderSchema), createOrder);
router.get("/", validate(listOrdersSchema), getMyOrders);
router.get("/:id", validate(orderIdParamSchema), getOrderDetails);
router.patch(
  "/:id/status",
  requireRole("ADMIN"),
  validate(updateOrderStatusSchema),
  updateOrderStatus,
);

module.exports = router;
