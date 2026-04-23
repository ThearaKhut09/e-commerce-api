const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validation.middleware");
const {
  createCategorySchema,
  updateCategorySchema,
  categoryIdParamSchema,
} = require("../validators/categories/category.validation");
const {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categories/category.controller");

const router = express.Router();

router.get("/", getAllCategories);
router.get("/:id", validate(categoryIdParamSchema), getCategoryById);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate(createCategorySchema),
  createCategory,
);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate(updateCategorySchema),
  updateCategory,
);
router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate(categoryIdParamSchema),
  deleteCategory,
);

module.exports = router;
