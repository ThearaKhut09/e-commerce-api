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

async function listProductReviews(productId, query) {
  await ensureProductExists(productId);
  const { page, limit, skip } = parsePagination(query);

  const where = { productId };

  const [reviews, total, avg] = await Promise.all([
    prisma.review.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.review.count({ where }),
    prisma.review.aggregate({
      where,
      _avg: { rating: true },
    }),
  ]);

  return {
    data: serializeValue(reviews),
    meta: {
      averageRating: avg._avg.rating || 0,
    },
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function upsertMyProductReview(userId, productId, input) {
  await ensureProductExists(productId);

  const review = await prisma.review.upsert({
    where: {
      userId_productId: {
        userId,
        productId,
      },
    },
    update: {
      rating: input.rating,
      comment: input.comment,
    },
    create: {
      userId,
      productId,
      rating: input.rating,
      comment: input.comment,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
        },
      },
    },
  });

  return serializeValue(review);
}

async function updateReviewById(reviewId, currentUser, input) {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) {
    throw new ApiError(404, "Review not found");
  }

  if (currentUser.role !== "ADMIN" && review.userId !== currentUser.id) {
    throw new ApiError(403, "Forbidden");
  }

  const updatedReview = await prisma.review.update({
    where: { id: reviewId },
    data: {
      rating: input.rating,
      comment: input.comment,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
        },
      },
    },
  });

  return serializeValue(updatedReview);
}

async function deleteReviewById(reviewId, currentUser) {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) {
    throw new ApiError(404, "Review not found");
  }

  if (currentUser.role !== "ADMIN" && review.userId !== currentUser.id) {
    throw new ApiError(403, "Forbidden");
  }

  await prisma.review.delete({ where: { id: reviewId } });
}

module.exports = {
  listProductReviews,
  upsertMyProductReview,
  updateReviewById,
  deleteReviewById,
};
