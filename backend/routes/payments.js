const express = require('express');
const paymentController = require('../controllers/paymentController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// All payment routes require authentication
router.use(auth);

// Payment processing
router.post('/create-order', paymentController.createRazorpayOrder);
router.post('/verify', paymentController.verifyPayment);
router.post('/capture', paymentController.capturePayment);
router.post('/refund', paymentController.initiateRefund);
router.get('/history', paymentController.getPaymentHistory);

// Webhook for Razorpay (no auth required)
router.post('/webhook', paymentController.handleWebhook);

// Payment methods
router.get('/methods', paymentController.getPaymentMethods);
router.post('/save-method', paymentController.savePaymentMethod);
router.delete('/method/:id', paymentController.deletePaymentMethod);

// Insurance
router.post('/insurance-quote', paymentController.getInsuranceQuote);
router.post('/purchase-insurance', paymentController.purchaseInsurance);

module.exports = router;
