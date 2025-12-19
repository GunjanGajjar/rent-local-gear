const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [50, 'Name cannot exceed 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        validate: [validator.isEmail, 'Please provide a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters'],
        select: false
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        validate: {
            validator: function(v) {
                return /^[+]?[91]?[6-9]\d{9}$/.test(v);
            },
            message: 'Please provide a valid Indian phone number'
        }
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
    role: {
        type: String,
        enum: ['user', 'owner', 'admin'],
        default: 'user'
    },
    profileImage: {
        type: String,
        default: ''
    },
    verified: {
        type: Boolean,
        default: false
    },
    kycStatus: {
        type: String,
        enum: ['pending', 'verified', 'rejected'],
        default: 'pending'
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
    totalEarnings: {
        type: Number,
        default: 0
    },
    totalBookings: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date
    }
}, {
    timestamps: true
});

// Index for faster queries
userSchema.index({ email: 1 });
userSchema.index({ location: 1 });
userSchema.index({ role: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();

    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Get public profile
userSchema.methods.getPublicProfile = function() {
    return {
        id: this._id,
        name: this.name,
        location: this.location,
        profileImage: this.profileImage,
        rating: this.rating,
        reviewCount: this.reviewCount,
        verified: this.verified,
        kycStatus: this.kycStatus,
        role: this.role
    };
};

module.exports = mongoose.model('User', userSchema);
