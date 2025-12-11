/**
 * Get environment variable value
 * @param {string} key - Environment variable name
 * @param {*} defaultValue - Default value if not set
 * @returns {*}
 */
function env(key, defaultValue = undefined) {
  const value = process.env[key];

  if (value === undefined) {
    return defaultValue;
  }

  // Convert string values to appropriate types
  switch (value.toLowerCase()) {
    case "true":
    case "(true)":
      return true;
    case "false":
    case "(false)":
      return false;
    case "null":
    case "(null)":
      return null;
    case "empty":
    case "(empty)":
      return "";
  }

  // Try to parse as number
  if (/^-?\d+$/.test(value)) {
    return parseInt(value, 10);
  }
  if (/^-?\d+\.\d+$/.test(value)) {
    return parseFloat(value);
  }

  return value;
}

// Config cache (loaded once)
let configCache = null;

/**
 * Load all config files
 * @private
 */
function loadConfig() {
  if (configCache) return configCache;

  configCache = {
    app: require("../config/app"),
    paths: require("../config/paths"),
    database: require("../config/database"),
  };

  return configCache;
}

/**
 * Get configuration value using dot notation
 * @param {string} key - Config key in dot notation (e.g., 'app.port', 'paths.data')
 * @param {*} defaultValue - Default value if not found
 * @returns {*}
 */
function config(key, defaultValue = undefined) {
  const configs = loadConfig();

  if (!key) {
    return configs;
  }

  const keys = key.split(".");
  let value = configs;

  for (const k of keys) {
    if (value === undefined || value === null || typeof value !== "object") {
      return defaultValue;
    }
    value = value[k];
  }

  return value !== undefined ? value : defaultValue;
}

/**
 * Set configuration value at runtime
 * @param {string} key - Config key in dot notation
 * @param {*} value - Value to set
 */
config.set = function (key, value) {
  const configs = loadConfig();
  const keys = key.split(".");
  const lastKey = keys.pop();
  let target = configs;

  for (const k of keys) {
    if (!(k in target)) {
      target[k] = {};
    }
    target = target[k];
  }

  target[lastKey] = value;
};

/**
 * Check if configuration key exists
 * @param {string} key - Config key in dot notation
 * @returns {boolean}
 */
config.has = function (key) {
  return config(key) !== undefined;
};

/**
 * Check if running in production
 * @returns {boolean}
 */
function isProduction() {
  return env("NODE_ENV") === "production";
}

/**
 * Check if running in development
 * @returns {boolean}
 */
function isDevelopment() {
  return env("NODE_ENV") !== "production";
}

/**
 * Get base path (project root)
 * @param {...string} segments - Path segments to join
 * @returns {string}
 */
function basePath(...segments) {
  const path = require("path");
  return path.join(config("paths.root"), ...segments);
}

/**
 * Get storage/data path
 * @param {...string} segments - Path segments to join
 * @returns {string}
 */
function storagePath(...segments) {
  const path = require("path");
  return path.join(config("paths.data"), ...segments);
}

module.exports = {
  env,
  config,
  isProduction,
  isDevelopment,
  basePath,
  storagePath,
};
