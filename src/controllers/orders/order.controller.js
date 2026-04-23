const { asyncHandler } = require("../../utils/async-handler");
const {
  createOrderFromCart,
  getOrdersForUser,
  getOrderById,
  updateOrderStatusById,
} = require("../../services/orders/order.service");

const createOrder = asyncHandler(async (req, res) => {
  const order = await createOrderFromCart(req.user.id, req.validated.body);
  res.status(201).json({
    success: true,
    message: "Order created successfully",
    data: order,
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await getOrdersForUser(req.user.id, req.validated.query);
  res.json({
    success: true,
    ...orders,
  });
});

const getOrderDetails = asyncHandler(async (req, res) => {
  const order = await getOrderById(req.validated.params.id, req.user);
  res.json({
    success: true,
    data: order,
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await updateOrderStatusById(
    req.validated.params.id,
    req.validated.body.status,
  );
  res.json({
    success: true,
    message: "Order status updated",
    data: order,
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderDetails,
  updateOrderStatus,
};
