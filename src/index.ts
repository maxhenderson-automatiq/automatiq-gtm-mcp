import { createServer } from "node:http";

import { createApp } from "./app/createApp.js";
import { env } from "./infra/config/env.js";
import { logger } from "./infra/logging/logger.js";

const app = createApp();
const server = createServer(app);

server.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "GTM Reporting Assistant listening");
});
