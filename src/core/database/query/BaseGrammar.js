/**
 * BaseGrammar
 *
 * Abstract base class for SQL grammar.
 * Handles compiling query builder components into SQL strings.
 *
 * @abstract
 */
class BaseGrammar {
  constructor() {
    if (new.target === BaseGrammar) {
      throw new Error(
        "BaseGrammar is abstract and cannot be instantiated directly"
      );
    }

    /**
     * The components that make up a select clause
     */
    this.selectComponents = [
      "aggregate",
      "columns",
      "from",
      "joins",
      "wheres",
      "groups",
      "havings",
      "orders",
      "limit",
      "offset",
    ];
  }

  /**
   * Get the parameter placeholder
   * @returns {string}
   */
  getPlaceholder() {
    return "?";
  }

  /**
   * Wrap a value in keyword identifiers
   * @param {string} value
   * @returns {string}
   */
  wrap(value) {
    if (value === "*") {
      return value;
    }

    // Handle table.column notation
    if (value.includes(".")) {
      return value
        .split(".")
        .map((segment) => this.wrapValue(segment))
        .join(".");
    }

    return this.wrapValue(value);
  }

  /**
   * Wrap a single value in keyword identifiers
   * @param {string} value
   * @returns {string}
   */
  wrapValue(value) {
    if (value === "*") {
      return value;
    }
    return `"${value}"`;
  }

  /**
   * Wrap an array of values
   * @param {Array} values
   * @returns {string}
   */
  columnize(values) {
    return values.map((value) => this.wrap(value)).join(", ");
  }

  /**
   * Create parameter placeholders for an array
   * @param {Array} values
   * @returns {string}
   */
  parameterize(values) {
    return values.map(() => this.getPlaceholder()).join(", ");
  }

  /**
   * Compile a SELECT query
   * @param {Object} query - Query builder instance
   * @returns {string}
   */
  compileSelect(query) {
    // If there's an aggregate and no columns, we only want the aggregate
    if (query._aggregate && query._columns.length === 0) {
      query._columns = ["*"];
    }

    const sql = this.selectComponents
      .map((component) => {
        const method = `compile${this._capitalize(component)}`;
        if (
          typeof this[method] === "function" &&
          query[`_${component}`] !== undefined
        ) {
          const result = this[method](query, query[`_${component}`]);
          return result;
        }
        return null;
      })
      .filter((segment) => segment !== null && segment !== "")
      .join(" ");

    return sql.trim();
  }

  /**
   * Compile the "select" portion
   * @param {Object} query
   * @param {Array} columns
   * @returns {string}
   */
  compileColumns(query, columns) {
    // If there's an aggregate, don't compile columns
    if (query._aggregate) {
      return "";
    }

    const select = query._distinct ? "SELECT DISTINCT" : "SELECT";
    return `${select} ${this.columnize(columns)}`;
  }

  /**
   * Compile the "from" portion
   * @param {Object} query
   * @param {string} table
   * @returns {string}
   */
  compileFrom(query, table) {
    return `FROM ${this.wrap(table)}`;
  }

  /**
   * Compile the "join" portions
   * @param {Object} query
   * @param {Array} joins
   * @returns {string}
   */
  compileJoins(query, joins) {
    return joins
      .map((join) => {
        const table = this.wrap(join.table);
        const conditions = `${this.wrap(join.first)} ${
          join.operator
        } ${this.wrap(join.second)}`;
        return `${join.type.toUpperCase()} JOIN ${table} ON ${conditions}`;
      })
      .join(" ");
  }

  /**
   * Compile the "where" portions
   * @param {Object} query
   * @param {Array} wheres
   * @returns {string}
   */
  compileWheres(query, wheres) {
    if (wheres.length === 0) {
      return "";
    }

    const sql = wheres
      .map((where, index) => {
        const compiled = this.compileWhere(where);
        return index === 0
          ? compiled
          : `${where.boolean.toUpperCase()} ${compiled}`;
      })
      .join(" ");

    return `WHERE ${sql}`;
  }

  /**
   * Compile a single where clause
   * @param {Object} where
   * @returns {string}
   */
  compileWhere(where) {
    switch (where.type) {
      case "basic":
        return `${this.wrap(where.column)} ${
          where.operator
        } ${this.getPlaceholder()}`;

      case "in":
        const placeholders = this.parameterize(where.values);
        return `${this.wrap(where.column)} IN (${placeholders})`;

      case "notIn":
        const notPlaceholders = this.parameterize(where.values);
        return `${this.wrap(where.column)} NOT IN (${notPlaceholders})`;

      case "null":
        return `${this.wrap(where.column)} IS NULL`;

      case "notNull":
        return `${this.wrap(where.column)} IS NOT NULL`;

      case "between":
        return `${this.wrap(
          where.column
        )} BETWEEN ${this.getPlaceholder()} AND ${this.getPlaceholder()}`;

      case "raw":
        return where.sql;

      default:
        throw new Error(`Unknown where type: ${where.type}`);
    }
  }

  /**
   * Compile the "group by" portions
   * @param {Object} query
   * @param {Array} groups
   * @returns {string}
   */
  compileGroups(query, groups) {
    if (!groups || groups.length === 0) {
      return "";
    }
    return `GROUP BY ${this.columnize(groups)}`;
  }

  /**
   * Compile the "having" portions
   * @param {Object} query
   * @param {Array} havings
   * @returns {string}
   */
  compileHavings(query, havings) {
    if (!havings || havings.length === 0) {
      return "";
    }

    const sql = havings
      .map((having) => {
        return `${this.wrap(having.column)} ${
          having.operator
        } ${this.getPlaceholder()}`;
      })
      .join(" AND ");

    return `HAVING ${sql}`;
  }

  /**
   * Compile the "order by" portions
   * @param {Object} query
   * @param {Array} orders
   * @returns {string}
   */
  compileOrders(query, orders) {
    if (orders.length === 0) {
      return "";
    }

    const compiled = orders
      .map(
        (order) => `${this.wrap(order.column)} ${order.direction.toUpperCase()}`
      )
      .join(", ");

    return `ORDER BY ${compiled}`;
  }

  /**
   * Compile the "limit" portion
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

  /**
   * Compile the "offset" portion
   * @param {Object} query
   * @param {number} offset
   * @returns {string}
   */
  compileOffset(query, offset) {
    if (offset === null || offset === undefined) {
      return "";
    }
    return `OFFSET ${parseInt(offset, 10)}`;
  }

  /**
   * Compile an aggregate select clause
   * @param {Object} query
   * @param {Object} aggregate
   * @returns {string}
   */
  compileAggregate(query, aggregate) {
    if (!aggregate) {
      return "";
    }

    const column = aggregate.column === "*" ? "*" : this.wrap(aggregate.column);
    return `SELECT ${aggregate.function.toUpperCase()}(${column}) AS aggregate`;
  }

  /**
   * Compile an INSERT statement
   * @param {Object} query
   * @param {Object} values
   * @returns {string}
   */
  compileInsert(query, values) {
    const table = this.wrap(query._from);
    const columns = Object.keys(values);
    const parameters = this.parameterize(Object.values(values));

    return `INSERT INTO ${table} (${this.columnize(
      columns
    )}) VALUES (${parameters})`;
  }

  /**
   * Compile a batch INSERT statement
   * @param {Object} query
   * @param {Array} records
   * @returns {string}
   */
  compileInsertBatch(query, records) {
    const table = this.wrap(query._from);
    const columns = Object.keys(records[0]);

    const values = records
      .map((record) => `(${this.parameterize(Object.values(record))})`)
      .join(", ");

    return `INSERT INTO ${table} (${this.columnize(columns)}) VALUES ${values}`;
  }

  /**
   * Compile an UPDATE statement
   * @param {Object} query
   * @param {Object} values
   * @returns {string}
   */
  compileUpdate(query, values) {
    const table = this.wrap(query._from);

    const columns = Object.keys(values)
      .map((key) => `${this.wrap(key)} = ${this.getPlaceholder()}`)
      .join(", ");

    const where = this.compileWheres(query, query._wheres);

    return `UPDATE ${table} SET ${columns} ${where}`.trim();
  }

  /**
   * Compile a DELETE statement
   * @param {Object} query
   * @returns {string}
   */
  compileDelete(query) {
    const table = this.wrap(query._from);
    const where = this.compileWheres(query, query._wheres);

    return `DELETE FROM ${table} ${where}`.trim();
  }

  /**
   * Compile a TRUNCATE statement
   * @param {Object} query
   * @returns {string}
   */
  compileTruncate(query) {
    return `TRUNCATE TABLE ${this.wrap(query._from)}`;
  }

  /**
   * Capitalize first letter
   * @param {string} str
   * @returns {string}
   * @private
   */
  _capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}

module.exports = BaseGrammar;
