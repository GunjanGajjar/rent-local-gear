const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true
    },
    renter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    startDate: {
        type: Date,
        required: [true, 'Start date is required'],
        validate: {
            validator: function(v) {
                return v >= new Date();
            },
            message: 'Start date cannot be in the past'
        }
    },
    endDate: {
        type: Date,
        required: [true, 'End date is required'],
        validate: {
            validator: function(v) {
                return v > this.startDate;
            },
            message: 'End date must be after start date'
        }
    },
    totalAmount: {
        type: Number,
        required: true,
        min: [10, 'Total amount must be at least ₹10']
    },
    deposit: {
        type: Number,
        default: 0,
        min: 0
    },
    razorpayOrderId: String,
    paymentId: String,
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
        default: 'pending'
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled', 'dispute'],
        default: 'pending'
    },
    paymentMethod: {
        type: String,
        enum: ['UPI', 'Card', 'NetBanking', 'Wallet'],
        default: 'UPI'
    },
    insuranceOpted: {
        type: Boolean,
        default: false
    },
    insuranceAmount: {
        type: Number,
        default: 0
    },
    pickupLocation: {
        type: String,
        required: true
    },
    returnLocation: {
        type: String,
        required: true
    },
    pickupTime: Date,
    returnTime: Date,
    actualReturnTime: Date,
    handoverConfirmed: {
        type: Boolean,
        default: false
    },
    returnConfirmed: {
        type: Boolean,
        default: false
    },
    damageReported: {
        type: Boolean,
        default: false
    },
    damageDescription: String,
    damageImages: [String],
    damageCost: {
        type: Number,
        default: 0
    },
    refundAmount: {
        type: Number,
        default: 0
    },
    cancellationReason: String,
    notes: String,
    rating: {
        renterRating: { type: Number, min: 1, max: 5 },
        ownerRating: { type: Number, min: 1, max: 5 },
        itemRating: { type: Number, min: 1, max: 5 }
    },
    reviews: {
        renterReview: String,
        ownerReview: String,
        itemReview: String
    }
}, {
    timestamps: true
});

// Indexes
bookingSchema.index({ renter: 1, createdAt: -1 });
bookingSchema.index({ owner: 1, createdAt: -1 });
bookingSchema.index({ item: 1, startDate: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ paymentStatus: 1 });

// Virtual for booking duration
bookingSchema.virtual('duration').get(function() {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
});

// Virtual for formatted total amount
bookingSchema.virtual('formattedTotal').get(function() {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0
    }).format(this.totalAmount);
});

// Check if booking is active
bookingSchema.methods.isActive = function() {
    const now = new Date();
    return this.status === 'active' && 
           this.startDate <= now && 
           this.endDate >= now;
};

// Check if booking is overdue
bookingSchema.methods.isOverdue = function() {
    const now = new Date();
    return this.status === 'active' && this.endDate < now;
};

module.exports = mongoose.model('Booking', bookingSchema);
