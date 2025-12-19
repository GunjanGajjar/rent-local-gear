const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true
    },
    reviewer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reviewee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: [1, 'Rating must be at least 1'],
        max: [5, 'Rating cannot exceed 5']
    },
    comment: {
        type: String,
        required: [true, 'Review comment is required'],
        minlength: [10, 'Comment must be at least 10 characters'],
        maxlength: [500, 'Comment cannot exceed 500 characters']
    },
    type: {
        type: String,
        enum: ['item', 'owner', 'renter'],
        required: true
    },
    helpful: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        isHelpful: Boolean
    }],
    reported: {
        type: Boolean,
        default: false
    },
    reportReason: String,
    isVerified: {
        type: Boolean,
        default: true
    },
    response: {
        text: String,
        respondedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        respondedAt: Date
    }
}, {
    timestamps: true
});

// Indexes
reviewSchema.index({ item: 1, createdAt: -1 });
reviewSchema.index({ reviewer: 1 });
reviewSchema.index({ reviewee: 1 });
reviewSchema.index({ booking: 1 });
reviewSchema.index({ type: 1, rating: -1 });

// Prevent duplicate reviews for same booking
reviewSchema.index({ booking: 1, reviewer: 1, type: 1 }, { unique: true });

// Virtual for helpful count
reviewSchema.virtual('helpfulCount').get(function() {
    return this.helpful.filter(h => h.isHelpful).length;
});

// Method to check if user found review helpful
reviewSchema.methods.isHelpfulBy = function(userId) {
    const helpful = this.helpful.find(h => h.user.toString() === userId.toString());
    return helpful ? helpful.isHelpful : null;
};

// Static method to get average rating for an item
reviewSchema.statics.getAverageRating = async function(itemId) {
    const result = await this.aggregate([
        { $match: { item: mongoose.Types.ObjectId(itemId), type: 'item' } },
        { $group: { _id: null, averageRating: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    return result.length > 0 ? {
        average: Math.round(result[0].averageRating * 10) / 10,
        count: result[0].count
    } : { average: 0, count: 0 };
};

module.exports = mongoose.model('Review', reviewSchema);
