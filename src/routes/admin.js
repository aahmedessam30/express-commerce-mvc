const express = require("express");
const router = express.Router();
const {
  dashboard,
  listProducts,
  getProductDetail,
  getAddProduct,
  postAddProduct,
  getEditProduct,
  postEditProduct,
  postDeleteProduct,
  clearProducts,
  listOrders,
  getOrderDetail,
  updateOrderStatus,
} = require("../controllers/admin");

// Dashboard
router.get("/", dashboard);

// Products List
router.get("/products", listProducts);

// Add Product
router.get("/add-product", getAddProduct);
router.post("/add-product", postAddProduct);

// Product Detail
router.get("/products/:id", getProductDetail);

// Edit Product
router.get("/products/:id/edit", getEditProduct);
router.post("/products/:id/edit", postEditProduct);

// Delete Product
router.post("/products/:id/delete", postDeleteProduct);

// Clear All Products
router.post("/clear-products", clearProducts);

// Orders
router.get("/orders", listOrders);
router.get("/orders/:orderId", getOrderDetail);
router.post("/orders/:orderId/status", updateOrderStatus);

module.exports = router;
