const BaseGrammar = require("./BaseGrammar");

/**
 * SQLServerGrammar
 *
 * SQL Server-specific SQL grammar.
 * Uses square brackets for identifier quoting.
 */
class SQLServerGrammar extends BaseGrammar {
  constructor() {
    super();
    this.parameterIndex = 0;
  }

  /**
   * Reset parameter index
   */
  resetParameterIndex() {
    this.parameterIndex = 0;
  }

  /**
   * @inheritdoc
   */
  getPlaceholder() {
    return `@p${this.parameterIndex++}`;
  }

  /**
   * @inheritdoc
   */
  wrapValue(value) {
    if (value === "*") {
      return value;
    }
    return `[${value}]`;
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
   * Compile the "limit" portion for SQL Server
   * SQL Server uses TOP instead of LIMIT
   * @param {Object} query
   * @param {number} limit
   * @returns {string}
   */
  compileLimit(query, limit) {
    // SQL Server uses OFFSET/FETCH or TOP
    // We'll handle this in compileSelect override
    return "";
  }

  /**
   * Compile columns with TOP for SQL Server
   * @param {Object} query
   * @param {Array} columns
   * @returns {string}
   */
  compileColumns(query, columns) {
    if (query._aggregate) {
      return "";
    }

    const select = query._distinct ? "SELECT DISTINCT" : "SELECT";
    const top = query._limit && !query._offset ? ` TOP ${query._limit}` : "";

    return `${select}${top} ${this.columnize(columns)}`;
  }

  /**
   * Compile the offset portion for SQL Server
   * @param {Object} query
   * @param {number} offset
   * @returns {string}
   */
  compileOffset(query, offset) {
    if (offset === null && query._limit === null) {
      return "";
    }

    // SQL Server requires ORDER BY for OFFSET/FETCH
    if (!query._orders || query._orders.length === 0) {
      return "";
    }

    const offsetValue = offset || 0;
    let sql = `OFFSET ${offsetValue} ROWS`;

    if (query._limit) {
      sql += ` FETCH NEXT ${query._limit} ROWS ONLY`;
    }

    return sql;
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
   * Compile INSERT with OUTPUT for getting inserted ID
   * @param {Object} query
   * @param {Object} values
   * @param {string} idColumn
   * @returns {string}
   */
  compileInsertGetId(query, values, idColumn = "id") {
    this.resetParameterIndex();
    const table = this.wrap(query._from);
    const columns = Object.keys(values);
    const parameters = this.parameterize(Object.values(values));

    return `INSERT INTO ${table} (${this.columnize(
      columns
    )}) OUTPUT INSERTED.${this.wrap(idColumn)} VALUES (${parameters})`;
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
}

module.exports = SQLServerGrammar;
