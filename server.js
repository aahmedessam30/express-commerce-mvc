require("dotenv").config();

const app = require("./src/app");
const { app: config } = require("./src/config");
const { bootstrap } = require("./src/core");

bootstrap(() => {
  app.listen(config.port, () => {
    console.log(
      `[${config.appName}] Server running on http://localhost:${config.port}`
    );
    console.log(`[${config.appName}] Environment: ${config.nodeEnv}`);
  });
});
