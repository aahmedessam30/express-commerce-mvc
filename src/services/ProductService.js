const { productRepository } = require("../repositories");
const cartService = require("./CartService");

class ProductService {
  /**
   * Get all products
   * @returns {Promise<Product[]>}
   */
  async getAllProducts() {
    return await productRepository.findAll();
  }

  /**
   * Get product by ID
   * @param {number} id
   * @returns {Promise<Product|null>}
   */
  async getProductById(id) {
    return await productRepository.findById(id);
  }

  /**
   * Get product by title
   * @param {string} title
   * @returns {Promise<Product|null>}
   */
  async getProductByTitle(title) {
    return await productRepository.findByTitle(title);
  }

  /**
   * Create a new product
   * @param {Object} productData - { title, price, description, imageUrl }
   * @returns {Promise<Product>}
   */
  async createProduct(productData) {
    const { title, price, description, imageUrl } = productData;
    return await productRepository.create({
      title,
      price: parseFloat(price),
      description,
      imageUrl,
      count: 1,
    });
  }

  /**
   * Create or increment product count if exists (upsert behavior)
   * @param {Object} productData - { title, price, description, imageUrl }
   * @returns {Promise<Product>}
   */
  async createOrIncrement(productData) {
    const { title, price, description, imageUrl, count } = productData;
    const existing = await productRepository.findByTitle(title);

    let countToAdd = count !== undefined ? parseInt(count) : 1;

    if (existing) {
      await productRepository.update(existing, { count: existing.count + countToAdd });
      return existing;
    }

    return await productRepository.create({
      title,
      price: parseFloat(price),
      description,
      imageUrl,
      count: countToAdd,
    });
  }

  /**
   * Update a product
   * @param {number} id
   * @param {Object} updateData - Fields to update
   * @returns {Promise<Product|null>}
   */
  async updateProduct(id, updateData) {
    const product = await productRepository.findById(id);
    if (!product) {
      return null;
    }

    const { title, price, description, imageUrl, count } = updateData;
    return await productRepository.update(product, {
      title,
      price: price !== undefined ? parseFloat(price) : undefined,
      description,
      imageUrl,
      count: count !== undefined ? parseInt(count) : undefined,
    });
  }

  /**
   * Delete a product
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async deleteProduct(id) {
    const product = await productRepository.findById(id);
    if (!product) {
      return false;
    }

    const deleted = await productRepository.delete(product);
    if (deleted) {
      await cartService.removeProductFromAllCarts(product.id);
    }
    return deleted;
  }

  /**
   * Delete all products
   * @returns {Promise<void>}
   */
  async deleteAllProducts() {
    const deleted = await productRepository.deleteAll();
    if (deleted) {
      await cartService.removeAllProductsFromAllCarts();
    }
    return deleted;
  }

  /**
   * Get product statistics
   * @returns {Promise<Object>}
   */
  async getProductStats() {
    const products = await productRepository.findAll();
    return {
      totalProducts: products.length,
      totalStock: products.reduce((sum, p) => sum + (p.count || 0), 0),
      totalValue: products.reduce(
        (sum, p) => sum + parseFloat(p.price) * (p.count || 0),
        0
      ),
    };
  }

  /**
   * Get product suggestions for admin form
   * @returns {string[]}
   */
  getProductSuggestions() {
    return [
      "IPhone 17 Pro Max",
      "Samsung Galaxy Z Fold 5",
      "Google Pixel 8 Pro",
      "OnePlus 12 Ultra",
      "Sony Xperia 1 V",
    ];
  }
}

module.exports = new ProductService();
