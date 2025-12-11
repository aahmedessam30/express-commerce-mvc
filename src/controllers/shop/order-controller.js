const { orderService } = require("../../services");

/**
 * GET /orders
 * Display customer's orders
 */
const getOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getRecentOrders(50);
    res.render("shop/orders", {
      pageTitle: "My Orders",
      path: "/orders",
      orders,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /orders/:orderId
 * Display single order details
 */
const getOrderById = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).render("404", {
        pageTitle: "Order Not Found",
        path: "",
      });
    }

    res.render("shop/order-detail", {
      pageTitle: `Order #${order.id}`,
      path: "/orders",
      order,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getOrders,
  getOrderById,
};
