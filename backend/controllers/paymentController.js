const Razorpay = require('razorpay');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const User = require('../models/User');

// Initialize Razorpay
const razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create Razorpay order
const createRazorpayOrder = async (req, res) => {
    try {
        const { amount, currency = 'INR', receipt, bookingId } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({
                error: 'Valid amount is required'
            });
        }

        if (!bookingId) {
            return res.status(400).json({
                error: 'Booking ID is required'
            });
        }

        // Verify booking exists and belongs to user
        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        if (booking.renter.toString() !== req.user.userId) {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        if (booking.paymentStatus === 'paid') {
            return res.status(400).json({
                error: 'Booking is already paid'
            });
        }

        // Create Razorpay order
        const options = {
            amount: Math.round(Number(amount) * 100), // Convert to paise
            currency,
            receipt: receipt || `booking_${bookingId}_${Date.now()}`,
            payment_capture: 1,
            notes: {
                bookingId,
                userId: req.user.userId,
                type: 'rental_payment'
            }
        };

        const order = await razorpayInstance.orders.create(options);

        // Update booking with Razorpay order ID
        booking.razorpayOrderId = order.id;
        await booking.save();

        res.json({
            success: true,
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency,
                key: process.env.RAZORPAY_KEY_ID
            },
            booking: {
                id: booking._id,
                totalAmount: booking.totalAmount,
                deposit: booking.deposit,
                insuranceAmount: booking.insuranceAmount
            }
        });

    } catch (error) {
        console.error('Create Razorpay order error:', error);
        res.status(500).json({
            error: 'Failed to create payment order'
        });
    }
};

// Verify payment
const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            bookingId
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
            return res.status(400).json({
                error: 'All payment verification parameters are required'
            });
        }

        // Verify signature
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({
                error: 'Payment verification failed - invalid signature'
            });
        }

        // Get booking
        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        if (booking.renter.toString() !== req.user.userId) {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        if (booking.razorpayOrderId !== razorpay_order_id) {
            return res.status(400).json({
                error: 'Order ID mismatch'
            });
        }

        // Verify payment with Razorpay
        try {
            const payment = await razorpayInstance.payments.fetch(razorpay_payment_id);

            if (payment.order_id !== razorpay_order_id) {
                return res.status(400).json({
                    error: 'Payment order ID mismatch'
                });
            }

            if (payment.status !== 'captured') {
                return res.status(400).json({
                    error: 'Payment not captured'
                });
            }

            // Update booking
            booking.paymentId = razorpay_payment_id;
            booking.paymentStatus = 'paid';
            booking.status = 'confirmed';
            await booking.save();

            // Populate booking for response
            await booking.populate([
                { path: 'item', select: 'title images price' },
                { path: 'owner', select: 'name email phone' }
            ]);

            res.json({
                success: true,
                message: 'Payment verified successfully',
                booking,
                payment: {
                    id: payment.id,
                    amount: payment.amount / 100, // Convert from paise
                    method: payment.method,
                    status: payment.status,
                    created_at: payment.created_at
                }
            });

        } catch (razorpayError) {
            console.error('Razorpay verification error:', razorpayError);
            return res.status(400).json({
                error: 'Payment verification failed with payment gateway'
            });
        }

    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({
            error: 'Payment verification failed'
        });
    }
};

// Capture payment (for manual capture)
const capturePayment = async (req, res) => {
    try {
        const { paymentId, amount } = req.body;

        if (!paymentId || !amount) {
            return res.status(400).json({
                error: 'Payment ID and amount are required'
            });
        }

        const captureResponse = await razorpayInstance.payments.capture(
            paymentId,
            Math.round(Number(amount) * 100), // Convert to paise
            'INR'
        );

        res.json({
            success: true,
            message: 'Payment captured successfully',
            payment: captureResponse
        });

    } catch (error) {
        console.error('Capture payment error:', error);
        res.status(500).json({
            error: 'Failed to capture payment'
        });
    }
};

// Initiate refund
const initiateRefund = async (req, res) => {
    try {
        const { paymentId, amount, reason = 'requested_by_customer' } = req.body;

        if (!paymentId || !amount) {
            return res.status(400).json({
                error: 'Payment ID and amount are required'
            });
        }

        // Find booking with this payment
        const booking = await Booking.findOne({ paymentId });
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found for this payment'
            });
        }

        // Check permissions
        if (booking.renter.toString() !== req.user.userId && 
            booking.owner.toString() !== req.user.userId && 
            req.user.role !== 'admin') {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        const refundResponse = await razorpayInstance.payments.refund(paymentId, {
            amount: Math.round(Number(amount) * 100), // Convert to paise
            speed: 'normal',
            notes: {
                reason,
                bookingId: booking._id.toString(),
                refunded_by: req.user.userId
            }
        });

        // Update booking refund status
        booking.refundAmount = Number(amount);
        if (Number(amount) >= booking.totalAmount) {
            booking.paymentStatus = 'refunded';
        } else {
            booking.paymentStatus = 'partially_refunded';
        }
        await booking.save();

        res.json({
            success: true,
            message: 'Refund initiated successfully',
            refund: {
                id: refundResponse.id,
                amount: refundResponse.amount / 100, // Convert from paise
                status: refundResponse.status,
                created_at: refundResponse.created_at
            }
        });

    } catch (error) {
        console.error('Initiate refund error:', error);
        res.status(500).json({
            error: 'Failed to initiate refund'
        });
    }
};

// Get payment history
const getPaymentHistory = async (req, res) => {
    try {
        const { page = 1, limit = 10, status = 'all' } = req.query;

        const filter = { renter: req.user.userId };

        if (status !== 'all') {
            filter.paymentStatus = status;
        }

        const bookings = await Booking.find(filter)
            .populate('item', 'title images category')
            .select('totalAmount deposit paymentId paymentStatus paymentMethod createdAt razorpayOrderId refundAmount')
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit))
            .lean();

        const totalPayments = await Booking.countDocuments(filter);

        res.json({
            success: true,
            payments: bookings,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(totalPayments / Number(limit)),
                totalPayments
            }
        });

    } catch (error) {
        console.error('Get payment history error:', error);
        res.status(500).json({
            error: 'Failed to fetch payment history'
        });
    }
};

// Handle Razorpay webhook
const handleWebhook = async (req, res) => {
    try {
        const webhook_signature = req.headers['x-razorpay-signature'];
        const webhook_secret = process.env.RAZORPAY_WEBHOOK_SECRET;

        if (webhook_secret) {
            const expected_signature = crypto
                .createHmac('sha256', webhook_secret)
                .update(JSON.stringify(req.body))
                .digest('hex');

            if (webhook_signature !== expected_signature) {
                return res.status(400).json({ error: 'Invalid webhook signature' });
            }
        }

        const { event, payload } = req.body;

        switch (event) {
            case 'payment.captured':
                await handlePaymentCaptured(payload.payment.entity);
                break;
            case 'payment.failed':
                await handlePaymentFailed(payload.payment.entity);
                break;
            case 'refund.processed':
                await handleRefundProcessed(payload.refund.entity);
                break;
            default:
                console.log(`Unhandled webhook event: ${event}`);
        }

        res.json({ success: true });

    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
};

// Helper function for payment captured
const handlePaymentCaptured = async (payment) => {
    try {
        const booking = await Booking.findOne({ razorpayOrderId: payment.order_id });
        if (booking && booking.paymentStatus === 'pending') {
            booking.paymentId = payment.id;
            booking.paymentStatus = 'paid';
            booking.status = 'confirmed';
            await booking.save();
        }
    } catch (error) {
        console.error('Handle payment captured error:', error);
    }
};

// Helper function for payment failed
const handlePaymentFailed = async (payment) => {
    try {
        const booking = await Booking.findOne({ razorpayOrderId: payment.order_id });
        if (booking) {
            booking.paymentStatus = 'failed';
            await booking.save();
        }
    } catch (error) {
        console.error('Handle payment failed error:', error);
    }
};

// Helper function for refund processed
const handleRefundProcessed = async (refund) => {
    try {
        const booking = await Booking.findOne({ paymentId: refund.payment_id });
        if (booking) {
            booking.refundAmount = refund.amount / 100; // Convert from paise
            booking.paymentStatus = refund.amount >= booking.totalAmount * 100 ? 'refunded' : 'partially_refunded';
            await booking.save();
        }
    } catch (error) {
        console.error('Handle refund processed error:', error);
    }
};

// Get available payment methods
const getPaymentMethods = async (req, res) => {
    try {
        const methods = [
            {
                id: 'upi',
                name: 'UPI',
                description: 'Pay using UPI apps like GPay, PhonePe, Paytm',
                icon: '📱',
                enabled: true,
                popular: true
            },
            {
                id: 'card',
                name: 'Credit/Debit Card',
                description: 'Visa, MasterCard, RuPay cards accepted',
                icon: '💳',
                enabled: true,
                popular: true
            },
            {
                id: 'netbanking',
                name: 'Net Banking',
                description: 'All major Indian banks supported',
                icon: '🏦',
                enabled: true,
                popular: false
            },
            {
                id: 'wallet',
                name: 'Digital Wallet',
                description: 'Paytm, Mobikwik, Amazon Pay',
                icon: '💰',
                enabled: true,
                popular: false
            }
        ];

        res.json({
            success: true,
            paymentMethods: methods
        });

    } catch (error) {
        console.error('Get payment methods error:', error);
        res.status(500).json({
            error: 'Failed to fetch payment methods'
        });
    }
};

// Save payment method (placeholder for future implementation)
const savePaymentMethod = async (req, res) => {
    res.status(501).json({
        error: 'Save payment method feature not implemented yet'
    });
};

// Delete payment method (placeholder)
const deletePaymentMethod = async (req, res) => {
    res.status(501).json({
        error: 'Delete payment method feature not implemented yet'
    });
};

// Get insurance quote
const getInsuranceQuote = async (req, res) => {
    try {
        const { itemValue, duration, riskCategory = 'low' } = req.body;

        if (!itemValue || !duration) {
            return res.status(400).json({
                error: 'Item value and duration are required'
            });
        }

        // Calculate insurance premium based on item value and risk
        const baseRate = {
            'low': 0.02,      // 2% for low risk items
            'medium': 0.035,  // 3.5% for medium risk items
            'high': 0.05      // 5% for high risk items
        };

        const rate = baseRate[riskCategory] || baseRate['medium'];
        const premium = Math.round(itemValue * rate * (duration / 30)); // Monthly rate

        const quote = {
            itemValue: Number(itemValue),
            duration: Number(duration),
            riskCategory,
            premium,
            coverage: {
                damage: itemValue,
                theft: itemValue,
                thirdParty: itemValue * 0.1
            },
            terms: [
                'Coverage against accidental damage',
                'Theft protection',
                'Third-party liability coverage',
                '24/7 claim support',
                'Quick settlement process'
            ],
            provider: 'HDFC ERGO General Insurance'
        };

        res.json({
            success: true,
            quote
        });

    } catch (error) {
        console.error('Get insurance quote error:', error);
        res.status(500).json({
            error: 'Failed to generate insurance quote'
        });
    }
};

// Purchase insurance
const purchaseInsurance = async (req, res) => {
    try {
        const { bookingId, quoteId, premium } = req.body;

        if (!bookingId || !premium) {
            return res.status(400).json({
                error: 'Booking ID and premium amount are required'
            });
        }

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        if (booking.renter.toString() !== req.user.userId) {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        // Update booking with insurance details
        booking.insuranceOpted = true;
        booking.insuranceAmount = Number(premium);
        await booking.save();

        res.json({
            success: true,
            message: 'Insurance purchased successfully',
            insurance: {
                bookingId,
                premium: Number(premium),
                provider: 'HDFC ERGO General Insurance',
                policyNumber: `RLG${bookingId.slice(-8).toUpperCase()}`,
                coverage: 'Comprehensive'
            }
        });

    } catch (error) {
        console.error('Purchase insurance error:', error);
        res.status(500).json({
            error: 'Failed to purchase insurance'
        });
    }
};

module.exports = {
    createRazorpayOrder,
    verifyPayment,
    capturePayment,
    initiateRefund,
    getPaymentHistory,
    handleWebhook,
    getPaymentMethods,
    savePaymentMethod,
    deletePaymentMethod,
    getInsuranceQuote,
    purchaseInsurance
};
