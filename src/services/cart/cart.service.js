const { prisma } = require("../../config/prisma");
const { ApiError } = require("../../utils/api-error");
const { serializeValue } = require("../../utils/serialize");

async function getOrThrowActiveProduct(productId) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) {
    throw new ApiError(404, "Product not found or inactive");
  }
  return product;
}

function buildCartSummary(items) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price.toNumber()) * item.quantity,
    0,
  );

  return {
    itemCount,
    subtotal,
  };
}

async function getCart(userId) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          price: true,
          stock: true,
          imageUrl: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return {
    items: serializeValue(items),
    summary: buildCartSummary(items),
  };
}

async function addCartItem(userId, input) {
  const product = await getOrThrowActiveProduct(input.productId);

  const existingItem = await prisma.cartItem.findUnique({
    where: {
      userId_productId: {
        userId,
        productId: input.productId,
      },
    },
  });

  const desiredQuantity =
    (existingItem ? existingItem.quantity : 0) + input.quantity;
  if (desiredQuantity > product.stock) {
    throw new ApiError(400, "Requested quantity exceeds available stock");
  }

  if (existingItem) {
    await prisma.cartItem.update({
      where: {
        userId_productId: {
          userId,
          productId: input.productId,
        },
      },
      data: {
        quantity: desiredQuantity,
      },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        userId,
        productId: input.productId,
        quantity: input.quantity,
      },
    });
  }

  return getCart(userId);
}

async function updateCartItem(userId, productId, quantity) {
  const product = await getOrThrowActiveProduct(productId);
  if (quantity > product.stock) {
    throw new ApiError(400, "Requested quantity exceeds available stock");
  }

  const item = await prisma.cartItem.findUnique({
    where: {
      userId_productId: {
        userId,
        productId,
      },
    },
  });

  if (!item) {
    throw new ApiError(404, "Cart item not found");
  }

  await prisma.cartItem.update({
    where: {
      userId_productId: {
        userId,
        productId,
      },
    },
    data: {
      quantity,
    },
  });

  return getCart(userId);
}

async function removeCartItem(userId, productId) {
  await prisma.cartItem.deleteMany({
    where: {
      userId,
      productId,
    },
  });

  return getCart(userId);
}

async function clearCartItems(userId) {
  await prisma.cartItem.deleteMany({ where: { userId } });
  return { cleared: true };
}

module.exports = {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCartItems,
};
