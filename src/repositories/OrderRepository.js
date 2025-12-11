const { Order } = require("../models");

class OrderRepository {
  /**
   * Get all orders
   * @returns {Promise<Order[]>}
   */
  async findAll() {
    return await Order.fetchAll();
  }

  /**
   * Find order by ID
   * @param {number} id
   * @returns {Promise<Order|null>}
   */
  async findById(id) {
    return await Order.findById(parseInt(id));
  }

  /**
   * Find orders by status
   * @param {string} status
   * @returns {Promise<Order[]>}
   */
  async findByStatus(status) {
    return await Order.findByStatus(status);
  }

  /**
   * Get recent orders
   * @param {number} limit
   * @returns {Promise<Order[]>}
   */
  async findRecent(limit = 10) {
    return await Order.getRecent(limit);
  }

  /**
   * Create a new order
   * @param {Object} data - { items, totalPrice, shippingInfo, paymentMethod, status }
   * @returns {Promise<Order>}
   */
  async create(data) {
    const {
      items,
      totalPrice,
      shippingInfo,
      paymentMethod = "cod",
      status = "pending",
    } = data;
    const order = new Order(
      items,
      totalPrice,
      shippingInfo,
      paymentMethod,
      status
    );
    await order.save();
    return order;
  }

  /**
   * Update an order
   * @param {Order} order - Order instance
   * @param {Object} data - Fields to update
   * @returns {Promise<Order>}
   */
  async update(order, data) {
    return await order.update(data);
  }

  /**
   * Delete an order
   * @param {Order} order - Order instance
   * @returns {Promise<boolean>}
   */
  async delete(order) {
    return await order.destroy();
  }

  /**
   * Count all orders
   * @returns {Promise<number>}
   */
  async count() {
    return await Order.count();
  }

  /**
   * Get valid order statuses
   * @returns {string[]}
   */
  getValidStatuses() {
    return Order.STATUSES;
  }

  /**
   * Check if status is valid
   * @param {string} status
   * @returns {boolean}
   */
  isValidStatus(status) {
    return Order.isValidStatus(status);
  }
}

module.exports = new OrderRepository();
