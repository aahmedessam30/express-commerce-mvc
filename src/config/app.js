const { env } = require("../helpers");

/**
 * Application configuration
 */
module.exports = {
  // Environment
  nodeEnv: env("NODE_ENV", "development"),
  isDev: env("NODE_ENV", "development") !== "production",
  isProd: env("NODE_ENV") === "production",

  // Server
  port: env("PORT", 3000),
  appName: env("APP_NAME", "first-app"),
};
