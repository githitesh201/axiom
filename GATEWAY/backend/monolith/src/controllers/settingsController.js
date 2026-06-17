const Setting = require('../models/Setting');
const { STATUS_CODES } = require('../shared/constants');

// Return settings as a plain key/value object for the dashboard.
exports.getSettings = async (req, res, next) => {
    try {
        const settings = await Setting.find({});
        const result = {};

        settings.forEach((item) => {
            result[item.key] = item.value;
        });

        return res.status(STATUS_CODES.OK).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// Upsert each incoming setting so the admin UI can update values in bulk.
exports.updateSettings = async (req, res, next) => {
    try {
        const body = req.validatedBody || req.body || {};

        for (const key of Object.keys(body)) {
            await Setting.findOneAndUpdate(
                { key },
                { value: body[key] },
                { upsert: true, new: true }
            );
        }

        const updated = await Setting.find({});
        const result = {};
        updated.forEach((item) => {
            result[item.key] = item.value;
        });

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};
