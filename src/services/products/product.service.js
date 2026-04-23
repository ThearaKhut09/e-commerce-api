const { prisma } = require("../../config/prisma");
const { ApiError } = require("../../utils/api-error");
const { parsePagination } = require("../../utils/pagination");
const { toSlug } = require("../../utils/slug");
const { serializeValue } = require("../../utils/serialize");

async function ensureCategoryExists(categoryId) {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });
  if (!category) {
    throw new ApiError(404, "Category not found");
  }
  return category;
}

async function getUniqueProductSlug(name, excludeProductId = null) {
  const baseSlug = toSlug(name);
  let currentSlug = baseSlug;
  let suffix = 1;

  while (true) {
    const existing = await prisma.product.findFirst({
      where: {
        slug: currentSlug,
        ...(excludeProductId ? { id: { not: excludeProductId } } : {}),
      },
      select: { id: true },
    });

    if (!existing) {
      return currentSlug;
    }

    currentSlug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

async function createProduct(input) {
  await ensureCategoryExists(input.categoryId);
  const slug = await getUniqueProductSlug(input.name);

  const product = await prisma.product.create({
    data: {
      name: input.name,
      slug,
      description: input.description,
      price: input.price,
      stock: input.stock,
      imageUrl: input.imageUrl,
      categoryId: input.categoryId,
    },
    include: {
      category: true,
    },
  });

  return serializeValue(product);
}

async function updateProduct(id, input) {
  const existingProduct = await prisma.product.findUnique({ where: { id } });
  if (!existingProduct) {
    throw new ApiError(404, "Product not found");
  }

  const updates = { ...input };

  if (updates.categoryId !== undefined) {
    await ensureCategoryExists(updates.categoryId);
  }

  if (updates.name !== undefined) {
    updates.slug = await getUniqueProductSlug(updates.name, id);
  }

  const product = await prisma.product.update({
    where: { id },
    data: updates,
    include: {
      category: true,
    },
  });

  return serializeValue(product);
}

async function deleteProduct(id) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  await prisma.product.delete({ where: { id } });
  return { deleted: true };
}

async function listProducts(query) {
  const { page, limit, skip } = parsePagination(query);

  let categoryId;
  if (query.category) {
    const category = await prisma.category.findFirst({
      where: {
        OR: [{ id: query.category }, { slug: query.category }],
      },
      select: { id: true },
    });
    categoryId = category ? category.id : "__none__";
  }

  const where = {
    isActive: true,
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search } },
            { description: { contains: query.search } },
          ],
        }
      : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(query.minPrice || query.maxPrice
      ? {
          price: {
            ...(query.minPrice ? { gte: Number(query.minPrice) } : {}),
            ...(query.maxPrice ? { lte: Number(query.maxPrice) } : {}),
          },
        }
      : {}),
  };

  const sortBy = query.sortBy || "createdAt";
  const sortOrder = query.sortOrder || "desc";

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
      skip,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    data: serializeValue(products),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function getProduct(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  });

  if (!product || !product.isActive) {
    throw new ApiError(404, "Product not found");
  }

  return serializeValue(product);
}

module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
  listProducts,
  getProduct,
};
