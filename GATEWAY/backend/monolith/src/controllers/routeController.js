const Route = require('../models/Route');
const {
    BadRequestError,
    NotFoundError
} = require('../shared/errors/AppError');
const { STATUS_CODES } = require('../shared/constants');

const normalizeRoute = (route) => {
    if (!route) return null;
    const { _id, __v, ...rest } = route;
    return { id: _id, ...rest };
};

// Create a route that maps gateway traffic to a service.
exports.createRoute = async (req, res, next) => {
    try {
        const {
            apiKey,
            path,
            method,
            serviceId,
            destinationPath,
            rateLimit,
            rateLimitPerMinute
        } = req.validatedBody || req.body;

        if (!apiKey || !path || !method || !serviceId) {
            throw new BadRequestError('apiKey, path, method, and serviceId are required');
        }

        const computedRateLimit = rateLimit || rateLimitPerMinute;

        const route = await Route.create({
            apiKey,
            path,
            method: method.toUpperCase(),
            serviceId,
            destinationPath,
            rateLimit: computedRateLimit,
            userId: req.user.id
        });

        res.status(STATUS_CODES.CREATED).json({
            success: true,
            data: normalizeRoute(route.toObject())
        });
    } catch (error) {
        next(error);
    }
};

// Return only active routes for the current user.
exports.getRoutes = async (req, res, next) => {
    try {
        const { apiKey } = req.query;

        const filter = { userId: req.user.id, isActive: true };
        if (apiKey) filter.apiKey = apiKey;

        const routes = await Route.find(filter)
            .populate('serviceId', 'name')
            .lean();

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: routes.map(normalizeRoute)
        });
    } catch (error) {
        next(error);
    }
};

// Fetch one route by ID.
exports.getRoute = async (req, res, next) => {
    try {
        const { id } = req.params;

        const route = await Route.findOne({
            _id: id,
            userId: req.user.id
        }).populate('serviceId', 'name');

        if (!route) {
            throw new NotFoundError('Route not found');
        }

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: normalizeRoute(route.toObject())
        });
    } catch (error) {
        next(error);
    }
};

// Public lookup used by the gateway to find the upstream service route.
exports.lookupRoute = async (req, res, next) => {
    try {
        const { path, method } = req.query;

        if (!path || !method) {
            throw new BadRequestError('Path and method are required');
        }

        const route = await Route.findOne({
            path,
            method: method.toUpperCase(),
            isActive: true
        }).populate('serviceId');

        if (!route) {
            throw new NotFoundError('Route not found');
        }

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: normalizeRoute(route.toObject())
        });
    } catch (error) {
        next(error);
    }
};

// Update route fields while preserving the tenant boundary.
exports.updateRoute = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updates = { ...(req.validatedBody || req.body) };

        if (updates.method) updates.method = updates.method.toUpperCase();
        if (updates.rateLimitPerMinute) {
            updates.rateLimit = updates.rateLimitPerMinute;
        }

        const route = await Route.findOneAndUpdate(
            { _id: id, userId: req.user.id },
            updates,
            { new: true, runValidators: true }
        )
            .populate('serviceId', 'name')
            .lean();

        if (!route) {
            throw new NotFoundError('Route not found');
        }

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: normalizeRoute(route)
        });
    } catch (error) {
        next(error);
    }
};

// Soft delete keeps historical logs valid.
exports.deleteRoute = async (req, res, next) => {
    try {
        const { id } = req.params;

        const route = await Route.findOneAndUpdate(
            { _id: id, userId: req.user.id },
            { isActive: false }
        );

        if (!route) {
            throw new NotFoundError('Route not found');
        }

        res.status(STATUS_CODES.OK).json({
            success: true,
            message: 'Route deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
