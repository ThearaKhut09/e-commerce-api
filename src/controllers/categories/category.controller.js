const { asyncHandler } = require("../../utils/async-handler");
const {
  getCategories,
  getCategory,
  createCategory: createCategoryService,
  updateCategory: updateCategoryService,
  deleteCategory: deleteCategoryService,
} = require("../../services/categories/category.service");

const getAllCategories = asyncHandler(async (_req, res) => {
  const categories = await getCategories();
  res.json({
    success: true,
    data: categories,
  });
});

const getCategoryById = asyncHandler(async (req, res) => {
  const category = await getCategory(req.validated.params.id);
  res.json({
    success: true,
    data: category,
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await createCategoryService(req.validated.body);
  res.status(201).json({
    success: true,
    message: "Category created successfully",
    data: category,
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await updateCategoryService(
    req.validated.params.id,
    req.validated.body,
  );
  res.json({
    success: true,
    message: "Category updated successfully",
    data: category,
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  await deleteCategoryService(req.validated.params.id);
  res.json({
    success: true,
    message: "Category deleted successfully",
  });
});

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
