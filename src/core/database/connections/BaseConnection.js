/**
 * BaseConnection
 *
 * Abstract base class for all database connections.
 * Defines the contract that all database drivers must implement.
 *
 * @abstract
 */
class BaseConnection {
  /**
   * @param {Object} config - Connection configuration
   */
  constructor(config) {
    if (new.target === BaseConnection) {
      throw new Error(
        "BaseConnection is abstract and cannot be instantiated directly"
      );
    }
    this.config = this._normalizeConfig(config);
    this.client = null;
    this.connected = false;
  }

  /**
   * Normalize config values to ensure correct types
   * @param {Object} config
   * @returns {Object}
   * @private
   */
  _normalizeConfig(config) {
    return {
      ...config,
      host: String(config.host ?? "127.0.0.1"),
      port: Number(config.port),
      database: String(config.database ?? ""),
      user: String(config.user ?? ""),
      password: String(config.password ?? ""),
    };
  }

  /**
   * Get the driver name
   * @returns {string}
   * @abstract
   */
  getDriverName() {
    throw new Error("Method getDriverName() must be implemented");
  }

  /**
   * Connect to the database
   * @returns {Promise<void>}
   * @abstract
   */
  async connect() {
    throw new Error("Method connect() must be implemented");
  }

  /**
   * Disconnect from the database
   * @returns {Promise<void>}
   * @abstract
   */
  async disconnect() {
    throw new Error("Method disconnect() must be implemented");
  }

  /**
   * Get the underlying database client/pool
   * @returns {Object}
   */
  getClient() {
    if (!this.client) {
      throw new Error("Not connected to database. Call connect() first.");
    }
    return this.client;
  }

  /**
   * Check if connected
   * @returns {boolean}
   */
  isConnected() {
    return this.connected;
  }

  /**
   * Execute a raw query
   * @param {string} sql - SQL query
   * @param {Array} bindings - Query parameters
   * @returns {Promise<Array>}
   * @abstract
   */
  async query(sql, bindings = []) {
    throw new Error("Method query() must be implemented");
  }

  /**
   * Execute an insert and return the last insert ID
   * @param {string} sql - SQL query
   * @param {Array} bindings - Query parameters
   * @returns {Promise<number>}
   * @abstract
   */
  async insert(sql, bindings = []) {
    throw new Error("Method insert() must be implemented");
  }

  /**
   * Execute an update/delete and return affected rows
   * @param {string} sql - SQL query
   * @param {Array} bindings - Query parameters
   * @returns {Promise<number>}
   * @abstract
   */
  async affectingStatement(sql, bindings = []) {
    throw new Error("Method affectingStatement() must be implemented");
  }

  /**
   * Begin a transaction
   * @returns {Promise<Object>} Transaction connection
   * @abstract
   */
  async beginTransaction() {
    throw new Error("Method beginTransaction() must be implemented");
  }

  /**
   * Commit a transaction
   * @param {Object} transaction - Transaction connection
   * @returns {Promise<void>}
   * @abstract
   */
  async commit(transaction) {
    throw new Error("Method commit() must be implemented");
  }

  /**
   * Rollback a transaction
   * @param {Object} transaction - Transaction connection
   * @returns {Promise<void>}
   * @abstract
   */
  async rollback(transaction) {
    throw new Error("Method rollback() must be implemented");
  }

  /**
   * Execute callback within a transaction
   * @param {Function} callback - Function to execute
   * @returns {Promise<*>}
   */
  async transaction(callback) {
    const trx = await this.beginTransaction();
    try {
      const result = await callback(trx);
      await this.commit(trx);
      return result;
    } catch (error) {
      await this.rollback(trx);
      throw error;
    }
  }
}

module.exports = BaseConnection;
