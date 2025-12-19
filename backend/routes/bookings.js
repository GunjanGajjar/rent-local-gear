const express = require('express');
const bookingController = require('../controllers/bookingController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// All booking routes require authentication
router.use(auth);

// Booking management
router.post('/', bookingController.createBooking);
router.get('/', bookingController.getUserBookings);
router.get('/owner', bookingController.getOwnerBookings);
router.get('/:id', bookingController.getBookingById);
router.put('/:id/status', bookingController.updateBookingStatus);
router.post('/:id/cancel', bookingController.cancelBooking);
router.post('/:id/confirm-pickup', bookingController.confirmPickup);
router.post('/:id/confirm-return', bookingController.confirmReturn);
router.post('/:id/report-damage', bookingController.reportDamage);
router.post('/:id/review', bookingController.addReview);
router.get('/:id/invoice', bookingController.getInvoice);

// Admin routes (require admin role)
router.get('/admin/all', bookingController.getAllBookings);
router.put('/admin/:id/resolve-dispute', bookingController.resolveDispute);

module.exports = router;
