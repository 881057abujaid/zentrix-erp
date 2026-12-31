class ApiError extends Error {
    constructor(message, statusCode = 500, options = {}) {
        super(message, options);

        if (
            !Number.isInteger(statusCode) ||
            statusCode < 400 ||
            statusCode > 599
        ) {
            throw new RangeError("Invalid HTTP error status code.");
        }

        this.name = "ApiError";
        this.statusCode = statusCode;
        this.isOperational = true;

        Error.captureStackTrace?.(this, ApiError);
    }
}

export default ApiError;
