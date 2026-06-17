const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const {
    validateRegister,
    validateLogin,
    validateProfileUpdate,
    validatePasswordChange
} = require('../middleware/validation');

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);

// Protected routes
router.get('/me', authenticate, authController.getProfile);
router.put('/update', authenticate, validateProfileUpdate, authController.updateProfile);
router.put('/change-password', authenticate, validatePasswordChange, authController.changePassword);

module.exports = router;
