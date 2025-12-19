const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                error: 'Access denied. No token provided or invalid format.' 
            });
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        if (!token) {
            return res.status(401).json({ 
                error: 'Access denied. Token is empty.' 
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get user from database
        const user = await User.findById(decoded.userId).select('-password');

        if (!user) {
            return res.status(401).json({ 
                error: 'Token is valid but user no longer exists.' 
            });
        }

        if (!user.isActive) {
            return res.status(401).json({ 
                error: 'Account has been deactivated.' 
            });
        }

        // Add user to request object
        req.user = {
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
            name: user.name,
            location: user.location,
            verified: user.verified
        };

        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                error: 'Token has expired. Please login again.' 
            });
        }

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                error: 'Invalid token format.' 
            });
        }

        console.error('Auth middleware error:', error);
        return res.status(500).json({ 
            error: 'Authentication failed due to server error.' 
        });
    }
};

// Role-based authorization middleware
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                error: 'Authentication required.' 
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                error: 'Access denied. Insufficient permissions.' 
            });
        }

        next();
    };
};

// Check if user owns the resource
const checkOwnership = (resourceModel, resourceIdParam = 'id') => {
    return async (req, res, next) => {
        try {
            const resourceId = req.params[resourceIdParam];
            const resource = await resourceModel.findById(resourceId);

            if (!resource) {
                return res.status(404).json({ 
                    error: 'Resource not found.' 
                });
            }

            if (resource.owner.toString() !== req.user.userId && req.user.role !== 'admin') {
                return res.status(403).json({ 
                    error: 'Access denied. You can only manage your own resources.' 
                });
            }

            req.resource = resource;
            next();
        } catch (error) {
            console.error('Ownership check error:', error);
            return res.status(500).json({ 
                error: 'Failed to verify resource ownership.' 
            });
        }
    };
};

module.exports = { auth, authorize, checkOwnership };
