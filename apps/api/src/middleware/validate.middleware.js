import ApiError from '../utils/api-error.js';

const validate = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse({
            body: req.body,
            query: req.query,
            params: req.params,
        });

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message,
            }));

            return next(
                new ApiError(
                    'Request validation failed.',
                    400,
                    {
                        cause: result.error,
                        details: errors,
                    },
                ),
            );
        }

        req.validatedData = result.data;

        return next();
    };
};

export default validate;
