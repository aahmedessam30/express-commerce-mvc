const BaseGrammar = require("./BaseGrammar");

/**
 * PostgresGrammar
 *
 * PostgreSQL-specific SQL grammar.
 * Uses double quotes for identifier quoting and $1, $2 for placeholders.
 */
class PostgresGrammar extends BaseGrammar {
  constructor() {
    super();
    this.parameterIndex = 0;
  }

  /**
   * Reset parameter index (call before each query compilation)
   */
  resetParameterIndex() {
    this.parameterIndex = 0;
  }

  /**
   * @inheritdoc
   */
  getPlaceholder() {
    return `$${++this.parameterIndex}`;
  }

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
   * Compile a SELECT query
   * @param {Object} query
   * @returns {string}
   */
  compileSelect(query) {
    this.resetParameterIndex();
    return super.compileSelect(query);
  }

  /**
   * Compile an INSERT statement
   * @param {Object} query
   * @param {Object} values
   * @returns {string}
   */
  compileInsert(query, values) {
    this.resetParameterIndex();
    return super.compileInsert(query, values);
  }

  /**
   * Compile an UPDATE statement
   * @param {Object} query
   * @param {Object} values
   * @returns {string}
   */
  compileUpdate(query, values) {
    this.resetParameterIndex();
    return super.compileUpdate(query, values);
  }

  /**
   * Compile a DELETE statement
   * @param {Object} query
   * @returns {string}
   */
  compileDelete(query) {
    this.resetParameterIndex();
    return super.compileDelete(query);
  }

  /**
   * Compile INSERT with RETURNING clause
   * @param {Object} query
   * @param {Object} values
   * @param {string} returning
   * @returns {string}
   */
  compileInsertGetId(query, values, returning = "id") {
    return `${this.compileInsert(query, values)} RETURNING ${this.wrap(
      returning
    )}`;
  }

  /**
   * Compile a TRUNCATE statement
   * PostgreSQL supports RESTART IDENTITY option
   * @param {Object} query
   * @returns {string}
   */
  compileTruncate(query) {
    return `TRUNCATE TABLE ${this.wrap(query._from)} RESTART IDENTITY`;
  }
}

module.exports = PostgresGrammar;
