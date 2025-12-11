const BaseGrammar = require("./BaseGrammar");

/**
 * SQLiteGrammar
 *
 * SQLite-specific SQL grammar.
 * Uses double quotes for identifier quoting.
 */
class SQLiteGrammar extends BaseGrammar {
  /**
   * @inheritdoc
   */
  wrapValue(value) {
    if (value === "*") {
      return value;
    }
    return `"${value}"`;
  }

  /**
   * Compile a TRUNCATE statement
   * SQLite doesn't support TRUNCATE, use DELETE instead
   * @param {Object} query
   * @returns {string}
   */
  compileTruncate(query) {
    return `DELETE FROM ${this.wrap(query._from)}`;
  }

  /**
   * Compile an INSERT OR REPLACE statement
   * SQLite's upsert mechanism
   * @param {Object} query
   * @param {Object} values
   * @returns {string}
   */
  compileInsertOrReplace(query, values) {
    const table = this.wrap(query._from);
    const columns = Object.keys(values);
    const parameters = this.parameterize(Object.values(values));

    return `INSERT OR REPLACE INTO ${table} (${this.columnize(
      columns
    )}) VALUES (${parameters})`;
  }

  /**
   * Compile an INSERT OR IGNORE statement
   * @param {Object} query
   * @param {Object} values
   * @returns {string}
   */
  compileInsertOrIgnore(query, values) {
    const table = this.wrap(query._from);
    const columns = Object.keys(values);
    const parameters = this.parameterize(Object.values(values));

    return `INSERT OR IGNORE INTO ${table} (${this.columnize(
      columns
    )}) VALUES (${parameters})`;
  }
}

module.exports = SQLiteGrammar;
