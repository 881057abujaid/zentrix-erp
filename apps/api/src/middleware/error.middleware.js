export const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
};

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const statusCode = err.statusCode || err.status || 500;

    const message = statusCode >= 500
        ? "Internal server error"
        : err.message || "Something went wrong";

    if (statusCode >= 500) {
        console.error(err);
    }

    return res.status(statusCode).json({
        success: false,
        message,
        ...err(envIsDevelopment() && statusCode >= 500
            ? { stack: err.stack }
            : {}),
    });
}