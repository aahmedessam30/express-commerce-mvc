const BaseConnection = require("./BaseConnection");

/**
 * PostgresConnection
 *
 * PostgreSQL database connection using pg driver.
 * Implements connection pooling for better performance.
 */
class PostgresConnection extends BaseConnection {
  /**
   * @param {Object} config - PostgreSQL configuration
   */
  constructor(config) {
    super(config);
    this.pg = null;
  }

  /**
   * @inheritdoc
   */
  getDriverName() {
    return "pgsql";
  }

  /**
   * @inheritdoc
   */
  async connect() {
    if (this.connected) {
      return;
    }

    try {
      // Lazy load pg
      this.pg = require("pg");

      // Create connection pool
      this.client = new this.pg.Pool({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        database: this.config.database,
        min: this.config.pool?.min ?? 0,
        max: this.config.pool?.max ?? 10,
      });

      // Test connection
      const client = await this.client.connect();
      client.release();

      this.connected = true;
      console.log(
        `✅ PostgreSQL connected to database: ${this.config.database}`
      );
    } catch (error) {
      console.error("❌ PostgreSQL connection error:", error.message);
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
      console.log("🔌 PostgreSQL connection closed");
    }
  }

  /**
   * @inheritdoc
   */
  async query(sql, bindings = []) {
    const client = this.getClient();
    // Convert ? placeholders to $1, $2, etc. for PostgreSQL
    const pgSql = this._convertPlaceholders(sql);
    const result = await client.query(pgSql, bindings);
    return result.rows;
  }

  /**
   * @inheritdoc
   */
  async insert(sql, bindings = []) {
    const client = this.getClient();
    // Add RETURNING id for PostgreSQL
    const pgSql = this._convertPlaceholders(sql) + " RETURNING id";
    const result = await client.query(pgSql, bindings);
    return result.rows[0]?.id;
  }

  /**
   * @inheritdoc
   */
  async affectingStatement(sql, bindings = []) {
    const client = this.getClient();
    const pgSql = this._convertPlaceholders(sql);
    const result = await client.query(pgSql, bindings);
    return result.rowCount;
  }

  /**
   * @inheritdoc
   */
  async beginTransaction() {
    const client = await this.getClient().connect();
    await client.query("BEGIN");
    return client;
  }

  /**
   * @inheritdoc
   */
  async commit(transaction) {
    await transaction.query("COMMIT");
    transaction.release();
  }

  /**
   * @inheritdoc
   */
  async rollback(transaction) {
    await transaction.query("ROLLBACK");
    transaction.release();
  }

  /**
   * Convert ? placeholders to PostgreSQL $1, $2, etc.
   * @param {string} sql
   * @returns {string}
   * @private
   */
  _convertPlaceholders(sql) {
    let index = 0;
    return sql.replace(/\?/g, () => `$${++index}`);
  }
}

module.exports = PostgresConnection;
