const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Indian cities list
const INDIAN_CITIES = [
    'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 
    'Pune', 'Ahmedabad', 'Kolkata', 'Lucknow', 'Jaipur',
    'Indore', 'Nashik', 'Thane', 'Gurgaon', 'Noida',
    'Kochi', 'Coimbatore', 'Visakhapatnam', 'Agra', 'Kanpur',
    'Surat', 'Vadodara', 'Rajkot', 'Bhopal', 'Ludhiana',
    'Patna', 'Vijayawada', 'Madurai', 'Meerut', 'Faridabad'
];

// Equipment categories
const ITEM_CATEGORIES = [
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
];

// Format currency to Indian Rupees
const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return '₹0';

    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

// Format number with Indian numbering system (lakhs, crores)
const formatIndianNumber = (num) => {
    if (!num && num !== 0) return '0';

    const number = Number(num);

    if (number >= 10000000) { // 1 crore
        return (number / 10000000).toFixed(1) + ' Cr';
    } else if (number >= 100000) { // 1 lakh
        return (number / 100000).toFixed(1) + ' L';
    } else if (number >= 1000) { // 1 thousand
        return (number / 1000).toFixed(1) + 'K';
    }

    return number.toString();
};

// Validate Indian phone number
const validateIndianPhone = (phone) => {
    if (!phone) return false;

    // Remove all non-digits
    const cleanPhone = phone.replace(/\D/g, '');

    // Check various Indian phone number formats
    const patterns = [
        /^[6-9]\d{9}$/, // 10 digits starting with 6-9
        /^91[6-9]\d{9}$/, // with country code 91
        /^\+91[6-9]\d{9}$/ // with +91
    ];

    return patterns.some(pattern => pattern.test(cleanPhone));
};

// Validate email
const validateEmail = (email) => {
    if (!email) return false;

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.toLowerCase());
};

// Generate random string
const generateRandomString = (length = 10) => {
    return crypto.randomBytes(Math.ceil(length / 2))
        .toString('hex')
        .slice(0, length);
};

// Generate OTP
const generateOTP = (length = 6) => {
    const digits = '0123456789';
    let otp = '';

    for (let i = 0; i < length; i++) {
        otp += digits[Math.floor(Math.random() * 10)];
    }

    return otp;
};

// Hash data (for sensitive information)
const hashData = (data, algorithm = 'sha256') => {
    return crypto.createHash(algorithm).update(data.toString()).digest('hex');
};

// Calculate distance between two coordinates (in km)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return Math.round(distance * 100) / 100; // Round to 2 decimal places
};

// Calculate rental duration in days
const calculateRentalDuration = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

// Calculate rental total amount
const calculateRentalAmount = (pricePerDay, startDate, endDate, deposit = 0, insuranceAmount = 0) => {
    const duration = calculateRentalDuration(startDate, endDate);
    const subtotal = pricePerDay * duration;
    const platformFee = subtotal * 0.05; // 5% platform fee
    const gst = (subtotal + platformFee) * 0.18; // 18% GST

    return {
        duration,
        subtotal,
        platformFee: Math.round(platformFee),
        gst: Math.round(gst),
        deposit,
        insuranceAmount,
        total: Math.round(subtotal + platformFee + gst + deposit + insuranceAmount)
    };
};

// Sanitize input data
const sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;

    return input
        .trim()
        .replace(/[<>]/g, '') // Remove potential HTML tags
        .replace(/javascript:/gi, '') // Remove javascript: URLs
        .replace(/on\w+=/gi, ''); // Remove event handlers
};

// Validate date range
const validateDateRange = (startDate, endDate, minDays = 1, maxDays = 30) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    // Check if dates are valid
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return { valid: false, error: 'Invalid date format' };
    }

    // Check if start date is not in the past
    if (start < now) {
        return { valid: false, error: 'Start date cannot be in the past' };
    }

    // Check if end date is after start date
    if (end <= start) {
        return { valid: false, error: 'End date must be after start date' };
    }

    // Check duration limits
    const duration = calculateRentalDuration(startDate, endDate);

    if (duration < minDays) {
        return { valid: false, error: `Minimum rental period is ${minDays} days` };
    }

    if (duration > maxDays) {
        return { valid: false, error: `Maximum rental period is ${maxDays} days` };
    }

    return { valid: true, duration };
};

// Generate booking reference number
const generateBookingReference = (prefix = 'RLG') => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `${prefix}${timestamp}${random}`.toUpperCase();
};

// Check if time is within business hours (9 AM to 8 PM IST)
const isBusinessHours = (date = new Date()) => {
    const istDate = new Date(date.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const hour = istDate.getHours();
    const day = istDate.getDay(); // 0 = Sunday, 6 = Saturday

    // Monday to Saturday, 9 AM to 8 PM
    return day >= 1 && day <= 6 && hour >= 9 && hour < 20;
};

// Format date for Indian context
const formatIndianDate = (date, options = {}) => {
    const defaultOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'Asia/Kolkata'
    };

    return new Date(date).toLocaleDateString('en-IN', { ...defaultOptions, ...options });
};

// Format time for Indian context
const formatIndianTime = (date, options = {}) => {
    const defaultOptions = {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
        hour12: true
    };

    return new Date(date).toLocaleTimeString('en-IN', { ...defaultOptions, ...options });
};

// Get Indian state from city
const getStateFromCity = (city) => {
    const cityStateMap = {
        'Mumbai': 'Maharashtra',
        'Pune': 'Maharashtra',
        'Nashik': 'Maharashtra',
        'Thane': 'Maharashtra',
        'Delhi': 'Delhi',
        'Gurgaon': 'Haryana',
        'Noida': 'Uttar Pradesh',
        'Bengaluru': 'Karnataka',
        'Chennai': 'Tamil Nadu',
        'Hyderabad': 'Telangana',
        'Ahmedabad': 'Gujarat',
        'Kolkata': 'West Bengal',
        'Lucknow': 'Uttar Pradesh',
        'Jaipur': 'Rajasthan',
        'Indore': 'Madhya Pradesh',
        'Kochi': 'Kerala',
        'Coimbatore': 'Tamil Nadu',
        'Visakhapatnam': 'Andhra Pradesh',
        'Agra': 'Uttar Pradesh',
        'Kanpur': 'Uttar Pradesh'
    };

    return cityStateMap[city] || '';
};

// Generate invoice number
const generateInvoiceNumber = (bookingId) => {
    const date = new Date();
    const year = date.getFullYear().toString().substr(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const id = bookingId.toString().slice(-6).toUpperCase();

    return `RLG${year}${month}${id}`;
};

// Pagination helper
const getPaginationData = (page, limit, total) => {
    const currentPage = Number(page) || 1;
    const itemsPerPage = Number(limit) || 10;
    const totalPages = Math.ceil(total / itemsPerPage);

    return {
        currentPage,
        totalPages,
        totalItems: total,
        itemsPerPage,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        prevPage: currentPage > 1 ? currentPage - 1 : null
    };
};

// Error response helper
const createErrorResponse = (message, statusCode = 500, details = null) => {
    return {
        error: message,
        status: statusCode,
        timestamp: new Date().toISOString(),
        ...(details && { details })
    };
};

// Success response helper
const createSuccessResponse = (data, message = 'Success') => {
    return {
        success: true,
        message,
        data,
        timestamp: new Date().toISOString()
    };
};

// Rate limiting helper
const createRateLimitKey = (identifier, action) => {
    return `rate_limit:${action}:${identifier}`;
};

// Clean expired data (utility function)
const isExpired = (date, expirationHours = 24) => {
    const now = new Date();
    const expiry = new Date(date);
    expiry.setHours(expiry.getHours() + expirationHours);
    return now > expiry;
};

module.exports = {
    INDIAN_CITIES,
    ITEM_CATEGORIES,
    formatCurrency,
    formatIndianNumber,
    validateIndianPhone,
    validateEmail,
    generateRandomString,
    generateOTP,
    hashData,
    calculateDistance,
    calculateRentalDuration,
    calculateRentalAmount,
    sanitizeInput,
    validateDateRange,
    generateBookingReference,
    isBusinessHours,
    formatIndianDate,
    formatIndianTime,
    getStateFromCity,
    generateInvoiceNumber,
    getPaginationData,
    createErrorResponse,
    createSuccessResponse,
    createRateLimitKey,
    isExpired
};
