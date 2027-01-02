import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";
import apiRoutes from "./routes/index.js";

import {
    notFoundHandler,
    errorHandler,
} from "./middleware/error.middleware.js";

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

// Request parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// API routes
app.use("/api/v1", apiRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;