const { prisma } = require("../../config/prisma");
const { parsePagination } = require("../../utils/pagination");
const { serializeValue } = require("../../utils/serialize");

async function globalSearch(query) {
  const q = query.q.trim();
  const { page, limit, skip } = parsePagination(query);

  const productWhere = {
    isActive: true,
    OR: [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ],
  };

  const categoryWhere = {
    OR: [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
    ],
  };

  const [products, productsTotal, categories] = await Promise.all([
    prisma.product.findMany({
      where: productWhere,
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
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.product.count({ where: productWhere }),
    prisma.category.findMany({
      where: categoryWhere,
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
      },
      take: 10,
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  return {
    data: {
      products: serializeValue(products),
      categories: serializeValue(categories),
    },
    pagination: {
      page,
      limit,
      total: productsTotal,
      totalPages: Math.ceil(productsTotal / limit),
    },
  };
}

module.exports = {
  globalSearch,
};
