const jwt = require('jsonwebtoken');
const { UnauthorizedError } = require('../shared/errors/AppError');

// Verify the dashboard JWT and attach the user context to the request.
exports.authenticate = (req, res, next) => {
    try {
        const header = req.headers.authorization;

        if (!header || !header.startsWith('Bearer ')) {
            throw new UnauthorizedError('No token provided');
        }

        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = {
            id: decoded.userId,
            email: decoded.email || null
        };

        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            next(new UnauthorizedError('Invalid token'));
            return;
        }

        if (error.name === 'TokenExpiredError') {
            next(new UnauthorizedError('Token expired'));
            return;
        }

        next(error);
    }
};
