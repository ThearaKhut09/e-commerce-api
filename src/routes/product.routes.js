const express = require("express");
const { requireAuth } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validation.middleware");
const {
  createProductSchema,
  updateProductSchema,
  productIdParamSchema,
  listProductsSchema,
} = require("../validators/products/product.validation");
const {
  createProduct,
  updateProduct,
  deleteProduct,
  listProducts,
  getProduct,
} = require("../controllers/products/product.controller");

const router = express.Router();

router.get("/", validate(listProductsSchema), listProducts);
router.get("/:id", validate(productIdParamSchema), getProduct);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate(createProductSchema),
  createProduct,
);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate(updateProductSchema),
  updateProduct,
);
router.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  validate(productIdParamSchema),
  deleteProduct,
);

module.exports = router;
