const MySQLGrammar = require("./MySQLGrammar");
const PostgresGrammar = require("./PostgresGrammar");
const SQLiteGrammar = require("./SQLiteGrammar");
const SQLServerGrammar = require("./SQLServerGrammar");

/**
 * GrammarFactory
 *
 * Factory for creating Grammar instances based on driver.
 */
class GrammarFactory {
  /**
   * Supported grammar mapping
   */
  static grammars = {
    mysql: MySQLGrammar,
    pgsql: PostgresGrammar,
    postgres: PostgresGrammar,
    postgresql: PostgresGrammar,
    sqlite: SQLiteGrammar,
    sqlsrv: SQLServerGrammar,
    mssql: SQLServerGrammar,
  };

  /**
   * Create a grammar instance based on driver
   * @param {string} driver - Database driver name
   * @returns {BaseGrammar}
   */
  static create(driver) {
    const GrammarClass = this.grammars[driver.toLowerCase()];

    if (!GrammarClass) {
      throw new Error(`Unsupported grammar for driver: ${driver}`);
    }

    return new GrammarClass();
  }

  /**
   * Register a custom grammar
   * @param {string} driver - Driver name
   * @param {typeof BaseGrammar} grammarClass - Grammar class
   */
  static extend(driver, grammarClass) {
    this.grammars[driver.toLowerCase()] = grammarClass;
  }
}

module.exports = GrammarFactory;
