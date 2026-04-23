const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validation.middleware");
const {
  adminUsersListSchema,
  adminOrdersListSchema,
  adminPaymentsListSchema,
  adminOverviewSchema,
} = require("../validators/admin/admin.validation");
const {
  getOverview,
  getUsers,
  getOrders,
  getPayments,
} = require("../controllers/admin/admin.controller");

const router = express.Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/", validate(adminOverviewSchema), getOverview);
router.get("/overview", validate(adminOverviewSchema), getOverview);
router.get("/users", validate(adminUsersListSchema), getUsers);
router.get("/orders", validate(adminOrdersListSchema), getOrders);
router.get("/payments", validate(adminPaymentsListSchema), getPayments);

module.exports = router;
