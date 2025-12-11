/**
 * Storage Interface - defines the contract for all storage strategies
 */
class StorageInterface {
  /**
   * Read all records from storage
   * @returns {Promise<Array>}
   */
  async read() {
    throw new Error("read() must be implemented");
  }

  /**
   * Write all records to storage
   * @param {Array} data
   * @returns {Promise<void>}
   */
  async write(data) {
    throw new Error("write() must be implemented");
  }

  /**
   * Find a record by ID
   * @param {number|string} id
   * @returns {Promise<Object|null>}
   */
  async find(id) {
    throw new Error("find() must be implemented");
  }

  /**
   * Insert a new record
   * @param {Object} record
   * @returns {Promise<Object>} - The inserted record with ID
   */
  async insert(record) {
    throw new Error("insert() must be implemented");
  }

  /**
   * Update an existing record
   * @param {number|string} id
   * @param {Object} data
   * @returns {Promise<Object|null>}
   */
  async update(id, data) {
    throw new Error("update() must be implemented");
  }

  /**
   * Delete a record by ID
   * @param {number|string} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    throw new Error("delete() must be implemented");
  }

  /**
   * Delete all records
   * @returns {Promise<void>}
   */
  async truncate() {
    throw new Error("truncate() must be implemented");
  }

  /**
   * Get the next auto-increment ID
   * @returns {Promise<number>}
   */
  async getNextId() {
    throw new Error("getNextId() must be implemented");
  }
}

module.exports = StorageInterface;
