class Cart {
  /**
   * Create a new Cart instance
   * @param {Object} data - Cart data
   * @param {Array} data.items - Cart items array
   * @param {number} data.totalPrice - Total price of all items
   * @param {number} data.totalItems - Total count of all items
   */
  constructor(data = {}) {
    this.items = data.items || [];
    this.totalPrice = data.totalPrice || 0;
    this.totalItems = data.totalItems || 0;
  }

  /**
   * Create an empty cart instance
   * @returns {Cart}
   */
  static empty() {
    return new Cart({
      items: [],
      totalPrice: 0,
      totalItems: 0,
    });
  }

  /**
   * Create a Cart instance from plain object
   * @param {Object} data
   * @returns {Cart}
   */
  static fromObject(data) {
    return new Cart(data);
  }

  /**
   * Convert cart to plain object (for storage/rendering)
   * @returns {Object}
   */
  toJSON() {
    return {
      items: this.items,
      totalPrice: this.totalPrice,
      totalItems: this.totalItems,
    };
  }
}

module.exports = { Cart };
