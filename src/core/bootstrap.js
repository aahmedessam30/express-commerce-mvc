const { DB } = require("./database");

/**
 * Bootstrap the application
 * Initializes database connection and runs callback
 * @param {Function} callback - Function to run after bootstrap
 */
async function bootstrap(callback) {
  try {
    // Connect to database
    await DB.connect();

    // Run the callback (start server, etc.)
    if (typeof callback === "function") {
      await callback();
    } else {
      throw new Error("Callback must be a function");
    }

    // Graceful shutdown
    process.on("SIGINT", async () => {
      console.log("\n🛑 Shutting down gracefully...");
      await DB.disconnectAll();
      process.exit(0);
    });

    process.on("SIGTERM", async () => {
      console.log("\n🛑 Shutting down gracefully...");
      await DB.disconnectAll();
      process.exit(0);
    });
  } catch (error) {
    console.error("Failed to start application:", error);
    process.exit(1);
  }
}

module.exports = bootstrap;
