const express = require('express');
const authController = require('../controllers/authController');


const router = express.Router();

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

// Protected routes
const { auth } = require('../middleware/auth');
router.use(auth); // Apply auth middleware to all routes below
router.get('/profile', authController.getProfile);
router.put('/profile', authController.updateProfile);
router.put('/change-password', authController.changePassword);
router.post('/verify-email', authController.verifyEmail);
router.post('/logout', authController.logout);
router.delete('/delete-account', authController.deleteAccount);

module.exports = router;
