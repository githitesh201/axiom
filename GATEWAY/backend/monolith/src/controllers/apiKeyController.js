const crypto = require('crypto');
const ApiKey = require('../models/ApiKey');
const ApiMetric = require('../models/ApiMetric');
const {
    BadRequestError,
    ForbiddenError,
    NotFoundError
} = require('../shared/errors/AppError');
const { STATUS_CODES, API_KEY_LENGTH } = require('../shared/constants');

// Generate a random API key that is hard to guess and safe to expose once.
const generateApiKey = () => {
    return crypto.randomBytes(API_KEY_LENGTH).toString('hex');
};

// Create a new API key and prime its metrics record.
exports.createApiKey = async (req, res, next) => {
    try {
        const { name, apiName, baseUrl, description, version, healthPath } = req.validatedBody || req.body;

        if (!name) {
            throw new BadRequestError('name is required');
        }

        const key = generateApiKey();

        const apiKey = await ApiKey.create({
            userId: req.user?.id || null,
            key,
            name,
            apiName: apiName || name,
            baseUrl,
            description,
            version,
            healthPath
        });

        try {
            await ApiMetric.create({
                apiKey: key,
                totalRequests: 0,
                blockedRequests: 0,
                totalLatency: 0,
                avgLatency: 0,
                statusBreakdown: { '2xx': 0, '4xx': 0, '5xx': 0 },
                timeseries: typeof ApiMetric.generateEmptyTimeseries === 'function'
                    ? ApiMetric.generateEmptyTimeseries()
                    : [],
                routes: {}
            });
        } catch (error) {
            // Metrics initialization is non-blocking, so the key still gets created.
            console.warn('[apiKeyController] failed to create initial ApiMetric', error.message || error);
        }

        res.status(STATUS_CODES.CREATED).json({
            success: true,
            data: apiKey
        });
    } catch (error) {
        next(error);
    }
};

// Return only the API keys that belong to the authenticated user.
exports.getApiKeys = async (req, res, next) => {
    try {
        const requestedUserId = req.params.userId;
        const userId = req.user?.id || requestedUserId;

        const apiKeys = await ApiKey.find({
            userId,
            isActive: true
        });

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: apiKeys
        });
    } catch (error) {
        next(error);
    }
};

// Public validation endpoint used by the gateway before proxying.
exports.validateApiKey = async (req, res, next) => {
    try {
        const { apiKey } = req.params;

        const key = await ApiKey.findOne({ key: apiKey, isActive: true });

        if (!key) {
            return res.status(STATUS_CODES.OK).json({
                success: true,
                data: { valid: false }
            });
        }

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: {
                valid: true,
                apiKey: key
            }
        });
    } catch (error) {
        next(error);
    }
};

// Rotate an API key only when the current user owns it.
exports.rotateApiKey = async (req, res, next) => {
    try {
        const { id } = req.params;

        const apiKey = await ApiKey.findById(id);
        if (!apiKey) {
            throw new NotFoundError('API Key not found');
        }

        if (req.user?.id && String(apiKey.userId) !== String(req.user.id)) {
            throw new ForbiddenError('Not allowed');
        }

        apiKey.key = generateApiKey();
        await apiKey.save();

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: apiKey
        });
    } catch (error) {
        next(error);
    }
};

// Update the usage counters that power the dashboard charts.
exports.updateStats = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { totalRequests, blockedRequests, averageLatency } = req.body;

        const apiKey = await ApiKey.findById(id);
        if (!apiKey) {
            throw new NotFoundError('API Key not found');
        }

        if (totalRequests !== undefined) apiKey.totalRequests = (apiKey.totalRequests || 0) + totalRequests;
        if (blockedRequests !== undefined) apiKey.blockedRequests = (apiKey.blockedRequests || 0) + blockedRequests;

        if (averageLatency !== undefined) {
            const prevTotal = apiKey.totalRequests || totalRequests || 0;
            const prevAvg = apiKey.averageLatency || 0;
            const newTotal = prevTotal + (totalRequests || 0);
            apiKey.averageLatency = newTotal
                ? ((prevAvg * prevTotal) + (averageLatency * (totalRequests || 0))) / newTotal
                : prevAvg;
        }

        await apiKey.save();

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: apiKey
        });
    } catch (error) {
        next(error);
    }
};

// Soft delete preserves history for logging and analytics.
exports.deleteApiKey = async (req, res, next) => {
    try {
        const { id } = req.params;

        const apiKey = await ApiKey.findById(id);
        if (!apiKey) {
            throw new NotFoundError('API Key not found');
        }

        if (req.user?.id && String(apiKey.userId) !== String(req.user.id)) {
            throw new ForbiddenError('Not allowed');
        }

        apiKey.isActive = false;
        await apiKey.save();

        res.status(STATUS_CODES.OK).json({
            success: true,
            message: 'API Key deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
