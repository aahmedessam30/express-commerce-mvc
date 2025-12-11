const BaseConnection = require("./BaseConnection");

/**
 * SQLiteConnection
 *
 * SQLite database connection using better-sqlite3 driver.
 * Note: SQLite is synchronous by nature, but we wrap in async for consistency.
 */
class SQLiteConnection extends BaseConnection {
  /**
   * @param {Object} config - SQLite configuration
   */
  constructor(config) {
    super(config);
    this.sqlite = null;
    this.inTransaction = false;
  }

  /**
   * @inheritdoc
   */
  getDriverName() {
    return "sqlite";
  }

  /**
   * @inheritdoc
   */
  async connect() {
    if (this.connected) {
      return;
    }

    try {
      // Lazy load better-sqlite3
      this.sqlite = require("better-sqlite3");

      // Open database
      this.client = new this.sqlite(this.config.database);

      // Enable foreign keys
      this.client.pragma("foreign_keys = ON");

      this.connected = true;
      console.log(`✅ SQLite connected to database: ${this.config.database}`);
    } catch (error) {
      console.error("❌ SQLite connection error:", error.message);
      throw error;
    }
  }

  /**
   * @inheritdoc
   */
  async disconnect() {
    if (this.client) {
      this.client.close();
      this.client = null;
      this.connected = false;
      console.log("🔌 SQLite connection closed");
    }
  }

  /**
   * @inheritdoc
   */
  async query(sql, bindings = []) {
    const client = this.getClient();
    const stmt = client.prepare(sql);

    // Check if it's a SELECT query
    if (sql.trim().toUpperCase().startsWith("SELECT")) {
      return stmt.all(...bindings);
    }

    // For other queries, run and return changes
    const result = stmt.run(...bindings);
    return [
      { changes: result.changes, lastInsertRowid: result.lastInsertRowid },
    ];
  }

  /**
   * @inheritdoc
   */
  async insert(sql, bindings = []) {
    const client = this.getClient();
    const stmt = client.prepare(sql);
    const result = stmt.run(...bindings);
    return result.lastInsertRowid;
  }

  /**
   * @inheritdoc
   */
  async affectingStatement(sql, bindings = []) {
    const client = this.getClient();
    const stmt = client.prepare(sql);
    const result = stmt.run(...bindings);
    return result.changes;
  }

  /**
   * @inheritdoc
   */
  async beginTransaction() {
    const client = this.getClient();
    client.exec("BEGIN TRANSACTION");
    this.inTransaction = true;
    return client;
  }

  /**
   * @inheritdoc
   */
  async commit(transaction) {
    transaction.exec("COMMIT");
    this.inTransaction = false;
  }

  /**
   * @inheritdoc
   */
  async rollback(transaction) {
    transaction.exec("ROLLBACK");
    this.inTransaction = false;
  }
}

module.exports = SQLiteConnection;
