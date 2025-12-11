const express = require("express");
const router = express.Router();
const {
  getHome,
  getProducts,
  getProductById,
  getCart,
  postAddToCart,
  postRemoveFromCart,
  postUpdateCartItem,
  postClearCart,
  getCheckout,
  postCheckout,
  getOrders,
  getOrderById,
} = require("../controllers/shop");

// Home Page
router.get("/", getHome);

// Products
router.get("/products", getProducts);
router.get("/products/:productId", getProductById);

// Cart
router.get("/cart", getCart);
router.post("/cart/add-item", postAddToCart);
router.post("/cart/remove-item", postRemoveFromCart);
router.post("/cart/update-item", postUpdateCartItem);
router.post("/cart/clear", postClearCart);

// Checkout
router.get("/checkout", getCheckout);
router.post("/checkout", postCheckout);

// Orders
router.get("/orders", getOrders);
router.get("/orders/:orderId", getOrderById);

module.exports = router;
