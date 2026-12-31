class ApiError extends Error {
    constructor(message, statusCode = 500, options = {}) {
        const { details, ...errorOptions } = options;

        super(message, errorOptions);

        if (
            !Number.isInteger(statusCode) ||
            statusCode < 400 ||
            statusCode > 599
        ) {
            throw new RangeError('Invalid HTTP error status code.');
        }

        this.name = 'ApiError';
        this.statusCode = statusCode;
        this.isOperational = true;

        if (details !== undefined) {
            this.details = details;
        }

        Error.captureStackTrace?.(this, ApiError);
    }
}

export default ApiError;
