const app = require("./app");
const env = require("./config/env");
const connectDb = require("./config/db");

async function start() {
  try {
    await connectDb(env.mongoUri);
    app.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

start();
