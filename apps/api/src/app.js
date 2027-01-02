import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";

import {
    requestParsingMiddleware,
} from "./middleware/request-parsing.middleware.js";

import {
    notFoundHandler,
    errorHandler,
} from "./middleware/error.middleware.js";

import { apiRateLimiter } from "./middleware/rate-limit.middleware.js";

import apiRoutes from "./routes/index.js";

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) {
                return callback(null, false);
            }

            if (origin === env.CLIENT_URL) {
                return callback(null, true);
            }
            return callback(null, false);
        },

        credentials: true,

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS",
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization",
        ],

        maxAge: 600,
        optionsSuccessStatus: 204,
    }),
);

// Request parsing and cookie parsing
app.use(...requestParsingMiddleware);

// Global API rate limiting
app.use("/api", apiRateLimiter);

// API routes
app.use("/api/v1", apiRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;