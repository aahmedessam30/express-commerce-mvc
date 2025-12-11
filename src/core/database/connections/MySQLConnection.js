const BaseConnection = require("./BaseConnection");

/**
 * MySQLConnection
 *
 * MySQL database connection using mysql2 driver.
 * Implements connection pooling for better performance.
 */
class MySQLConnection extends BaseConnection {
  /**
   * @param {Object} config - MySQL configuration
   */
  constructor(config) {
    super(config);
    this.mysql = null;
  }

  /**
   * @inheritdoc
   */
  getDriverName() {
    return "mysql";
  }

  /**
   * @inheritdoc
   */
  async connect() {
    if (this.connected) {
      return;
    }

    try {
      // Lazy load mysql2
      this.mysql = require("mysql2/promise");

      // Create connection pool
      this.client = this.mysql.createPool({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        database: this.config.database,
        charset: this.config.charset || "utf8mb4",
        waitForConnections: this.config.pool?.waitForConnections ?? true,
        connectionLimit: this.config.pool?.connectionLimit ?? 10,
        queueLimit: this.config.pool?.queueLimit ?? 0,
      });

      // Test connection
      const connection = await this.client.getConnection();
      connection.release();

      this.connected = true;
      console.log(`✅ MySQL connected to database: ${this.config.database}`);
    } catch (error) {
      console.error("❌ MySQL connection error:", error.message);
      throw error;
    }
  }

  /**
   * @inheritdoc
   */
  async disconnect() {
    if (this.client) {
      await this.client.end();
      this.client = null;
      this.connected = false;
      console.log("🔌 MySQL connection closed");
    }
  }

  /**
   * @inheritdoc
   */
  async query(sql, bindings = []) {
    const client = this.getClient();
    const [rows] = await client.query(sql, bindings);
    return rows;
  }

  /**
   * @inheritdoc
   */
  async insert(sql, bindings = []) {
    const client = this.getClient();
    const [result] = await client.query(sql, bindings);
    return result.insertId;
  }

  /**
   * @inheritdoc
   */
  async affectingStatement(sql, bindings = []) {
    const client = this.getClient();
    const [result] = await client.query(sql, bindings);
    return result.affectedRows;
  }

  /**
   * @inheritdoc
   */
  async beginTransaction() {
    const client = this.getClient();
    const connection = await client.getConnection();
    await connection.beginTransaction();
    return connection;
  }

  /**
   * @inheritdoc
   */
  async commit(transaction) {
    await transaction.commit();
    transaction.release();
  }

  /**
   * @inheritdoc
   */
  async rollback(transaction) {
    await transaction.rollback();
    transaction.release();
  }
}

module.exports = MySQLConnection;
