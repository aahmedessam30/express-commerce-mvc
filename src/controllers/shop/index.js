const productController = require("./product-controller");
const cartController = require("./cart-controller");
const orderController = require("./order-controller");

module.exports = {
  ...productController,
  ...cartController,
  ...orderController,
};
