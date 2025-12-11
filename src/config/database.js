const { env } = require("../helpers");

/**
 * Database Configuration
 */
module.exports = {
  /*
  |--------------------------------------------------------------------------
  | Default Database Connection Name
  |--------------------------------------------------------------------------
  |
  | Here you may specify which of the database connections below you wish
  | to use as your default connection for all database work.
  |
  */
  default: env("DB_CONNECTION", "mysql"),

  /*
  |--------------------------------------------------------------------------
  | Database Connections
  |--------------------------------------------------------------------------
  |
  | Here are each of the database connections setup for your application.
  | You may add as many connections as you need.
  |
  */
  connections: {
    mysql: {
      driver: "mysql",
      host: env("DB_HOST", "127.0.0.1"),
      port: env("DB_PORT", 3306),
      database: env("DB_DATABASE", "node_app_db"),
      user: env("DB_USERNAME", "root"),
      password: env("DB_PASSWORD", ""),
      charset: "utf8mb4",
      collation: "utf8mb4_unicode_ci",
      pool: {
        min: 0,
        max: 10,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      },
    },

    pgsql: {
      driver: "pgsql",
      host: env("DB_HOST", "127.0.0.1"),
      port: env("DB_PORT", 5432),
      database: env("DB_DATABASE", "node_app_db"),
      user: env("DB_USERNAME", "postgres"),
      password: env("DB_PASSWORD", ""),
      schema: "public",
      pool: {
        min: 0,
        max: 10,
      },
    },

    sqlite: {
      driver: "sqlite",
      database: env("DB_DATABASE", "database.sqlite"),
      // For SQLite, this is the path to the database file
      // Use ':memory:' for in-memory database
    },

    sqlsrv: {
      driver: "sqlsrv",
      host: env("DB_HOST", "localhost"),
      port: env("DB_PORT", 1433),
      database: env("DB_DATABASE", "node_app_db"),
      user: env("DB_USERNAME", "sa"),
      password: env("DB_PASSWORD", ""),
      options: {
        encrypt: true,
        trustServerCertificate: true,
      },
    },
  },
};
