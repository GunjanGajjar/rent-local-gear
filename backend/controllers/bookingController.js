const Booking = require('../models/Booking');
const Item = require('../models/Item');
const User = require('../models/User');
const Review = require('../models/Review');

// Create new booking
const createBooking = async (req, res) => {
    try {
        const {
            itemId,
            startDate,
            endDate,
            totalAmount,
            deposit,
            pickupLocation,
            returnLocation,
            paymentMethod = 'UPI',
            insuranceOpted = false,
            insuranceAmount = 0,
            notes = ''
        } = req.body;

        // Validate required fields
        if (!itemId || !startDate || !endDate || !totalAmount || !pickupLocation || !returnLocation) {
            return res.status(400).json({
                error: 'Required fields: itemId, startDate, endDate, totalAmount, pickupLocation, returnLocation'
            });
        }

        // Get item details
        const item = await Item.findById(itemId).populate('owner');
        if (!item) {
            return res.status(404).json({
                error: 'Item not found'
            });
        }

        if (!item.isActive) {
            return res.status(400).json({
                error: 'Item is not available for booking'
            });
        }

        // Check if user is trying to book their own item
        if (item.owner._id.toString() === req.user.userId) {
            return res.status(400).json({
                error: 'You cannot book your own item'
            });
        }

        // Validate dates
        const start = new Date(startDate);
        const end = new Date(endDate);
        const now = new Date();

        if (start < now) {
            return res.status(400).json({
                error: 'Start date cannot be in the past'
            });
        }

        if (end <= start) {
            return res.status(400).json({
                error: 'End date must be after start date'
            });
        }

        const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

        if (duration < item.minDays) {
            return res.status(400).json({
                error: `Minimum rental period is ${item.minDays} days`
            });
        }

        if (duration > item.maxDays) {
            return res.status(400).json({
                error: `Maximum rental period is ${item.maxDays} days`
            });
        }

        // Check for conflicting bookings
        const conflictingBooking = await Booking.findOne({
            item: itemId,
            status: { $in: ['confirmed', 'active'] },
            $or: [
                {
                    startDate: { $lte: end },
                    endDate: { $gte: start }
                }
            ]
        });

        if (conflictingBooking) {
            return res.status(400).json({
                error: 'Item is not available for the selected dates'
            });
        }

        // Create booking
        const booking = new Booking({
            item: itemId,
            renter: req.user.userId,
            owner: item.owner._id,
            startDate: start,
            endDate: end,
            totalAmount: Number(totalAmount),
            deposit: Number(deposit) || item.deposit || 0,
            pickupLocation,
            returnLocation,
            paymentMethod,
            insuranceOpted,
            insuranceAmount: Number(insuranceAmount),
            notes
        });

        await booking.save();

        // Populate booking details
        await booking.populate([
            { path: 'item', select: 'title images price location' },
            { path: 'renter', select: 'name email phone profileImage' },
            { path: 'owner', select: 'name email phone profileImage' }
        ]);

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            booking
        });

    } catch (error) {
        console.error('Create booking error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ error: messages.join(', ') });
        }

        res.status(500).json({
            error: 'Failed to create booking'
        });
    }
};

// Get user bookings (as renter)
const getUserBookings = async (req, res) => {
    try {
        const { page = 1, limit = 10, status = 'all' } = req.query;

        const filter = { renter: req.user.userId };

        if (status !== 'all') {
            filter.status = status;
        }

        const bookings = await Booking.find(filter)
            .populate('item', 'title images price location category')
            .populate('owner', 'name profileImage rating verified')
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit))
            .lean();

        const totalBookings = await Booking.countDocuments(filter);

        res.json({
            success: true,
            bookings,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(totalBookings / Number(limit)),
                totalBookings
            }
        });

    } catch (error) {
        console.error('Get user bookings error:', error);
        res.status(500).json({
            error: 'Failed to fetch your bookings'
        });
    }
};

// Get owner bookings (as owner)
const getOwnerBookings = async (req, res) => {
    try {
        const { page = 1, limit = 10, status = 'all' } = req.query;

        const filter = { owner: req.user.userId };

        if (status !== 'all') {
            filter.status = status;
        }

        const bookings = await Booking.find(filter)
            .populate('item', 'title images price location category')
            .populate('renter', 'name profileImage rating verified')
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit))
            .lean();

        const totalBookings = await Booking.countDocuments(filter);

        res.json({
            success: true,
            bookings,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(totalBookings / Number(limit)),
                totalBookings
            }
        });

    } catch (error) {
        console.error('Get owner bookings error:', error);
        res.status(500).json({
            error: 'Failed to fetch owner bookings'
        });
    }
};

// Get booking by ID
const getBookingById = async (req, res) => {
    try {
        const { id } = req.params;

        const booking = await Booking.findById(id)
            .populate('item', 'title description images price location category specifications rules')
            .populate('renter', 'name email phone profileImage rating verified')
            .populate('owner', 'name email phone profileImage rating verified')
            .lean();

        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        // Check if user is involved in this booking
        if (booking.renter._id.toString() !== req.user.userId && 
            booking.owner._id.toString() !== req.user.userId && 
            req.user.role !== 'admin') {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        res.json({
            success: true,
            booking
        });

    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({
            error: 'Failed to fetch booking details'
        });
    }
};

// Update booking status
const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'confirmed', 'active', 'completed', 'cancelled', 'dispute'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                error: 'Invalid status'
            });
        }

        const booking = await Booking.findById(id);
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        // Check permissions
        if (booking.owner.toString() !== req.user.userId && 
            booking.renter.toString() !== req.user.userId && 
            req.user.role !== 'admin') {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        booking.status = status;
        await booking.save();

        // Update item statistics if booking completed
        if (status === 'completed') {
            await Item.findByIdAndUpdate(booking.item, {
                $inc: { 
                    totalBookings: 1,
                    totalEarnings: booking.totalAmount
                }
            });

            // Update owner statistics
            await User.findByIdAndUpdate(booking.owner, {
                $inc: { 
                    totalBookings: 1,
                    totalEarnings: booking.totalAmount * 0.8 // 80% to owner
                }
            });
        }

        res.json({
            success: true,
            message: 'Booking status updated successfully',
            booking
        });

    } catch (error) {
        console.error('Update booking status error:', error);
        res.status(500).json({
            error: 'Failed to update booking status'
        });
    }
};

// Cancel booking
const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason = '' } = req.body;

        const booking = await Booking.findById(id);
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        // Check permissions - only renter or owner can cancel
        if (booking.renter.toString() !== req.user.userId && 
            booking.owner.toString() !== req.user.userId) {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        // Check if booking can be cancelled
        if (booking.status === 'completed' || booking.status === 'cancelled') {
            return res.status(400).json({
                error: 'Booking cannot be cancelled'
            });
        }

        booking.status = 'cancelled';
        booking.cancellationReason = reason;
        await booking.save();

        // Calculate refund amount based on cancellation timing
        const now = new Date();
        const startDate = new Date(booking.startDate);
        const hoursUntilStart = (startDate - now) / (1000 * 60 * 60);

        let refundPercentage = 0;
        if (hoursUntilStart > 48) {
            refundPercentage = 0.9; // 90% refund if cancelled 48+ hours before
        } else if (hoursUntilStart > 24) {
            refundPercentage = 0.7; // 70% refund if cancelled 24+ hours before
        } else if (hoursUntilStart > 2) {
            refundPercentage = 0.5; // 50% refund if cancelled 2+ hours before
        }

        booking.refundAmount = booking.totalAmount * refundPercentage;
        await booking.save();

        res.json({
            success: true,
            message: 'Booking cancelled successfully',
            refundAmount: booking.refundAmount
        });

    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({
            error: 'Failed to cancel booking'
        });
    }
};

// Confirm pickup
const confirmPickup = async (req, res) => {
    try {
        const { id } = req.params;
        const { qrCode = '', notes = '' } = req.body;

        const booking = await Booking.findById(id);
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        // Only owner or renter can confirm pickup
        if (booking.owner.toString() !== req.user.userId && 
            booking.renter.toString() !== req.user.userId) {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        booking.handoverConfirmed = true;
        booking.pickupTime = new Date();
        booking.status = 'active';
        booking.notes = notes;
        await booking.save();

        res.json({
            success: true,
            message: 'Pickup confirmed successfully'
        });

    } catch (error) {
        console.error('Confirm pickup error:', error);
        res.status(500).json({
            error: 'Failed to confirm pickup'
        });
    }
};

// Confirm return
const confirmReturn = async (req, res) => {
    try {
        const { id } = req.params;
        const { qrCode = '', condition = 'Good', notes = '' } = req.body;

        const booking = await Booking.findById(id);
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        // Only owner or renter can confirm return
        if (booking.owner.toString() !== req.user.userId && 
            booking.renter.toString() !== req.user.userId) {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        booking.returnConfirmed = true;
        booking.actualReturnTime = new Date();
        booking.status = 'completed';
        booking.notes = `${booking.notes || ''} Return condition: ${condition}. ${notes}`.trim();
        await booking.save();

        // Update item and owner statistics
        await Item.findByIdAndUpdate(booking.item, {
            $inc: { 
                totalBookings: 1,
                totalEarnings: booking.totalAmount
            }
        });

        await User.findByIdAndUpdate(booking.owner, {
            $inc: { 
                totalBookings: 1,
                totalEarnings: booking.totalAmount * 0.8
            }
        });

        res.json({
            success: true,
            message: 'Return confirmed successfully'
        });

    } catch (error) {
        console.error('Confirm return error:', error);
        res.status(500).json({
            error: 'Failed to confirm return'
        });
    }
};

// Report damage
const reportDamage = async (req, res) => {
    try {
        const { id } = req.params;
        const { description, estimatedCost = 0, images = [] } = req.body;

        const booking = await Booking.findById(id);
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        // Only owner can report damage
        if (booking.owner.toString() !== req.user.userId) {
            return res.status(403).json({
                error: 'Only the owner can report damage'
            });
        }

        booking.damageReported = true;
        booking.damageDescription = description;
        booking.damageCost = Number(estimatedCost);
        booking.damageImages = Array.isArray(images) ? images : [images];
        booking.status = 'dispute';
        await booking.save();

        res.json({
            success: true,
            message: 'Damage reported successfully. A dispute has been opened.'
        });

    } catch (error) {
        console.error('Report damage error:', error);
        res.status(500).json({
            error: 'Failed to report damage'
        });
    }
};

// Add review
const addReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment, type = 'item' } = req.body;

        if (!rating || !comment) {
            return res.status(400).json({
                error: 'Rating and comment are required'
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({
                error: 'Rating must be between 1 and 5'
            });
        }

        const booking = await Booking.findById(id);
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        if (booking.status !== 'completed') {
            return res.status(400).json({
                error: 'Reviews can only be added for completed bookings'
            });
        }

        // Determine reviewer and reviewee
        let reviewee;
        if (req.user.userId === booking.renter.toString()) {
            // Renter reviewing owner or item
            reviewee = type === 'item' ? null : booking.owner;
        } else if (req.user.userId === booking.owner.toString()) {
            // Owner reviewing renter
            reviewee = booking.renter;
            type = 'renter';
        } else {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        // Check if review already exists
        const existingReview = await Review.findOne({
            booking: id,
            reviewer: req.user.userId,
            type
        });

        if (existingReview) {
            return res.status(400).json({
                error: 'You have already reviewed this booking'
            });
        }

        // Create review
        const review = new Review({
            booking: id,
            reviewer: req.user.userId,
            reviewee,
            item: booking.item,
            rating: Number(rating),
            comment: comment.trim(),
            type
        });

        await review.save();

        // Update ratings
        if (type === 'item') {
            const item = await Item.findById(booking.item);
            if (item) {
                await item.updateRating(Number(rating));
            }
        } else if (reviewee) {
            const user = await User.findById(reviewee);
            if (user) {
                const totalRating = (user.rating * user.reviewCount) + Number(rating);
                user.reviewCount += 1;
                user.rating = totalRating / user.reviewCount;
                await user.save();
            }
        }

        await review.populate([
            { path: 'reviewer', select: 'name profileImage' },
            { path: 'reviewee', select: 'name profileImage' }
        ]);

        res.status(201).json({
            success: true,
            message: 'Review added successfully',
            review
        });

    } catch (error) {
        console.error('Add review error:', error);
        res.status(500).json({
            error: 'Failed to add review'
        });
    }
};

// Get invoice
const getInvoice = async (req, res) => {
    try {
        const { id } = req.params;

        const booking = await Booking.findById(id)
            .populate('item', 'title price')
            .populate('renter', 'name email')
            .populate('owner', 'name')
            .lean();

        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        // Check permissions
        if (booking.renter._id.toString() !== req.user.userId && 
            booking.owner._id.toString() !== req.user.userId && 
            req.user.role !== 'admin') {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        // Calculate invoice details
        const duration = Math.ceil((new Date(booking.endDate) - new Date(booking.startDate)) / (1000 * 60 * 60 * 24));
        const subtotal = booking.item.price * duration;
        const platformFee = subtotal * 0.05; // 5% platform fee
        const gst = (subtotal + platformFee) * 0.18; // 18% GST
        const total = subtotal + platformFee + gst + booking.deposit + booking.insuranceAmount;

        const invoice = {
            ...booking,
            invoiceNumber: `RLG${booking._id.toString().slice(-8).toUpperCase()}`,
            duration,
            subtotal,
            platformFee,
            gst,
            total,
            invoiceDate: new Date()
        };

        res.json({
            success: true,
            invoice
        });

    } catch (error) {
        console.error('Get invoice error:', error);
        res.status(500).json({
            error: 'Failed to generate invoice'
        });
    }
};

// Admin: Get all bookings
const getAllBookings = async (req, res) => {
    try {
        // Check admin role
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                error: 'Admin access required'
            });
        }

        const { page = 1, limit = 20, status = 'all' } = req.query;

        const filter = {};
        if (status !== 'all') {
            filter.status = status;
        }

        const bookings = await Booking.find(filter)
            .populate('item', 'title category price')
            .populate('renter', 'name email')
            .populate('owner', 'name email')
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit))
            .lean();

        const totalBookings = await Booking.countDocuments(filter);

        res.json({
            success: true,
            bookings,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(totalBookings / Number(limit)),
                totalBookings
            }
        });

    } catch (error) {
        console.error('Get all bookings error:', error);
        res.status(500).json({
            error: 'Failed to fetch all bookings'
        });
    }
};

// Admin: Resolve dispute
const resolveDispute = async (req, res) => {
    try {
        // Check admin role
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                error: 'Admin access required'
            });
        }

        const { id } = req.params;
        const { resolution, refundAmount = 0, notes = '' } = req.body;

        const booking = await Booking.findById(id);
        if (!booking) {
            return res.status(404).json({
                error: 'Booking not found'
            });
        }

        if (booking.status !== 'dispute') {
            return res.status(400).json({
                error: 'Booking is not in dispute status'
            });
        }

        booking.status = 'completed';
        booking.refundAmount = Number(refundAmount);
        booking.notes = `${booking.notes || ''} Admin resolution: ${resolution}. ${notes}`.trim();
        await booking.save();

        res.json({
            success: true,
            message: 'Dispute resolved successfully'
        });

    } catch (error) {
        console.error('Resolve dispute error:', error);
        res.status(500).json({
            error: 'Failed to resolve dispute'
        });
    }
};

module.exports = {
    createBooking,
    getUserBookings,
    getOwnerBookings,
    getBookingById,
    updateBookingStatus,
    cancelBooking,
    confirmPickup,
    confirmReturn,
    reportDamage,
    addReview,
    getInvoice,
    getAllBookings,
    resolveDispute
};
