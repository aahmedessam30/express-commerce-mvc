const { productService } = require("../../services");

/**
 * GET /admin
 * Show admin dashboard with stats
 */
const dashboard = async (req, res, next) => {
  try {
    const stats = await productService.getProductStats();

    res.render("admin/dashboard", {
      pageTitle: "Admin Dashboard",
      path: "/admin",
      stats: {
        ...stats,
        totalValue: stats.totalValue.toFixed(2) ?? "0.00",
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  dashboard,
};
