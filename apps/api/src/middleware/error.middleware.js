import { env } from '../config/env.js';
import ApiError from '../utils/api-error.js';

const parserErrors = {
    "entity.parse.failed": {
        statusCode: 400,
        message: "Invalid JSON payload.",
    },

    "entity.too.large": {
        statusCode: 413,
        message: "Request payload is too large.",
    },

    "request.aborted": {
        statusCode: 400,
        message: "Request was aborted.",
    },

    "request.size.invalid": {
        statusCode: 400,
        message: "Invalid request size.",
    },

    "parameters.too.many": {
        statusCode: 413,
        message: "Too many form parameters.",
    },

    "encoding.unsupported": {
        statusCode: 415,
        message: "Unsupported content encoding.",
    },

    "charset.unsupported": {
        statusCode: 415,
        message: "Unsupported character encoding.",
    },
};

export const notFoundHandler = (req, res, next) => {
    next(
        new ApiError(
            `Route not found: ${req.method} ${req.originalUrl}`,
            404,
        ),
    );
};

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const parserError = parserErrors[err.type];

    const isOperationalError = err instanceof ApiError;

    const statusCode = parserError
        ? parserError.statusCode
        : isOperationalError
            ? err.statusCode
            : 500;

    const message = parserError
        ? parserError.message
        : isOperationalError
            ? err.message
            : "Internal server error";

    if (!isOperationalError && !parserError) {
        console.error(err);
    }

    return res.status(statusCode).json({
        success: false,
        message,

        ...(isOperationalError && err.details !== undefined
            ? { errors: err.details }
            : {}),

        ...(env.NODE_ENV === "development" && statusCode >= 500
            ? { stack: err.stack }
            : {}),
    });
};
