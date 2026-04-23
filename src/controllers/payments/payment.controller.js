const { asyncHandler } = require("../../utils/async-handler");
const {
  payOrder,
  getMyPayments,
  getMyOrderPayment,
} = require("../../services/payments/payment.service");

const payMyOrder = asyncHandler(async (req, res) => {
  const payment = await payOrder(
    req.user.id,
    req.validated.params.orderId,
    req.validated.body,
  );

  res.status(201).json({
    success: true,
    message: "Payment processed",
    data: payment,
  });
});

const listMyPayments = asyncHandler(async (req, res) => {
  const payments = await getMyPayments(req.user.id, req.validated.query);
  res.json({
    success: true,
    ...payments,
  });
});

const getMyPaymentByOrder = asyncHandler(async (req, res) => {
  const payment = await getMyOrderPayment(
    req.user.id,
    req.validated.params.orderId,
  );
  res.json({
    success: true,
    data: payment,
  });
});

module.exports = {
  payMyOrder,
  listMyPayments,
  getMyPaymentByOrder,
};
