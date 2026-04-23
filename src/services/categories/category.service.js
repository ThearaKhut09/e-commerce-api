const { Prisma } = require("@prisma/client");
const { prisma } = require("../../config/prisma");
const { ApiError } = require("../../utils/api-error");
const { toSlug } = require("../../utils/slug");

async function getCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
  });
}

async function getCategory(id) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new ApiError(404, "Category not found");
  }
  return category;
}

async function createCategory(input) {
  const slug = toSlug(input.name);

  const existing = await prisma.category.findFirst({
    where: {
      OR: [{ name: input.name }, { slug }],
    },
  });

  if (existing) {
    throw new ApiError(409, "Category with the same name already exists");
  }

  return prisma.category.create({
    data: {
      name: input.name,
      slug,
      description: input.description,
    },
  });
}

async function updateCategory(id, input) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  const updates = {};

  if (input.name !== undefined) {
    const slug = toSlug(input.name);

    const existing = await prisma.category.findFirst({
      where: {
        id: { not: id },
        OR: [{ name: input.name }, { slug }],
      },
    });

    if (existing) {
      throw new ApiError(
        409,
        "Another category with the same name already exists",
      );
    }

    updates.name = input.name;
    updates.slug = slug;
  }

  if (input.description !== undefined) {
    updates.description = input.description;
  }

  return prisma.category.update({
    where: { id },
    data: updates,
  });
}

async function deleteCategory(id) {
  await getCategory(id);

  try {
    await prisma.category.delete({ where: { id } });
    return { deleted: true };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2003" || error.code === "P2014")
    ) {
      throw new ApiError(
        409,
        "Cannot delete category because products are associated with it",
      );
    }
    throw error;
  }
}

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
