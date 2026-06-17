const Service = require('../models/Service');
const {
    BadRequestError,
    NotFoundError
} = require('../shared/errors/AppError');
const { STATUS_CODES, SERVICE_STATUS } = require('../shared/constants');

// Create a service that belongs to the authenticated user.
exports.createService = async (req, res, next) => {
    try {
        const { apiKey, name, baseUrl, description, healthPath } = req.validatedBody || req.body;

        if (!apiKey || !name || !baseUrl) {
            throw new BadRequestError('apiKey, name and baseUrl are required');
        }

        const service = await Service.create({
            apiKey,
            name,
            baseUrl,
            healthPath: healthPath || '/',
            description,
            status: SERVICE_STATUS.UP,
            userId: req.user.id
        });

        res.status(STATUS_CODES.CREATED).json({
            success: true,
            data: service
        });
    } catch (error) {
        next(error);
    }
};

// Return all services for the current user.
exports.getServices = async (req, res, next) => {
    try {
        const { apiKey } = req.query;

        const filter = { userId: req.user.id };
        if (apiKey) filter.apiKey = apiKey;

        const services = await Service.find(filter);

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: services
        });
    } catch (error) {
        next(error);
    }
};

// Fetch one service by ID while preserving tenant isolation.
exports.getServiceById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const service = await Service.findOne({
            _id: id,
            userId: req.user.id
        });

        if (!service) {
            throw new NotFoundError('Service not found');
        }

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: service
        });
    } catch (error) {
        next(error);
    }
};

// Update a service with Mongoose validators enabled.
exports.updateService = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updates = req.validatedBody || req.body;

        const service = await Service.findOneAndUpdate(
            { _id: id, userId: req.user.id },
            updates,
            { new: true, runValidators: true }
        );

        if (!service) {
            throw new NotFoundError('Service not found');
        }

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: service
        });
    } catch (error) {
        next(error);
    }
};

// Soft-delete is intentionally not used here because services can be recreated.
exports.deleteService = async (req, res, next) => {
    try {
        const { id } = req.params;

        const service = await Service.findOneAndDelete({
            _id: id,
            userId: req.user.id
        });

        if (!service) {
            throw new NotFoundError('Service not found');
        }

        res.status(STATUS_CODES.OK).json({
            success: true,
            message: 'Service deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
