const BaseGrammar = require("./BaseGrammar");

/**
 * MySQLGrammar
 *
 * MySQL-specific SQL grammar.
 * Uses backticks for identifier quoting.
 */
class MySQLGrammar extends BaseGrammar {
  /**
   * @inheritdoc
   */
  wrapValue(value) {
    if (value === "*") {
      return value;
    }
    return `\`${value}\``;
  }

  /**
   * Compile an INSERT statement with INSERT IGNORE option
   * @param {Object} query
   * @param {Object} values
   * @param {boolean} ignore
   * @returns {string}
   */
  compileInsert(query, values, ignore = false) {
    const table = this.wrap(query._from);
    const columns = Object.keys(values);
    const parameters = this.parameterize(Object.values(values));
    const insertType = ignore ? "INSERT IGNORE" : "INSERT";

    return `${insertType} INTO ${table} (${this.columnize(
      columns
    )}) VALUES (${parameters})`;
  }

  /**
   * Compile LIMIT and OFFSET for MySQL
   * MySQL supports LIMIT with OFFSET syntax directly
   * @param {Object} query
   * @param {number} limit
   * @returns {string}
   */
  compileLimit(query, limit) {
    if (limit === null || limit === undefined) {
      return "";
    }
    return `LIMIT ${parseInt(limit, 10)}`;
  }
}

module.exports = MySQLGrammar;
