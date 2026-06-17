const mongoose = require('mongoose');
const { ZodError } = require('zod');
const {
    AppError,
    ApiError,
    ConflictError,
    ValidationError
} = require('../errors/AppError');
const { STATUS_CODES } = require('../constants');

const isMongoDuplicateError = (err) => err && err.code === 11000;

const normalizeError = (err) => {
    if (err instanceof AppError) {
        return err;
    }

    if (err instanceof ZodError) {
        return new ValidationError('Validation failed', err.flatten());
    }

    if (err instanceof mongoose.Error.ValidationError) {
        const details = Object.values(err.errors).map((item) => item.message);
        return new ValidationError('Validation failed', details);
    }

    if (isMongoDuplicateError(err)) {
        return new ConflictError('Duplicate record', err.keyValue || null);
    }

    if (err?.name === 'JsonWebTokenError') {
        return new AppError('Invalid token', STATUS_CODES.UNAUTHORIZED, { code: 'INVALID_TOKEN' });
    }

    if (err?.name === 'TokenExpiredError') {
        return new AppError('Token expired', STATUS_CODES.UNAUTHORIZED, { code: 'TOKEN_EXPIRED' });
    }

    if (err?.statusCode) {
        return new AppError(err.message || 'Request failed', err.statusCode, {
            code: err.code || 'APP_ERROR',
            details: err.details || null
        });
    }

    return new AppError('Internal Server Error', STATUS_CODES.INTERNAL_SERVER_ERROR, {
        code: 'INTERNAL_SERVER_ERROR'
    });
};

const errorHandler = (err, req, res, next) => {
    const normalizedError = normalizeError(err);
    const statusCode = normalizedError.statusCode || STATUS_CODES.INTERNAL_SERVER_ERROR;

    res.status(statusCode).json({
        success: false,
        error: normalizedError.toJSON(),
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

module.exports = {
    ApiError,
    AppError,
    errorHandler,
    normalizeError
};
