import { Router } from "express";
import mongoose from "mongoose";

import { env } from "../config/env.js";

const router = Router();

// Liveness Check
const livenessCheck = (req, res) => {
    return res.status(200).json({
        success: true,
        message: "ZENTRIX ERP API is running.",
        data: {
            status: "alive",
            timestamp: new Date().toISOString(),
            environment: env.NODE_ENV,
        },
    });
};

// Readiness Check
const readinessCheck = (req, res) => {
    const isDatabaseConnected = mongoose.connection.readyState === 1;

    const statusCode = isDatabaseConnected ? 200 : 503;

    return res.status(statusCode).json({
        success: isDatabaseConnected,
        message: isDatabaseConnected
            ? "ZENTRIX ERP API is ready."
            : "ZENTRIX ERP API is not ready.",
        data: {
            status: isDatabaseConnected ? "ready" : "unready",
            database: isDatabaseConnected
                ? "connected"
                : "disconnected",
            timestamp: new Date().toISOString(),
            environment: env.NODE_ENV,
        },
    });
};

// Backend-compatible health endpoint
router.get("/", readinessCheck);

// Dedicated liveness endpoint
router.get("/live", livenessCheck);

// Dedicated readiness endpoint
router.get("/ready", readinessCheck);

export default router;
