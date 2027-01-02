import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        env: {
            NODE_ENV: "test",
            PORT: "5000",
            CLIENT_URL: "http://localhost:5173",
            MONGODB_URI: "mongodb://127.0.0.1:27017/zentrix_erp_test",
            JWT_ACCESS_TOKEN_SECRET: "a".repeat(64),
        },
    },
});
