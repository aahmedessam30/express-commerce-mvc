const path = require("path");

/**
 * Application paths configuration
 */
module.exports = {
  // Root directory of the project
  root: path.join(__dirname, "..", ".."),

  // Source directory
  src: path.join(__dirname, ".."),

  // Data storage directory
  data: path.join(__dirname, "..", "..", "data"),

  // Views directory (inside src)
  views: path.join(__dirname, "..", "views"),

  // Public directory
  public: path.join(__dirname, "..", "..", "public"),
};
