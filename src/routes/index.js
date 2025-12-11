const adminRoutes = require("./admin");
const shopRoutes = require("./shop");
const dbRoutes = require("./db");

module.exports = {
  adminRoutes,
  shopRoutes,
  dbRoutes: require("./db")
};
 