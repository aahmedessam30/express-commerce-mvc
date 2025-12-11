const { BaseModel, FileStorage, DBStorage } = require("../core");
const { storagePath } = require("../helpers");

class Order extends BaseModel {
  // static _storage = new FileStorage(storagePath("orders.json"));
  static _storage = new DBStorage({ table: "orders" });

  // Valid order statuses
  static STATUSES = [
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  constructor(
    items,
    totalPrice,
    shippingInfo,
    paymentMethod = "cod",
    status = "pending",
    createdAt = new Date().toISOString(),
    id = null
  ) {
    super(id);
    this.items = items;
    this.totalPrice = totalPrice;
    this.shippingInfo = shippingInfo;
    this.paymentMethod = paymentMethod;
    this.status = status;
    this.createdAt = createdAt;
  }

  /**
   * Check if status is valid
   * @param {string} status
   * @returns {boolean}
   */
  static isValidStatus(status) {
    return this.STATUSES.includes(status);
  }

  /**
   * Hydrate an Order instance from raw data
   * @param {Object} data
   * @returns {Order}
   */
  static _hydrate(data) {
    // Parse JSON fields if they come as strings from database
    const items =
      typeof data.items === "string" ? JSON.parse(data.items) : data.items;
    const shippingInfo =
      typeof data.shippingInfo === "string"
        ? JSON.parse(data.shippingInfo)
        : data.shippingInfo;

    return new Order(
      items,
      data.totalPrice,
      shippingInfo,
      data.paymentMethod || "cod",
      data.status,
      data.createdAt,
      data.id
    );
  }

  /**
   * Find orders by status
   * @param {string} status - pending, processing, shipped, delivered, cancelled
   * @returns {Promise<Order[]>}
   */
  static async findByStatus(status) {
    return await this.where("status", status);
  }

  /**
   * Get recent orders (sorted by date descending)
   * @param {number} limit
   * @returns {Promise<Order[]>}
   */
  static async getRecent(limit = 10) {
    const orders = await this.fetchAll();
    return orders
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  }

  /**
   * Format created date (view helper)
   * @returns {string}
   */
  getFormattedDate() {
    return new Date(this.createdAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  /**
   * Get status badge class (view helper)
   * @returns {string}
   */
  getStatusBadgeClass() {
    const statusClasses = {
      pending: "status-pending",
      processing: "status-processing",
      shipped: "status-shipped",
      delivered: "status-delivered",
      cancelled: "status-cancelled",
    };
    return statusClasses[this.status] || "status-pending";
  }
}

module.exports = Order;
