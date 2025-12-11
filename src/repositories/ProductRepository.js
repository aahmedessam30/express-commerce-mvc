const { Product } = require("../models");

class ProductRepository {
  /**
   * Get all products
   * @returns {Promise<Product[]>}
   */
  async findAll() {
    return await Product.fetchAll();
  }

  /**
   * Find product by ID
   * @param {number} id
   * @returns {Promise<Product|null>}
   */
  async findById(id) {
    return await Product.findById(parseInt(id));
  }

  /**
   * Find product by title
   * @param {string} title
   * @returns {Promise<Product|null>}
   */
  async findByTitle(title) {
    return await Product.findByTitle(title);
  }

  /**
   * Create a new product
   * @param {Object} data - { title, price, description, imageUrl, count }
   * @returns {Promise<Product>}
   */
  async create(data) {
    const { title, price, description, imageUrl, count = 1 } = data;
    const product = new Product(title, price, description, imageUrl, count);
    await product.save();
    return product;
  }

  /**
   * Update a product
   * @param {Product} product - Product instance
   * @param {Object} data - Fields to update
   * @returns {Promise<Product>}
   */
  async update(product, data) {
    return await product.update(data);
  }

  /**
   * Delete a product
   * @param {Product} product - Product instance
   * @returns {Promise<boolean>}
   */
  async delete(product) {
    return await product.destroy();
  }

  /**
   * Delete all products
   * @returns {Promise<void>}
   */
  async deleteAll() {
    return await Product.truncate();
  }

  /**
   * Count all products
   * @returns {Promise<number>}
   */
  async count() {
    return await Product.count();
  }
}

module.exports = new ProductRepository();
