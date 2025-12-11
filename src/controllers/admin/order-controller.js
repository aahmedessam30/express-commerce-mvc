const { orderService } = require("../../services");
const { notFound } = require("../notfound-controller");

/**
 * GET /admin/orders
 * List all orders in admin panel
 */
const listOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const orders = await orderService.getOrders(status, 100);
    const stats = await orderService.getOrderStats();

    res.render("admin/list-orders", {
      pageTitle: "Manage Orders",
      path: "/admin/orders",
      orders,
      stats,
      status: status || "",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /admin/orders/:orderId
 * View order details
 */
const getOrderDetails = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return notFound(req, res, next);
    }

    res.render("admin/order-detail", {
      pageTitle: `Order #${order.id}`,
      path: "/admin/orders",
      order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /admin/orders/:orderId/status
 * Update order status
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const result = await orderService.updateOrderStatus(orderId, status);

    if (!result.success) {
      if (result.error === "Order not found") {
        return notFound(req, res, next);
      }
      return res.status(400).redirect(`/admin/orders/${orderId}`);
    }

    res.redirect(`/admin/orders/${orderId}`);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /admin/orders/:orderId/delete
 * Delete an order
 */
const deleteOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const deleted = await orderService.deleteOrder(orderId);

    if (!deleted) {
      return notFound(req, res, next);
    }

    res.redirect("/admin/orders");
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listOrders,
  getOrderDetail: getOrderDetails,
  updateOrderStatus,
  deleteOrder,
};
