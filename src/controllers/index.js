const adminController = require("./admin");
const shopController = require("./shop");
const notfoundController = require("./notfound-controller");

module.exports = {
  admin: adminController,
  shop: shopController,
  ...notfoundController,
};
