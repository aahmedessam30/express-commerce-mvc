const StorageInterface = require("./StorageInterface");
const { DB } = require("../database");

/**
 * Database Storage Strategy - stores data in a database table
 */
class DBStorage extends StorageInterface {
  /**
   * @param {Object} options - Database configuration
   * @param {string} options.table - Table name
   * @param {string} [options.primaryKey] - Primary key column (default: 'id')
   */
  constructor({ table, primaryKey = "id" }) {
    super();
    this.table = table;
    this.primaryKey = primaryKey;
  }

  /**
   * Get a query builder instance for this table
   * @returns {QueryBuilder}
   * @private
   */
  _query() {
    return DB.table(this.table);
  }

  /**
   * Read all records from database
   * @returns {Promise<Array>}
   */
  async read() {
    return this._query().get();
  }

  /**
   * Write all records (replaces all data - use with caution)
   * @param {Array} data
   * @returns {Promise<void>}
   */
  async write(data) {
    await this.truncate();
    if (data.length > 0) {
      await this._query().insert(data);
    }
  }

  /**
   * Find a record by ID
   * @param {number|string} id
   * @returns {Promise<Object|null>}
   */
  async find(id) {
    return this._query().where(this.primaryKey, "=", id).first();
  }

  /**
   * Insert a new record
   * @param {Object} record
   * @returns {Promise<Object>}
   */
  async insert(record) {
    const id = await this._query().insertGetId(record);
    return { ...record, [this.primaryKey]: id };
  }

  /**
   * Update an existing record
   * @param {number|string} id
   * @param {Object} data
   * @returns {Promise<Object|null>}
   */
  async update(id, data) {
    await this._query().where(this.primaryKey, "=", id).update(data);
    return this.find(id);
  }

  /**
   * Delete a record by ID
   * @param {number|string} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const affected = await this._query()
      .where(this.primaryKey, "=", id)
      .delete();
    return affected > 0;
  }

  /**
   * Delete all records
   * @returns {Promise<void>}
   */
  async truncate() {
    await this._query().truncate();
  }

  /**
   * Get the next auto-increment ID
   * For databases, this is usually handled automatically
   * @returns {Promise<number|null>}
   */
  async getNextId() {
    // Let database handle auto-increment
    return null;
  }

  /**
   * Count all records
   * @returns {Promise<number>}
   */
  async count() {
    return this._query().count();
  }

  /**
   * Find records by a condition
   * @param {string} column
   * @param {*} value
   * @returns {Promise<Array>}
   */
  async findBy(column, value) {
    return this._query().where(column, "=", value).get();
  }

  /**
   * Find first record by a condition
   * @param {string} column
   * @param {*} value
   * @returns {Promise<Object|null>}
   */
  async findOneBy(column, value) {
    return this._query().where(column, "=", value).first();
  }
}

module.exports = DBStorage;
