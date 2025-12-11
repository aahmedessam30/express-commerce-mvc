const DatabaseManager = require("./DatabaseManager");
const { QueryBuilder } = require("./query");

/**
 * DB Facade
 *
 * Provides a static interface to the database manager.
 */
class DB {
  /**
   * Get the database manager instance
   * @returns {DatabaseManager}
   */
  static getManager() {
    return DatabaseManager;
  }

  /**
   * Get a database connection instance
   * @param {string} name - Connection name (optional)
   * @returns {BaseConnection}
   */
  static connection(name = null) {
    return DatabaseManager.connection(name);
  }

  /**
   * Connect to the default database
   * @returns {Promise<void>}
   */
  static async connect() {
    return DatabaseManager.connect();
  }

  /**
   * Disconnect from the database
   * @param {string} name
   * @returns {Promise<void>}
   */
  static async disconnect(name = null) {
    return DatabaseManager.disconnect(name);
  }

  /**
   * Disconnect from all databases
   * @returns {Promise<void>}
   */
  static async disconnectAll() {
    return DatabaseManager.disconnectAll();
  }

  /**
   * Get a query builder instance for a table
   * @param {string} table
   * @returns {QueryBuilder}
   */
  static table(table) {
    return DatabaseManager.table(table);
  }

  /**
   * Execute a raw SQL query
   * @param {string} sql
   * @param {Array} bindings
   * @returns {Promise<Array>}
   */
  static async raw(sql, bindings = []) {
    return DatabaseManager.query(sql, bindings);
  }

  /**
   * Execute a SELECT query
   * @param {string} sql
   * @param {Array} bindings
   * @returns {Promise<Array>}
   */
  static async select(sql, bindings = []) {
    return DatabaseManager.query(sql, bindings);
  }

  /**
   * Execute an INSERT query
   * @param {string} sql
   * @param {Array} bindings
   * @returns {Promise<number>}
   */
  static async insert(sql, bindings = []) {
    const connection = DatabaseManager.connection();
    return connection.insert(sql, bindings);
  }

  /**
   * Execute an UPDATE query
   * @param {string} sql
   * @param {Array} bindings
   * @returns {Promise<number>}
   */
  static async update(sql, bindings = []) {
    const connection = DatabaseManager.connection();
    return connection.affectingStatement(sql, bindings);
  }

  /**
   * Execute a DELETE query
   * @param {string} sql
   * @param {Array} bindings
   * @returns {Promise<number>}
   */
  static async delete(sql, bindings = []) {
    const connection = DatabaseManager.connection();
    return connection.affectingStatement(sql, bindings);
  }

  /**
   * Execute a statement
   * @param {string} sql
   * @param {Array} bindings
   * @returns {Promise<boolean>}
   */
  static async statement(sql, bindings = []) {
    const connection = DatabaseManager.connection();
    await connection.query(sql, bindings);
    return true;
  }

  /**
   * Execute a callback within a transaction
   * @param {Function} callback
   * @returns {Promise<*>}
   */
  static async transaction(callback) {
    return DatabaseManager.transaction(callback);
  }

  /**
   * Begin a transaction manually
   * @returns {Promise<Object>}
   */
  static async beginTransaction() {
    const connection = DatabaseManager.connection();
    return connection.beginTransaction();
  }

  /**
   * Commit a transaction
   * @param {Object} transaction
   * @returns {Promise<void>}
   */
  static async commit(transaction) {
    const connection = DatabaseManager.connection();
    return connection.commit(transaction);
  }

  /**
   * Rollback a transaction
   * @param {Object} transaction
   * @returns {Promise<void>}
   */
  static async rollback(transaction) {
    const connection = DatabaseManager.connection();
    return connection.rollback(transaction);
  }

  /**
   * Get the default connection name
   * @returns {string}
   */
  static getDefaultConnection() {
    return DatabaseManager.getDefaultConnection();
  }

  /**
   * Set the default connection name
   * @param {string} name
   */
  static setDefaultConnection(name) {
    DatabaseManager.setDefaultConnection(name);
  }
}

module.exports = DB;
