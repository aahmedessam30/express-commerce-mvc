/**
 * Database Module
 *
 * Supports MySQL, PostgreSQL, SQLite, and SQL Server.
 */

// Core
const DB = require("./DB");
const DatabaseManager = require("./DatabaseManager");

// Connections
const {
  BaseConnection,
  MySQLConnection,
  PostgresConnection,
  SQLiteConnection,
  SQLServerConnection,
  ConnectionFactory,
} = require("./connections");

// Query Builder & Grammars
const {
  BaseGrammar,
  MySQLGrammar,
  PostgresGrammar,
  SQLiteGrammar,
  SQLServerGrammar,
  GrammarFactory,
  QueryBuilder,
} = require("./query");

module.exports = {
  // Main exports (most commonly used)
  DB,
  DatabaseManager,
  QueryBuilder,

  // Connections
  BaseConnection,
  MySQLConnection,
  PostgresConnection,
  SQLiteConnection,
  SQLServerConnection,
  ConnectionFactory,

  // Grammars
  BaseGrammar,
  MySQLGrammar,
  PostgresGrammar,
  SQLiteGrammar,
  SQLServerGrammar,
  GrammarFactory,

  // Convenience methods (proxied from DB facade)
  connect: () => DB.connect(),
  disconnect: (name) => DB.disconnect(name),
  disconnectAll: () => DB.disconnectAll(),
  table: (table) => DB.table(table),
  raw: (sql, bindings) => DB.raw(sql, bindings),
  transaction: (callback) => DB.transaction(callback),
};
