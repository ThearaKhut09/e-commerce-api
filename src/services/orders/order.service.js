const { prisma } = require("../../config/prisma");
const { ApiError } = require("../../utils/api-error");
const { parsePagination } = require("../../utils/pagination");
const { serializeValue } = require("../../utils/serialize");

async function createOrderFromCart(userId, input) {
  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: true,
    },
  });

  if (cartItems.length === 0) {
    throw new ApiError(400, "Cart is empty");
  }

  for (const item of cartItems) {
    if (!item.product.isActive) {
      throw new ApiError(400, `Product \"${item.product.name}\" is inactive`);
    }
    if (item.quantity > item.product.stock) {
      throw new ApiError(400, `Not enough stock for \"${item.product.name}\"`);
    }
  }

  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        userId,
        totalAmount: 0,
        status: "PENDING",
        shippingAddress: input.shippingAddress || null,
      },
    });

    let totalAmount = 0;

    for (const item of cartItems) {
      const unitPrice = Number(item.product.price.toNumber());
      const lineTotal = unitPrice * item.quantity;
      totalAmount += lineTotal;

      const updated = await tx.product.updateMany({
        where: {
          id: item.productId,
          stock: { gte: item.quantity },
        },
        data: {
          stock: {
            decrement: item.quantity,
          },
        },
      });

      if (updated.count === 0) {
        throw new ApiError(
          409,
          `Stock changed for \"${item.product.name}\". Please retry.`,
        );
      }

      await tx.orderItem.create({
        data: {
          orderId: createdOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice,
          lineTotal,
        },
      });
    }

    await tx.order.update({
      where: { id: createdOrder.id },
      data: {
        totalAmount,
      },
    });

    await tx.cartItem.deleteMany({ where: { userId } });

    return tx.order.findUnique({
      where: { id: createdOrder.id },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                imageUrl: true,
              },
            },
          },
        },
      },
    });
  });

  return serializeValue(order);
}

async function getOrdersForUser(userId, query) {
  const { page, limit, skip } = parsePagination(query);

  const where = { userId };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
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

async function getOrderById(orderId, currentUser) {
  const where =
    currentUser.role === "ADMIN"
      ? { id: orderId }
      : {
          id: orderId,
          userId: currentUser.id,
        };

  const order = await prisma.order.findFirst({
    where,
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              imageUrl: true,
            },
          },
        },
      },
      user: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  return serializeValue(order);
}

async function updateOrderStatusById(orderId, status) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: {
      status,
    },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
    },
  });

  return serializeValue(updatedOrder);
}

module.exports = {
  createOrderFromCart,
  getOrdersForUser,
  getOrderById,
  updateOrderStatusById,
};
