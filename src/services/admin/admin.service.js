const { prisma } = require("../../config/prisma");
const { parsePagination } = require("../../utils/pagination");
const { serializeValue } = require("../../utils/serialize");

async function getAdminOverview() {
  const [usersCount, productsCount, ordersCount, paidRevenue, pendingOrders] =
    await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        where: { status: "PAID" },
        _sum: { totalAmount: true },
      }),
      prisma.order.count({ where: { status: "PENDING" } }),
    ]);

  return {
    usersCount,
    productsCount,
    ordersCount,
    pendingOrders,
    paidRevenue: Number(paidRevenue._sum.totalAmount || 0),
  };
}

async function listAdminUsers(query) {
  const { page, limit, skip } = parsePagination(query);

  const where = {
    ...(query.role ? { role: query.role } : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    data: serializeValue(users),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function listAdminOrders(query) {
  const { page, limit, skip } = parsePagination(query);

  const where = {
    ...(query.status ? { status: query.status } : {}),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        payment: true,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    data: serializeValue(orders),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function listAdminPayments(query) {
  const { page, limit, skip } = parsePagination(query);

  const where = {
    ...(query.status ? { status: query.status } : {}),
  };

  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      include: {
        order: {
          select: {
            id: true,
            userId: true,
            status: true,
            totalAmount: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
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

module.exports = {
  getAdminOverview,
  listAdminUsers,
  listAdminOrders,
  listAdminPayments,
};
