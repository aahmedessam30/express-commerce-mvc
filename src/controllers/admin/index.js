const dashboardController = require("./dashboard-controller");
const productController = require("./product-controller");
const orderController = require("./order-controller");

module.exports = {
  ...dashboardController,
  ...productController,
  ...orderController,
};
