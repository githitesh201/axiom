const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
    BadRequestError,
    NotFoundError,
    UnauthorizedError
} = require('../shared/errors/AppError');
const { STATUS_CODES, JWT_EXPIRES_IN } = require('../shared/constants');

// Generate a signed token that represents the authenticated user.
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN
    });
};

// Register a new user account.
exports.register = async (req, res, next) => {
    try {
        const { email, password, name } = req.validatedBody || req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new BadRequestError('User already exists with this email');
        }

        const user = await User.create({ email, password, name });
        const token = generateToken(user._id);

        res.status(STATUS_CODES.CREATED).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name
                },
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

// Authenticate a returning user and issue a fresh token.
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.validatedBody || req.body;

        const user = await User.findOne({ email });
        if (!user) {
            throw new UnauthorizedError('Invalid credentials');
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            throw new UnauthorizedError('Invalid credentials');
        }

        const token = generateToken(user._id);

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name
                },
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

// Return the current user profile without leaking the password hash.
exports.getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            throw new NotFoundError('User not found');
        }

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// Update editable profile fields.
exports.updateProfile = async (req, res, next) => {
    try {
        const { name, email } = req.validatedBody || req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name, email },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            throw new NotFoundError('User not found');
        }

        res.status(STATUS_CODES.OK).json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// Change the current password after verifying the existing one.
exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.validatedBody || req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            throw new NotFoundError('User not found');
        }

        const isValid = await user.comparePassword(currentPassword);
        if (!isValid) {
            throw new UnauthorizedError('Current password is incorrect');
        }

        user.password = newPassword;
        await user.save();

        res.status(STATUS_CODES.OK).json({
            success: true,
            message: 'Password updated successfully'
        });
    } catch (error) {
        next(error);
    }
};
