/**
 * BaseModel - A base class for data models with pluggable storage
 *
 * Features:
 * - Pluggable storage via Strategy Pattern (FileStorage, DBStorage)
 * - Async-ready methods for database operations
 * - Auto-hydration of plain objects to model instances
 * - Auto-incrementing IDs
 * - CRUD operations: save(), update(), destroy(), fetchAll(), findById(), clearAll()
 * - Querying capabilities: where(), firstWhere(), count(), first(), last()
 */
class BaseModel {
  /**
   * @param {number|null} id - The record ID (null for new records)
   */
  constructor(id = null) {
    this.id = id;
  }

  /**
   * Storage instance - must be set in child class
   * @type {StorageInterface}
   */
  static _storage = null;

  /**
   * Get the storage instance
   * @returns {StorageInterface}
   */
  static getStorage() {
    if (!this._storage) {
      throw new Error(
        `Storage not configured for ${this.name}. Set ${this.name}._storage = new FileStorage(...) or DBStorage(...)`
      );
    }
    return this._storage;
  }

  /**
   * Set the storage instance (allows runtime switching)
   * @param {StorageInterface} storage
   */
  static setStorage(storage) {
    this._storage = storage;
  }

  // ==================== Instance Methods ====================

  /**
   * Save the model (insert or update)
   * @returns {Promise<this>}
   */
  async save() {
    const Class = this.constructor;
    const storage = Class.getStorage();

    if (!this.id) {
      const data = this._toObject();
      const saved = await storage.insert(data);
      this.id = saved.id;
    } else {
      await storage.update(this.id, this._toObject());
    }

    return this;
  }

  /**
   * Update specific fields and save
   * @param {Object} fields - Fields to update
   * @returns {Promise<this>}
   */
  async update(fields = {}) {
    for (const key in fields) {
      if (fields[key] !== undefined) {
        this[key] = fields[key];
      }
    }
    return await this.save();
  }

  /**
   * Delete this record from storage
   * @returns {Promise<boolean>}
   */
  async destroy() {
    const Class = this.constructor;
    const storage = Class.getStorage();
    return await storage.delete(this.id);
  }

  /**
   * Convert model instance to plain object
   * @returns {Object}
   */
  _toObject() {
    const obj = {};
    for (const key of Object.keys(this)) {
      obj[key] = this[key];
    }
    return obj;
  }

  // ==================== Static Methods ====================

  /**
   * Hydrate a plain object into a model instance
   * @param {Object} obj - Plain object from storage
   * @returns {BaseModel}
   */
  static _hydrate(obj) {
    const instance = Object.create(this.prototype);
    instance.constructor = this;
    for (const key in obj) {
      instance[key] = obj[key];
    }
    return instance;
  }

  /**
   * Fetch all records
   * @returns {Promise<Array<BaseModel>>}
   */
  static async fetchAll() {
    const storage = this.getStorage();
    const items = await storage.read();
    return items.map((item) => this._hydrate(item));
  }

  /**
   * Alias for fetchAll
   * @returns {Promise<Array<BaseModel>>}
   */
  static async all() {
    return await this.fetchAll();
  }

  /**
   * Find a record by ID
   * @param {number|string} id
   * @returns {Promise<BaseModel|null>}
   */
  static async findById(id) {
    const storage = this.getStorage();
    const item = await storage.find(id);
    return item ? this._hydrate(item) : null;
  }

  /**
   * Alias for findById
   * @param {number|string} id
   * @returns {Promise<BaseModel|null>}
   */
  static async find(id) {
    return await this.findById(id);
  }

  /**
   * Find by ID or throw error
   * @param {number|string} id
   * @returns {Promise<BaseModel>}
   * @throws {Error}
   */
  static async findOrFail(id) {
    const model = await this.findById(id);
    if (!model) {
      throw new Error(`${this.name} with id ${id} not found`);
    }
    return model;
  }

  /**
   * Find records by a specific field
   * @param {string} field - Field name
   * @param {*} value - Value to match
   * @returns {Promise<Array<BaseModel>>}
   */
  static async where(field, value) {
    const items = await this.fetchAll();
    return items.filter((item) => item[field] === value);
  }

  /**
   * Find first record matching a field value
   * @param {string} field - Field name
   * @param {*} value - Value to match
   * @returns {Promise<BaseModel|null>}
   */
  static async firstWhere(field, value) {
    const storage = this.getStorage();
    const items = await storage.read();
    const item = items.find((i) => i[field] === value);
    return item ? this._hydrate(item) : null;
  }

  /**
   * Create and save a new model instance
   * @param {Object} attributes
   * @returns {Promise<BaseModel>}
   */
  static async create(attributes) {
    const instance = this._hydrate(attributes);
    await instance.save();
    return instance;
  }

  /**
   * Delete all records (truncate)
   * @returns {Promise<void>}
   */
  static async clearAll() {
    const storage = this.getStorage();
    await storage.truncate();
  }

  /**
   * Alias for clearAll
   * @returns {Promise<void>}
   */
  static async truncate() {
    await this.clearAll();
  }

  /**
   * Count all records
   * @returns {Promise<number>}
   */
  static async count() {
    const items = await this.fetchAll();
    return items.length;
  }

  /**
   * Get the first record
   * @returns {Promise<BaseModel|null>}
   */
  static async first() {
    const items = await this.fetchAll();
    return items.length > 0 ? items[0] : null;
  }

  /**
   * Get the last record
   * @returns {Promise<BaseModel|null>}
   */
  static async last() {
    const items = await this.fetchAll();
    return items.length > 0 ? items[items.length - 1] : null;
  }
}

module.exports = BaseModel;
