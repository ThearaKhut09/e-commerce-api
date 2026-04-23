const { asyncHandler } = require("../../utils/async-handler");
const {
  createProduct: createProductService,
  updateProduct: updateProductService,
  deleteProduct: deleteProductService,
  listProducts: listProductsService,
  getProduct: getProductService,
} = require("../../services/products/product.service");

const createProduct = asyncHandler(async (req, res) => {
  const product = await createProductService(req.validated.body);
  res.status(201).json({
    success: true,
    message: "Product created successfully",
    data: product,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await updateProductService(
    req.validated.params.id,
    req.validated.body,
  );
  res.json({
    success: true,
    message: "Product updated successfully",
    data: product,
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await deleteProductService(req.validated.params.id);
  res.json({
    success: true,
    message: "Product deleted successfully",
  });
});

const listProducts = asyncHandler(async (req, res) => {
  const result = await listProductsService(req.validated.query);
  res.json({
    success: true,
    ...result,
  });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await getProductService(req.validated.params.id);
  res.json({
    success: true,
    data: product,
  });
});

module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
  listProducts,
  getProduct,
};
