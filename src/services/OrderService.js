const { orderRepository } = require("../repositories");

class OrderService {
  /**
   * Get all orders
   * @returns {Promise<Order[]>}
   */
  async getAllOrders() {
    return await orderRepository.findAll();
  }

  /**
   * Get order by ID
   * @param {number} id
   * @returns {Promise<Order|null>}
   */
  async getOrderById(id) {
    return await orderRepository.findById(id);
  }

  /**
   * Get orders by status
   * @param {string} status
   * @returns {Promise<Order[]>}
   */
  async getOrdersByStatus(status) {
    return await orderRepository.findByStatus(status);
  }

  /**
   * Get recent orders
   * @param {number} limit
   * @returns {Promise<Order[]>}
   */
  async getRecentOrders(limit = 10) {
    return await orderRepository.findRecent(limit);
  }

  /**
   * Get orders - optionally filtered by status
   * @param {string|null} status
   * @param {number} limit
   * @returns {Promise<Order[]>}
   */
  async getOrders(status = null, limit = 100) {
    if (status) {
      return await orderRepository.findByStatus(status);
    }
    return await orderRepository.findRecent(limit);
  }

  /**
   * Create order from cart data
   * @param {Object} cartData - { items, totalPrice }
   * @param {Object} shippingInfo - { name, email, phone, address }
   * @param {string} paymentMethod
   * @returns {Promise<Order>}
   */
  async createOrderFromCart(cartData, shippingInfo, paymentMethod = "cod") {
    return await orderRepository.create({
      items: cartData.items,
      totalPrice: cartData.totalPrice,
      shippingInfo,
      paymentMethod,
      status: "pending",
    });
  }

  /**
   * Update order status
   * @param {number} id
   * @param {string} newStatus
   * @returns {Promise<{success: boolean, order: Order|null, error: string|null}>}
   */
  async updateOrderStatus(id, newStatus) {
    const order = await orderRepository.findById(id);

    if (!order) {
      return { success: false, order: null, error: "Order not found" };
    }

    if (!orderRepository.isValidStatus(newStatus)) {
      return {
        success: false,
        order: null,
        error: `Invalid status: ${newStatus}`,
      };
    }

    const updatedOrder = await orderRepository.update(order, {
      status: newStatus,
    });
    return { success: true, order: updatedOrder, error: null };
  }

  /**
   * Delete an order
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async deleteOrder(id) {
    const order = await orderRepository.findById(id);
    if (!order) {
      return false;
    }
    return await orderRepository.delete(order);
  }

  /**
   * Check if status is valid
   * @param {string} status
   * @returns {boolean}
   */
  isValidStatus(status) {
    return orderRepository.isValidStatus(status);
  }

  /**
   * Get order statistics
   * @returns {Promise<Object>}
   */
  async getOrderStats() {
    const orders = await orderRepository.findAll();
    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      processing: orders.filter((o) => o.status === "processing").length,
      shipped: orders.filter((o) => o.status === "shipped").length,
      delivered: orders.filter((o) => o.status === "delivered").length,
      cancelled: orders.filter((o) => o.status === "cancelled").length,
      totalRevenue: orders
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + o.totalPrice, 0),
    };
  }

  /**
   * Get valid order statuses
   * @returns {string[]}
   */
  getValidStatuses() {
    return orderRepository.getValidStatuses();
  }
}

module.exports = new OrderService();
