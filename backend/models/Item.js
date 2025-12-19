const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Item title is required'],
        trim: true,
        minlength: [5, 'Title must be at least 5 characters'],
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Item description is required'],
        minlength: [20, 'Description must be at least 20 characters'],
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: [
            'Construction Equipment',
            'Electronics & Cameras',
            'Tools & Hardware',
            'Vehicles',
            'Home & Garden',
            'Sports Equipment',
            'Event Supplies',
            'Medical Equipment',
            'Musical Instruments',
            'Furniture'
        ]
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: [10, 'Price must be at least ₹10'],
        max: [100000, 'Price cannot exceed ₹1,00,000 per day']
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        enum: [
            'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 
            'Pune', 'Ahmedabad', 'Kolkata', 'Lucknow', 'Jaipur',
            'Indore', 'Nashik', 'Thane', 'Gurgaon', 'Noida',
            'Kochi', 'Coimbatore', 'Visakhapatnam', 'Agra', 'Kanpur'
        ]
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    images: [{
        type: String,
        validate: {
            validator: function(v) {
                return v.startsWith('https://res.cloudinary.com/') || v.length === 0;
            },
            message: 'Invalid image URL'
        }
    }],
    deposit: {
        type: Number,
        default: 0,
        min: [0, 'Deposit cannot be negative'],
        max: [500000, 'Deposit cannot exceed ₹5,00,000']
    },
    minDays: {
        type: Number,
        default: 1,
        min: [1, 'Minimum rental days must be at least 1']
    },
    maxDays: {
        type: Number,
        default: 30,
        min: [1, 'Maximum rental days must be at least 1'],
        validate: {
            validator: function(v) {
                return v >= this.minDays;
            },
            message: 'Maximum days must be greater than or equal to minimum days'
        }
    },
    availability: [{
        type: Date
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    reviewCount: {
        type: Number,
        default: 0
    },
    totalBookings: {
        type: Number,
        default: 0
    },
    totalEarnings: {
        type: Number,
        default: 0
    },
    featured: {
        type: Boolean,
        default: false
    },
    condition: {
        type: String,
        enum: ['New', 'Like New', 'Good', 'Fair'],
        default: 'Good'
    },
    specifications: {
        brand: String,
        model: String,
        year: Number,
        color: String,
        weight: String,
        dimensions: String
    },
    rules: [{
        type: String,
        maxlength: [200, 'Each rule cannot exceed 200 characters']
    }],
    insurance: {
        covered: { type: Boolean, default: false },
        provider: String,
        coverage: Number
    }
}, {
    timestamps: true
});

// Indexes for efficient querying
itemSchema.index({ category: 1, location: 1 });
itemSchema.index({ owner: 1 });
itemSchema.index({ price: 1 });
itemSchema.index({ rating: -1 });
itemSchema.index({ createdAt: -1 });
itemSchema.index({ featured: -1, createdAt: -1 });

// Virtual for formatted price
itemSchema.virtual('formattedPrice').get(function() {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(this.price);
});

// Update rating when review is added
itemSchema.methods.updateRating = async function(newRating) {
    const totalRating = (this.rating * this.reviewCount) + newRating;
    this.reviewCount += 1;
    this.rating = totalRating / this.reviewCount;
    await this.save();
};

module.exports = mongoose.model('Item', itemSchema);
