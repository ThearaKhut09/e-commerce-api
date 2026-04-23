const { prisma } = require("../../config/prisma");
const { ApiError } = require("../../utils/api-error");
const { parsePagination } = require("../../utils/pagination");
const { serializeValue } = require("../../utils/serialize");

async function ensureProductExists(productId) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, isActive: true },
  });

  if (!product || !product.isActive) {
    throw new ApiError(404, "Product not found");
  }
}

async function addToWishlist(userId, productId) {
  await ensureProductExists(productId);

  const item = await prisma.wishlistItem.upsert({
    where: {
      userId_productId: {
        userId,
        productId,
      },
    },
    update: {},
    create: {
      userId,
      productId,
    },
    include: {
      product: {
        include: {
          category: {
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

  return serializeValue(item);
}

async function removeFromWishlist(userId, productId) {
  const item = await prisma.wishlistItem.findUnique({
    where: {
      userId_productId: {
        userId,
        productId,
      },
    },
    select: { id: true },
  });

  if (!item) {
    throw new ApiError(404, "Wishlist item not found");
  }

  await prisma.wishlistItem.delete({
    where: {
      userId_productId: {
        userId,
        productId,
      },
    },
  });
}

async function listWishlist(userId, query) {
  const { page, limit, skip } = parsePagination(query);

  const where = { userId };

  const [items, total] = await Promise.all([
    prisma.wishlistItem.findMany({
      where,
      include: {
        product: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.wishlistItem.count({ where }),
  ]);

  return {
    data: serializeValue(items),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function clearWishlist(userId) {
  await prisma.wishlistItem.deleteMany({ where: { userId } });
}

module.exports = {
  addToWishlist,
  removeFromWishlist,
  listWishlist,
  clearWishlist,
};
