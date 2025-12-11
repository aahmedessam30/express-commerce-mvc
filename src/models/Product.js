const { BaseModel, FileStorage, DBStorage } = require("../core");
const { storagePath } = require("../helpers");

class Product extends BaseModel {
  // static _storage = new FileStorage(storagePath("products.json"));
  static _storage = new DBStorage({ table: "products" });

  constructor(title, price, description, imageUrl, count = 1, id = null) {
    super(id);
    this.title = title;
    this.price = price;
    this.description = description;
    this.imageUrl = imageUrl;
    this.count = count;
  }

  /**
   * Hydrate a Product instance from raw data
   * @param {Object} data
   * @returns {Product}
   */
  static _hydrate(data) {
    return new Product(
      data.title,
      data.price,
      data.description,
      data.imageUrl,
      data.count,
      data.id
    );
  }

  /**
   * Find product by title
   * @param {string} title
   * @returns {Promise<Product|null>}
   */
  static async findByTitle(title) {
    return await this.firstWhere("title", title);
  }
}

module.exports = Product;
