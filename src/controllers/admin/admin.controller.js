const { asyncHandler } = require("../../utils/async-handler");
const {
  getAdminOverview,
  listAdminUsers,
  listAdminOrders,
  listAdminPayments,
} = require("../../services/admin/admin.service");

const getOverview = asyncHandler(async (_req, res) => {
  const overview = await getAdminOverview();
  res.json({
    success: true,
    data: overview,
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const users = await listAdminUsers(req.validated.query);
  res.json({
    success: true,
    ...users,
  });
});

const getOrders = asyncHandler(async (req, res) => {
  const orders = await listAdminOrders(req.validated.query);
  res.json({
    success: true,
    ...orders,
  });
});

const getPayments = asyncHandler(async (req, res) => {
  const payments = await listAdminPayments(req.validated.query);
  res.json({
    success: true,
    ...payments,
  });
});

module.exports = {
  getOverview,
  getUsers,
  getOrders,
  getPayments,
};
