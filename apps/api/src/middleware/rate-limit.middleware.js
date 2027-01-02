import { rateLimit } from "express-rate-limit";

export const createRateLimiter = ({
    windowMs = 15 * 60 * 1000,
    limit = 100,
} = {}) => {
    return rateLimit({
        windowMs,
        limit,

        standardHeaders: true,
        legacyHeaders: false,

        // Exclude health-check endpoints from rate limiting
        skip: (req) => {
            return (
                req.path === "/v1/health" ||
                req.path.startsWith("/v1/health")
            );
        },

        handler: (req, res) => {
            return res.status(429).json({
                success: false,
                message: "Too many requests. Please try again later.",
            });
        },
    });
};

// Global API rate limiter
export const apiRateLimiter = createRateLimiter();
