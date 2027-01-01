import app from "./app.js";
import { env } from "./config/env.js";

import {
    connectDatabase,
    disconnectDatabase,
} from "./config/database.js";

import {
    createServerLifecycle,
} from "./lifecycle/server-lifecycle.js";

const lifecycle = createServerLifecycle({
    app,
    port: env.PORT,
    environment: env.NODE_ENV,
    connectDatabase,
    disconnectDatabase,
});

process.on("SIGINT", () => {
    lifecycle.shutdown("SIGINT");
});

process.on("SIGTERM", () => {
    lifecycle.shutdown("SIGTERM");
});

lifecycle.start().catch(() => {
    process.exit(1);
});
