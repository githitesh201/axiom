const { z } = require('zod');
const { ValidationError } = require('../shared/errors/AppError');

// Central schemas keep request validation consistent across the monolith.
const serviceSchema = z.object({
    apiKey: z.string().min(1, 'API key is required'),
    name: z.string().min(3, 'Service name must be at least 3 characters').max(100),
    baseUrl: z.string().url('baseUrl must be a valid URL'),
    description: z.string().max(500).optional().or(z.literal('')),
    healthPath: z.string().startsWith('/').optional(),
    status: z.enum(['UP', 'DOWN', 'UNKNOWN']).optional(),
    avgLatency: z.number().nonnegative().optional()
}).strip();

const routeSchema = z.object({
    apiKey: z.string().min(1, 'API key is required'),
    path: z.string().startsWith('/'),
    method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']),
    serviceId: z.string().min(1, 'serviceId is required'),
    destinationPath: z.string().startsWith('/').optional(),
    isActive: z.boolean().optional(),
    rateLimit: z.coerce.number().int().min(1).max(10000).optional(),
    rateLimitPerMinute: z.coerce.number().int().min(1).max(10000).optional()
}).strip();

const apiKeySchema = z.object({
    name: z.string().min(3, 'API key name must be at least 3 characters').max(100),
    apiName: z.string().min(1).max(100).optional(),
    baseUrl: z.string().url('baseUrl must be a valid URL').optional(),
    description: z.string().max(500).optional().or(z.literal('')),
    version: z.string().max(50).optional(),
    healthPath: z.string().startsWith('/').optional()
}).strip();

const rateLimitSchema = z.object({
    apiKey: z.string().min(1),
    routeId: z.string().min(1),
    limit: z.coerce.number().int().min(1).max(10000)
}).strip();

const authRegisterSchema = z.object({
    email: z.string().email('Please provide a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    name: z.string().min(2, 'Name is required').max(100)
}).strip();

const authLoginSchema = z.object({
    email: z.string().email('Please provide a valid email'),
    password: z.string().min(1, 'Password is required')
}).strip();

const passwordChangeSchema = z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters')
}).strip();

const profileUpdateSchema = z.object({
    name: z.string().min(2).max(100).optional(),
    email: z.string().email('Please provide a valid email').optional()
}).strip();

const settingsSchema = z.record(z.any());

const makeValidator = (schema, source = 'body') => {
    return (req, res, next) => {
        const parsed = schema.safeParse(req[source]);

        if (!parsed.success) {
            return next(new ValidationError('Validation failed', parsed.error.flatten()));
        }

        req.validatedBody = parsed.data;
        next();
    };
};

module.exports = {
    validateService: makeValidator(serviceSchema),
    validateRoute: makeValidator(routeSchema),
    validateApiKey: makeValidator(apiKeySchema),
    validateRateLimit: makeValidator(rateLimitSchema),
    validateRegister: makeValidator(authRegisterSchema),
    validateLogin: makeValidator(authLoginSchema),
    validatePasswordChange: makeValidator(passwordChangeSchema),
    validateProfileUpdate: makeValidator(profileUpdateSchema),
    validateSettings: makeValidator(settingsSchema),
    makeValidator
};
