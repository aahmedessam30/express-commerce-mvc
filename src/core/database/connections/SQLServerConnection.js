const BaseConnection = require("./BaseConnection");

/**
 * SQLServerConnection
 *
 * SQL Server database connection using mssql driver.
 * Implements connection pooling for better performance.
 */
class SQLServerConnection extends BaseConnection {
  /**
   * @param {Object} config - SQL Server configuration
   */
  constructor(config) {
    super(config);
    this.mssql = null;
  }

  /**
   * @inheritdoc
   */
  getDriverName() {
    return "sqlsrv";
  }

  /**
   * @inheritdoc
   */
  async connect() {
    if (this.connected) {
      return;
    }

    try {
      // Lazy load mssql
      this.mssql = require("mssql");

      // Create connection pool
      const poolConfig = {
        server: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        database: this.config.database,
        options: {
          encrypt: this.config.options?.encrypt ?? true,
          trustServerCertificate:
            this.config.options?.trustServerCertificate ?? true,
        },
        pool: {
          min: this.config.pool?.min ?? 0,
          max: this.config.pool?.max ?? 10,
        },
      };

      this.client = await this.mssql.connect(poolConfig);

      this.connected = true;
      console.log(
        `✅ SQL Server connected to database: ${this.config.database}`
      );
    } catch (error) {
      console.error("❌ SQL Server connection error:", error.message);
      throw error;
    }
  }

  /**
   * @inheritdoc
   */
  async disconnect() {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.connected = false;
      console.log("🔌 SQL Server connection closed");
    }
  }

  /**
   * @inheritdoc
   */
  async query(sql, bindings = []) {
    const client = this.getClient();
    const request = client.request();

    // Add parameters
    bindings.forEach((value, index) => {
      request.input(`p${index}`, value);
    });

    // Convert ? to @p0, @p1, etc.
    const mssqlSql = this._convertPlaceholders(sql);
    const result = await request.query(mssqlSql);

    return result.recordset || [];
  }

  /**
   * @inheritdoc
   */
  async insert(sql, bindings = []) {
    const client = this.getClient();
    const request = client.request();

    // Add parameters
    bindings.forEach((value, index) => {
      request.input(`p${index}`, value);
    });

    // Convert and add OUTPUT INSERTED.id
    let mssqlSql = this._convertPlaceholders(sql);
    // Insert OUTPUT clause for returning ID
    mssqlSql = mssqlSql.replace(
      /INSERT INTO (\S+)/i,
      "INSERT INTO $1 OUTPUT INSERTED.id"
    );

    const result = await request.query(mssqlSql);
    return result.recordset?.[0]?.id;
  }

  /**
   * @inheritdoc
   */
  async affectingStatement(sql, bindings = []) {
    const client = this.getClient();
    const request = client.request();

    // Add parameters
    bindings.forEach((value, index) => {
      request.input(`p${index}`, value);
    });

    const mssqlSql = this._convertPlaceholders(sql);
    const result = await request.query(mssqlSql);

    return result.rowsAffected[0] || 0;
  }

  /**
   * @inheritdoc
   */
  async beginTransaction() {
    const transaction = new this.mssql.Transaction(this.client);
    await transaction.begin();
    return transaction;
  }

  /**
   * @inheritdoc
   */
  async commit(transaction) {
    await transaction.commit();
  }

  /**
   * @inheritdoc
   */
  async rollback(transaction) {
    await transaction.rollback();
  }

  /**
   * Convert ? placeholders to SQL Server @p0, @p1, etc.
   * @param {string} sql
   * @returns {string}
   * @private
   */
  _convertPlaceholders(sql) {
    let index = 0;
    return sql.replace(/\?/g, () => `@p${index++}`);
  }
}

module.exports = SQLServerConnection;
