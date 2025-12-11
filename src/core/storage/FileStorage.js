const fs = require("fs").promises;
const fsSync = require("fs");
const path = require("path");
const StorageInterface = require("./StorageInterface");

/**
 * File Storage Strategy - stores data in JSON files
 */
class FileStorage extends StorageInterface {
  /**
   * @param {string} filePath - Path to the JSON file
   */
  constructor(filePath) {
    super();
    this.filePath = filePath;
    this._ensureFileExists();
  }

  /**
   * Ensure the file and directory exist
   * @private
   */
  _ensureFileExists() {
    const dir = path.dirname(this.filePath);
    if (!fsSync.existsSync(dir)) {
      fsSync.mkdirSync(dir, { recursive: true });
    }
    if (!fsSync.existsSync(this.filePath)) {
      fsSync.writeFileSync(this.filePath, "[]");
    }
  }

  /**
   * Read all records from JSON file
   * @returns {Promise<Array>}
   */
  async read() {
    try {
      const data = await fs.readFile(this.filePath, "utf-8");
      return JSON.parse(data);
    } catch (err) {
      console.error("FileStorage read error:", err.message);
      return [];
    }
  }

  /**
   * Write all records to JSON file
   * @param {Array} data
   * @returns {Promise<void>}
   */
  async write(data) {
    try {
      await fs.writeFile(this.filePath, JSON.stringify(data));
    } catch (err) {
      console.error("FileStorage write error:", err.message);
    }
  }

  /**
   * Find a record by ID
   * @param {number|string} id
   * @returns {Promise<Object|null>}
   */
  async find(id) {
    const items = await this.read();
    return (
      items.find((item) => item.id === id || item.id === Number(id)) || null
    );
  }

  /**
   * Insert a new record
   * @param {Object} record
   * @returns {Promise<Object>}
   */
  async insert(record) {
    const items = await this.read();

    if (!record.id) {
      record.id = await this.getNextId();
    }

    items.push(record);
    await this.write(items);
    return record;
  }

  /**
   * Update an existing record
   * @param {number|string} id
   * @param {Object} data
   * @returns {Promise<Object|null>}
   */
  async update(id, data) {
    const items = await this.read();
    const index = items.findIndex(
      (item) => item.id === id || item.id === Number(id)
    );

    if (index === -1) return null;

    items[index] = { ...items[index], ...data };
    await this.write(items);
    return items[index];
  }

  /**
   * Delete a record by ID
   * @param {number|string} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const items = await this.read();
    const filtered = items.filter(
      (item) => item.id !== id && item.id !== Number(id)
    );

    if (filtered.length === items.length) return false;

    await this.write(filtered);
    return true;
  }

  /**
   * Delete all records
   * @returns {Promise<void>}
   */
  async truncate() {
    await this.write([]);
  }

  /**
   * Get the next auto-increment ID
   * @returns {Promise<number>}
   */
  async getNextId() {
    const items = await this.read();
    if (!items || items.length === 0) return 1;
    const maxId = items.reduce(
      (max, item) => (item.id > max ? item.id : max),
      0
    );
    return maxId + 1;
  }
}

module.exports = FileStorage;
