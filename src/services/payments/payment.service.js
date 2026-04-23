const { prisma } = require("../../config/prisma");
const { ApiError } = require("../../utils/api-error");
const { parsePagination } = require("../../utils/pagination");
const { serializeValue } = require("../../utils/serialize");

async function payOrder(userId, orderId, input) {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      userId,
    },
    select: {
      id: true,
      status: true,
      totalAmount: true,
    },
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (order.status === "PAID") {
    const existingPayment = await prisma.payment.findUnique({
      where: { orderId },
    });

    return serializeValue(existingPayment);
  }

  const payment = await prisma.$transaction(async (tx) => {
    const savedPayment = await tx.payment.upsert({
      where: { orderId },
      update: {
        providerReference: input.providerReference,
        method: input.method,
        status: "PAID",
        amount: order.totalAmount,
        paidAt: new Date(),
      },
      create: {
        orderId,
        providerReference: input.providerReference,
        method: input.method,
        status: "PAID",
        amount: order.totalAmount,
        paidAt: new Date(),
      },
      include: {
        order: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
          },
        },
      },
    });

    await tx.order.update({
      where: { id: orderId },
      data: {
        status: "PAID",
      },
    });

    return savedPayment;
  });

  return serializeValue(payment);
}

async function getMyPayments(userId, query) {
  const { page, limit, skip } = parsePagination(query);

  const where = {
    order: {
      userId,
    },
  };

  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      include: {
        order: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.payment.count({ where }),
  ]);

  return {
    data: serializeValue(payments),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function getMyOrderPayment(userId, orderId) {
  const payment = await prisma.payment.findFirst({
    where: {
      orderId,
      order: {
        userId,
      },
    },
    include: {
      order: {
        select: {
          id: true,
          status: true,
          totalAmount: true,
        },
      },
    },
  });

  if (!payment) {
    throw new ApiError(404, "Payment not found");
  }

  return serializeValue(payment);
}

module.exports = {
  payOrder,
  getMyPayments,
  getMyOrderPayment,
};
