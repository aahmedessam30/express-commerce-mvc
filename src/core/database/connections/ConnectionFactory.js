const MySQLConnection = require("./MySQLConnection");
const PostgresConnection = require("./PostgresConnection");
const SQLiteConnection = require("./SQLiteConnection");
const SQLServerConnection = require("./SQLServerConnection");

/**
 * ConnectionFactory
 *
 * Factory class for creating database connections.
 * Returns the appropriate connection instance based on the driver config.
 */
class ConnectionFactory {
  /**
   * Supported drivers mapping
   */
  static drivers = {
    mysql: MySQLConnection,
    pgsql: PostgresConnection,
    postgres: PostgresConnection,
    postgresql: PostgresConnection,
    sqlite: SQLiteConnection,
    sqlsrv: SQLServerConnection,
    mssql: SQLServerConnection,
  };

  /**
   * Create a connection instance based on config
   * @param {Object} config - Connection configuration
   * @returns {BaseConnection}
   */
  static create(config) {
    const driver = config.driver;

    if (!driver) {
      throw new Error("Database driver not specified in configuration");
    }

    const ConnectionClass = this.drivers[driver.toLowerCase()];

    if (!ConnectionClass) {
      throw new Error(
        `Unsupported database driver: ${driver}. ` +
          `Supported drivers: ${Object.keys(this.drivers).join(", ")}`
      );
    }

    return new ConnectionClass(config);
  }

  /**
   * Register a custom driver
   * @param {string} name - Driver name
   * @param {typeof BaseConnection} connectionClass - Connection class
   */
  static extend(name, connectionClass) {
    this.drivers[name.toLowerCase()] = connectionClass;
  }

  /**
   * Check if a driver is supported
   * @param {string} driver - Driver name
   * @returns {boolean}
   */
  static isSupported(driver) {
    return driver.toLowerCase() in this.drivers;
  }

  /**
   * Get list of supported drivers
   * @returns {string[]}
   */
  static getSupportedDrivers() {
    return Object.keys(this.drivers);
  }
}

module.exports = ConnectionFactory;
