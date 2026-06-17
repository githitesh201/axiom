class AppError extends Error {
    constructor(message, statusCode, options = {}) {
        super(message);

        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.code = options.code || 'APP_ERROR';
        this.details = options.details || null;
        this.isOperational = options.isOperational !== false;

        Error.captureStackTrace?.(this, this.constructor);
    }

    toJSON() {
        return {
            message: this.message,
            code: this.code,
            details: this.details
        };
    }
}

class BadRequestError extends AppError {
    constructor(message = 'Bad request', details = null) {
        super(message, 400, { code: 'BAD_REQUEST', details });
    }
}

class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized', details = null) {
        super(message, 401, { code: 'UNAUTHORIZED', details });
    }
}

class ForbiddenError extends AppError {
    constructor(message = 'Forbidden', details = null) {
        super(message, 403, { code: 'FORBIDDEN', details });
    }
}

class NotFoundError extends AppError {
    constructor(message = 'Resource not found', details = null) {
        super(message, 404, { code: 'NOT_FOUND', details });
    }
}

class ConflictError extends AppError {
    constructor(message = 'Conflict', details = null) {
        super(message, 409, { code: 'CONFLICT', details });
    }
}

class ValidationError extends AppError {
    constructor(message = 'Validation failed', details = null) {
        super(message, 422, { code: 'VALIDATION_ERROR', details });
    }
}

class ServiceUnavailableError extends AppError {
    constructor(message = 'Service unavailable', details = null) {
        super(message, 503, { code: 'SERVICE_UNAVAILABLE', details });
    }
}

module.exports = {
    AppError,
    ApiError: AppError,
    BadRequestError,
    UnauthorizedError,
    ForbiddenError,
    NotFoundError,
    ConflictError,
    ValidationError,
    ServiceUnavailableError
};
