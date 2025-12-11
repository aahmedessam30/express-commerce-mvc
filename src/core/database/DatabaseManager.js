const { ConnectionFactory } = require("./connections");
const { QueryBuilder } = require("./query");
const config = require("../../config/database");

/**
 * DatabaseManager
 *
 * Manages multiple database connections.
 */
class DatabaseManager {
  constructor() {
    /**
     * Active connections
     * @type {Map<string, BaseConnection>}
     */
    this.connections = new Map();

    /**
     * The configuration
     */
    this.config = config;
  }

  /**
   * Get the default connection name
   * @returns {string}
   */
  getDefaultConnection() {
    return this.config.default;
  }

  /**
   * Set the default connection name
   * @param {string} name
   */
  setDefaultConnection(name) {
    this.config.default = name;
  }

  /**
   * Get a database connection instance
   * @param {string} name - Connection name (optional, uses default)
   * @returns {BaseConnection}
   */
  connection(name = null) {
    name = name || this.getDefaultConnection();

    // Return existing connection if already created
    if (this.connections.has(name)) {
      return this.connections.get(name);
    }

    // Create new connection
    const connection = this._makeConnection(name);
    this.connections.set(name, connection);

    return connection;
  }

  /**
   * Create a new connection instance
   * @param {string} name
   * @returns {BaseConnection}
   * @private
   */
  _makeConnection(name) {
    const connectionConfig = this._getConfig(name);

    if (!connectionConfig) {
      throw new Error(`Database connection [${name}] not configured.`);
    }

    return ConnectionFactory.create(connectionConfig);
  }

  /**
   * Get the configuration for a connection
   * @param {string} name
   * @returns {Object}
   * @private
   */
  _getConfig(name) {
    return this.config.connections[name];
  }

  /**
   * Connect to the default database
   * @returns {Promise<void>}
   */
  async connect() {
    const connection = this.connection();
    await connection.connect();
  }

  /**
   * Connect to a specific database
   * @param {string} name
   * @returns {Promise<void>}
   */
  async connectTo(name) {
    const connection = this.connection(name);
    await connection.connect();
  }

  /**
   * Disconnect from a database
   * @param {string} name
   * @returns {Promise<void>}
   */
  async disconnect(name = null) {
    name = name || this.getDefaultConnection();

    if (this.connections.has(name)) {
      const connection = this.connections.get(name);
      await connection.disconnect();
      this.connections.delete(name);
    }
  }

  /**
   * Disconnect from all databases
   * @returns {Promise<void>}
   */
  async disconnectAll() {
    const promises = [];

    for (const [name, connection] of this.connections) {
      promises.push(connection.disconnect());
    }

    await Promise.all(promises);
    this.connections.clear();
  }

  /**
   * Reconnect to a database
   * @param {string} name
   * @returns {Promise<void>}
   */
  async reconnect(name = null) {
    await this.disconnect(name);
    await this.connectTo(name || this.getDefaultConnection());
  }

  /**
   * Get all active connections
   * @returns {Map<string, BaseConnection>}
   */
  getConnections() {
    return this.connections;
  }

  /**
   * Check if a connection exists
   * @param {string} name
   * @returns {boolean}
   */
  hasConnection(name) {
    return this.connections.has(name);
  }

  /**
   * Get a query builder instance for a table
   * @param {string} table
   * @param {string} connection
   * @returns {QueryBuilder}
   */
  table(table, connection = null) {
    const conn = this.connection(connection);
    return new QueryBuilder(conn).table(table);
  }

  /**
   * Execute a raw query
   * @param {string} sql
   * @param {Array} bindings
   * @param {string} connection
   * @returns {Promise<Array>}
   */
  async query(sql, bindings = [], connection = null) {
    const conn = this.connection(connection);
    return conn.query(sql, bindings);
  }

  /**
   * Execute a callback within a transaction
   * @param {Function} callback
   * @param {string} connection
   * @returns {Promise<*>}
   */
  async transaction(callback, connection = null) {
    const conn = this.connection(connection);
    return conn.transaction(callback);
  }
}

// Export singleton instance
const manager = new DatabaseManager();

module.exports = manager;
