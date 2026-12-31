import { env } from '../config/env.js';
import ApiError from '../utils/api-error.js';

export const notFoundHandler = (req, res, next) => {
    const error = new ApiError(
        `Route not found: ${req.method} ${req.originalUrl}`,
        404,
    );

    next(error);
};

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const isOperationalError = err instanceof ApiError;

    const statusCode = isOperationalError
        ? err.statusCode
        : 500;

    const message = isOperationalError
        ? err.message
        : 'Internal server error';

    if (!isOperationalError) {
        console.error(err);
    }

    return res.status(statusCode).json({
        success: false,
        message,

        ...(isOperationalError && err.details !== undefined
            ? { errors: err.details }
            : {}),

        ...(env.NODE_ENV === 'development' && statusCode >= 500
            ? { stack: err.stack }
            : {}),
    });
};
