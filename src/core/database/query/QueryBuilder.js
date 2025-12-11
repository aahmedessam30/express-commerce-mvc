const GrammarFactory = require("./GrammarFactory");

/**
 * QueryBuilder
 *
 * Builds SQL queries using a chainable API.
 */
class QueryBuilder {
  /**
   * @param {Object} connection - Database connection instance
   * @param {Object} grammar - SQL grammar instance (optional, auto-detected from connection)
   */
  constructor(connection, grammar = null) {
    this.connection = connection;
    this.grammar = grammar || GrammarFactory.create(connection.getDriverName());

    // Query components
    this._columns = ["*"];
    this._distinct = false;
    this._from = null;
    this._joins = [];
    this._wheres = [];
    this._groups = [];
    this._havings = [];
    this._orders = [];
    this._limit = null;
    this._offset = null;
    this._aggregate = null;
    this._bindings = {
      select: [],
      from: [],
      join: [],
      where: [],
      having: [],
      order: [],
    };
  }

  /**
   * Set the table which the query is targeting
   * @param {string} table
   * @returns {QueryBuilder}
   */
  table(table) {
    this._from = table;
    return this;
  }

  /**
   * Alias for table()
   * @param {string} table
   * @returns {QueryBuilder}
   */
  from(table) {
    return this.table(table);
  }

  /**
   * Set the columns to be selected
   * @param {...string|Array} columns
   * @returns {QueryBuilder}
   */
  select(...columns) {
    // Flatten array arguments
    this._columns = columns.flat();
    return this;
  }

  /**
   * Add columns to the select clause
   * @param {...string|Array} columns
   * @returns {QueryBuilder}
   */
  addSelect(...columns) {
    if (this._columns[0] === "*") {
      this._columns = [];
    }
    this._columns.push(...columns.flat());
    return this;
  }

  /**
   * Force the query to return distinct results
   * @returns {QueryBuilder}
   */
  distinct() {
    this._distinct = true;
    return this;
  }

  // ==================== WHERE CLAUSES ====================

  /**
   * Add a basic where clause
   * @param {string|Function} column
   * @param {string} operator
   * @param {*} value
   * @param {string} boolean
   * @returns {QueryBuilder}
   */
  where(column, operator = null, value = null, boolean = "and") {
    // Handle (column, value) shorthand
    if (value === null && operator !== null) {
      value = operator;
      operator = "=";
    }

    this._wheres.push({
      type: "basic",
      column,
      operator,
      value,
      boolean,
    });

    this._bindings.where.push(value);
    return this;
  }

  /**
   * Add an "or where" clause
   * @param {string} column
   * @param {string} operator
   * @param {*} value
   * @returns {QueryBuilder}
   */
  orWhere(column, operator = null, value = null) {
    return this.where(column, operator, value, "or");
  }

  /**
   * Add a "where in" clause
   * @param {string} column
   * @param {Array} values
   * @param {string} boolean
   * @param {boolean} not
   * @returns {QueryBuilder}
   */
  whereIn(column, values, boolean = "and", not = false) {
    this._wheres.push({
      type: not ? "notIn" : "in",
      column,
      values,
      boolean,
    });

    this._bindings.where.push(...values);
    return this;
  }

  /**
   * Add a "where not in" clause
   * @param {string} column
   * @param {Array} values
   * @returns {QueryBuilder}
   */
  whereNotIn(column, values) {
    return this.whereIn(column, values, "and", true);
  }

  /**
   * Add a "where null" clause
   * @param {string} column
   * @param {string} boolean
   * @param {boolean} not
   * @returns {QueryBuilder}
   */
  whereNull(column, boolean = "and", not = false) {
    this._wheres.push({
      type: not ? "notNull" : "null",
      column,
      boolean,
    });
    return this;
  }

  /**
   * Add a "where not null" clause
   * @param {string} column
   * @returns {QueryBuilder}
   */
  whereNotNull(column) {
    return this.whereNull(column, "and", true);
  }

  /**
   * Add a "where between" clause
   * @param {string} column
   * @param {Array} values - [min, max]
   * @param {string} boolean
   * @returns {QueryBuilder}
   */
  whereBetween(column, values, boolean = "and") {
    this._wheres.push({
      type: "between",
      column,
      boolean,
    });

    this._bindings.where.push(values[0], values[1]);
    return this;
  }

  /**
   * Add a raw where clause
   * @param {string} sql
   * @param {Array} bindings
   * @param {string} boolean
   * @returns {QueryBuilder}
   */
  whereRaw(sql, bindings = [], boolean = "and") {
    this._wheres.push({
      type: "raw",
      sql,
      boolean,
    });

    this._bindings.where.push(...bindings);
    return this;
  }

  // ==================== JOINS ====================

  /**
   * Add a join clause
   * @param {string} table
   * @param {string} first
   * @param {string} operator
   * @param {string} second
   * @param {string} type
   * @returns {QueryBuilder}
   */
  join(table, first, operator = null, second = null, type = "inner") {
    this._joins.push({
      table,
      first,
      operator,
      second,
      type,
    });
    return this;
  }

  /**
   * Add a left join clause
   * @param {string} table
   * @param {string} first
   * @param {string} operator
   * @param {string} second
   * @returns {QueryBuilder}
   */
  leftJoin(table, first, operator = null, second = null) {
    return this.join(table, first, operator, second, "left");
  }

  /**
   * Add a right join clause
   * @param {string} table
   * @param {string} first
   * @param {string} operator
   * @param {string} second
   * @returns {QueryBuilder}
   */
  rightJoin(table, first, operator = null, second = null) {
    return this.join(table, first, operator, second, "right");
  }

  /**
   * Add a cross join clause
   * @param {string} table
   * @returns {QueryBuilder}
   */
  crossJoin(table) {
    this._joins.push({
      table,
      type: "cross",
    });
    return this;
  }

  // ==================== ORDERING & GROUPING ====================

  /**
   * Add an "order by" clause
   * @param {string} column
   * @param {string} direction
   * @returns {QueryBuilder}
   */
  orderBy(column, direction = "asc") {
    this._orders.push({
      column,
      direction: direction.toLowerCase() === "desc" ? "desc" : "asc",
    });
    return this;
  }

  /**
   * Add a descending "order by" clause
   * @param {string} column
   * @returns {QueryBuilder}
   */
  orderByDesc(column) {
    return this.orderBy(column, "desc");
  }

  /**
   * Order by latest (created_at desc)
   * @param {string} column
   * @returns {QueryBuilder}
   */
  latest(column = "created_at") {
    return this.orderBy(column, "desc");
  }

  /**
   * Order by oldest (created_at asc)
   * @param {string} column
   * @returns {QueryBuilder}
   */
  oldest(column = "created_at") {
    return this.orderBy(column, "asc");
  }

  /**
   * Add a "group by" clause
   * @param {...string} columns
   * @returns {QueryBuilder}
   */
  groupBy(...columns) {
    this._groups.push(...columns.flat());
    return this;
  }

  /**
   * Add a "having" clause
   * @param {string} column
   * @param {string} operator
   * @param {*} value
   * @returns {QueryBuilder}
   */
  having(column, operator = null, value = null) {
    if (value === null) {
      value = operator;
      operator = "=";
    }

    this._havings.push({
      column,
      operator,
      value,
    });

    this._bindings.having.push(value);
    return this;
  }

  // ==================== LIMIT & OFFSET ====================

  /**
   * Set the "limit" value
   * @param {number} limit
   * @returns {QueryBuilder}
   */
  limit(limit) {
    this._limit = Math.max(0, parseInt(limit, 10));
    return this;
  }

  /**
   * Alias for limit()
   * @param {number} value
   * @returns {QueryBuilder}
   */
  take(value) {
    return this.limit(value);
  }

  /**
   * Set the "offset" value
   * @param {number} offset
   * @returns {QueryBuilder}
   */
  offset(offset) {
    this._offset = Math.max(0, parseInt(offset, 10));
    return this;
  }

  /**
   * Alias for offset()
   * @param {number} value
   * @returns {QueryBuilder}
   */
  skip(value) {
    return this.offset(value);
  }

  /**
   * Set limit and offset for pagination
   * @param {number} page
   * @param {number} perPage
   * @returns {QueryBuilder}
   */
  forPage(page, perPage = 15) {
    return this.offset((page - 1) * perPage).limit(perPage);
  }

  // ==================== AGGREGATES ====================

  /**
   * Retrieve the count of the query
   * @param {string} column
   * @returns {Promise<number>}
   */
  async count(column = "*") {
    return this._aggregate("count", column);
  }

  /**
   * Retrieve the maximum value
   * @param {string} column
   * @returns {Promise<number>}
   */
  async max(column) {
    return this._aggregate("max", column);
  }

  /**
   * Retrieve the minimum value
   * @param {string} column
   * @returns {Promise<number>}
   */
  async min(column) {
    return this._aggregate("min", column);
  }

  /**
   * Retrieve the sum
   * @param {string} column
   * @returns {Promise<number>}
   */
  async sum(column) {
    return this._aggregate("sum", column);
  }

  /**
   * Retrieve the average
   * @param {string} column
   * @returns {Promise<number>}
   */
  async avg(column) {
    return this._aggregate("avg", column);
  }

  /**
   * Execute an aggregate function
   * @param {string} fn
   * @param {string} column
   * @returns {Promise<number>}
   * @private
   */
  async _aggregate(fn, column) {
    const cloned = this._clone();
    cloned._aggregate = { function: fn, column };
    cloned._orders = []; // Aggregates don't need order by
    cloned._limit = null;
    cloned._offset = null;

    const sql = cloned.grammar.compileSelect(cloned);
    const bindings = cloned._getBindings();
    const results = await cloned.connection.query(sql, bindings);

    return results[0]?.aggregate ?? 0;
  }

  // ==================== EXECUTION ====================

  /**
   * Execute the query and get all results
   * @returns {Promise<Array>}
   */
  async get() {
    const sql = this.grammar.compileSelect(this);
    const bindings = this._getBindings();
    return this.connection.query(sql, bindings);
  }

  /**
   * Execute the query and get the first result
   * @returns {Promise<Object|null>}
   */
  async first() {
    const results = await this.limit(1).get();
    return results[0] || null;
  }

  /**
   * Find a record by its primary key
   * @param {*} id
   * @param {string} column
   * @returns {Promise<Object|null>}
   */
  async find(id, column = "id") {
    return this.where(column, "=", id).first();
  }

  /**
   * Get a single column's value from the first result
   * @param {string} column
   * @returns {Promise<*>}
   */
  async value(column) {
    const result = await this.select(column).first();
    return result ? result[column] : null;
  }

  /**
   * Get an array of values for a single column
   * @param {string} column
   * @param {string} key
   * @returns {Promise<Array|Object>}
   */
  async pluck(column, key = null) {
    const columns = key ? [column, key] : [column];
    const results = await this.select(...columns).get();

    if (key) {
      return results.reduce((acc, row) => {
        acc[row[key]] = row[column];
        return acc;
      }, {});
    }

    return results.map((row) => row[column]);
  }

  /**
   * Determine if any rows exist for the query
   * @returns {Promise<boolean>}
   */
  async exists() {
    const count = await this.count();
    return count > 0;
  }

  /**
   * Determine if no rows exist for the query
   * @returns {Promise<boolean>}
   */
  async doesntExist() {
    return !(await this.exists());
  }

  // ==================== INSERT / UPDATE / DELETE ====================

  /**
   * Insert a new record
   * @param {Object|Array} values
   * @returns {Promise<boolean>}
   */
  async insert(values) {
    // Clean and prepare values
    const cleanValues = this._prepareValues(values);

    if (Array.isArray(cleanValues)) {
      // Batch insert
      const sql = this.grammar.compileInsertBatch(this, cleanValues);
      const bindings = cleanValues.flatMap((record) => Object.values(record));
      await this.connection.affectingStatement(sql, bindings);
      return true;
    }

    const sql = this.grammar.compileInsert(this, cleanValues);
    const bindings = Object.values(cleanValues);
    await this.connection.affectingStatement(sql, bindings);
    return true;
  }

  /**
   * Insert a record and get the ID
   * @param {Object} values
   * @returns {Promise<number>}
   */
  async insertGetId(values) {
    // Clean and prepare values
    const cleanValues = this._prepareValues(values);

    const sql = this.grammar.compileInsert(this, cleanValues);
    const bindings = Object.values(cleanValues);
    return this.connection.insert(sql, bindings);
  }

  /**
   * Prepare values for insert/update
   * - Removes null/undefined id
   * - Converts objects/arrays to JSON strings
   * - Converts ISO datetime strings to MySQL format
   * @param {Object|Array} values
   * @returns {Object|Array}
   * @private
   */
  _prepareValues(values) {
    if (Array.isArray(values)) {
      return values.map((v) => this._prepareValues(v));
    }

    const cleaned = {};
    for (const [key, value] of Object.entries(values)) {
      // Skip null id (auto-increment)
      if (key === "id" && (value === null || value === undefined)) {
        continue;
      }

      // Convert Date objects to MySQL format
      if (value instanceof Date) {
        cleaned[key] = this._formatDateTime(value);
      }
      // Convert ISO datetime strings to MySQL format
      else if (typeof value === "string" && this._isISODateString(value)) {
        cleaned[key] = this._formatDateTime(new Date(value));
      }
      // Convert objects/arrays to JSON strings
      else if (value !== null && typeof value === "object") {
        cleaned[key] = JSON.stringify(value);
      } else {
        cleaned[key] = value;
      }
    }
    return cleaned;
  }

  /**
   * Check if a string is an ISO 8601 date string
   * @param {string} str
   * @returns {boolean}
   * @private
   */
  _isISODateString(str) {
    // Match ISO 8601 format: 2025-12-10T18:36:47.565Z
    return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(str);
  }

  /**
   * Format a Date object to MySQL DATETIME format
   * @param {Date} date
   * @returns {string}
   * @private
   */
  _formatDateTime(date) {
    return date.toISOString().slice(0, 19).replace("T", " ");
  }

  /**
   * Update records in the database
   * @param {Object} values
   * @returns {Promise<number>} Affected rows
   */
  async update(values) {
    // Clean and prepare values
    const cleanValues = this._prepareValues(values);

    const sql = this.grammar.compileUpdate(this, cleanValues);
    const bindings = [...Object.values(cleanValues), ...this._bindings.where];
    return this.connection.affectingStatement(sql, bindings);
  }

  /**
   * Increment a column's value
   * @param {string} column
   * @param {number} amount
   * @param {Object} extra
   * @returns {Promise<number>}
   */
  async increment(column, amount = 1, extra = {}) {
    const wrapped = this.grammar.wrap(column);
    const values = { ...extra };

    // Build raw expression for increment
    const sql = this.grammar.compileUpdate(this, values);
    const incrementSql = sql.replace(
      "SET",
      `SET ${wrapped} = ${wrapped} + ${amount}${
        Object.keys(extra).length ? "," : ""
      }`
    );

    const bindings = [...Object.values(extra), ...this._bindings.where];
    return this.connection.affectingStatement(incrementSql, bindings);
  }

  /**
   * Decrement a column's value
   * @param {string} column
   * @param {number} amount
   * @param {Object} extra
   * @returns {Promise<number>}
   */
  async decrement(column, amount = 1, extra = {}) {
    return this.increment(column, -amount, extra);
  }

  /**
   * Delete records from the database
   * @returns {Promise<number>} Affected rows
   */
  async delete() {
    const sql = this.grammar.compileDelete(this);
    const bindings = this._bindings.where;
    return this.connection.affectingStatement(sql, bindings);
  }

  /**
   * Truncate the table
   * @returns {Promise<void>}
   */
  async truncate() {
    const sql = this.grammar.compileTruncate(this);
    await this.connection.query(sql);
  }

  // ==================== RAW QUERIES ====================

  /**
   * Execute a raw SQL query
   * @param {string} sql
   * @param {Array} bindings
   * @returns {Promise<Array>}
   */
  async raw(sql, bindings = []) {
    return this.connection.query(sql, bindings);
  }

  // ==================== HELPER METHODS ====================

  /**
   * Get all bindings for the query
   * @returns {Array}
   * @private
   */
  _getBindings() {
    return [
      ...this._bindings.select,
      ...this._bindings.from,
      ...this._bindings.join,
      ...this._bindings.where,
      ...this._bindings.having,
      ...this._bindings.order,
    ];
  }

  /**
   * Clone the query builder
   * @returns {QueryBuilder}
   * @private
   */
  _clone() {
    const cloned = new QueryBuilder(this.connection, this.grammar);
    cloned._columns = [...this._columns];
    cloned._distinct = this._distinct;
    cloned._from = this._from;
    cloned._joins = [...this._joins];
    cloned._wheres = [...this._wheres];
    cloned._groups = [...this._groups];
    cloned._havings = [...this._havings];
    cloned._orders = [...this._orders];
    cloned._limit = this._limit;
    cloned._offset = this._offset;
    cloned._bindings = {
      select: [...this._bindings.select],
      from: [...this._bindings.from],
      join: [...this._bindings.join],
      where: [...this._bindings.where],
      having: [...this._bindings.having],
      order: [...this._bindings.order],
    };
    return cloned;
  }

  /**
   * Get the SQL representation of the query
   * @returns {string}
   */
  toSql() {
    return this.grammar.compileSelect(this);
  }

  /**
   * Dump the query for debugging
   * @returns {Object}
   */
  dump() {
    return {
      sql: this.toSql(),
      bindings: this._getBindings(),
    };
  }
}

module.exports = QueryBuilder;
