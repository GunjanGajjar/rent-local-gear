const Item = require('../models/Item');
const User = require('../models/User');
const Review = require('../models/Review');
const { uploadMultipleImages, deleteImage } = require('../config/cloudinary');

// Get all items with filters and pagination
const getItems = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 12,
            location,
            category,
            minPrice,
            maxPrice,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            search
        } = req.query;

        // Build filter object
        const filter = { isActive: true };

        if (location && location !== 'All') {
            filter.location = location;
        }

        if (category && category !== 'All') {
            filter.category = category;
        }

        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } }
            ];
        }

        // Sort options
        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

        const items = await Item.find(filter)
            .populate('owner', 'name profileImage rating reviewCount verified')
            .sort(sortOptions)
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit))
            .lean();

        const totalItems = await Item.countDocuments(filter);
        const totalPages = Math.ceil(totalItems / Number(limit));

        res.json({
            success: true,
            items,
            pagination: {
                currentPage: Number(page),
                totalPages,
                totalItems,
                hasNextPage: Number(page) < totalPages,
                hasPrevPage: Number(page) > 1
            }
        });

    } catch (error) {
        console.error('Get items error:', error);
        res.status(500).json({
            error: 'Failed to fetch items'
        });
    }
};

// Create new item
const createItem = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            price,
            location,
            deposit = 0,
            minDays = 1,
            maxDays = 30,
            condition = 'Good',
            specifications = {},
            rules = [],
            insurance = {}
        } = req.body;

        // Validate required fields
        if (!title || !description || !category || !price || !location) {
            return res.status(400).json({
                error: 'Required fields: title, description, category, price, location'
            });
        }

        // Upload images if provided
        let imageUrls = [];
        if (req.files && req.files.length > 0) {
            try {
                const uploadResults = await uploadMultipleImages(req.files, 'rent-local-gear/items');
                imageUrls = uploadResults.map(result => result.url);
            } catch (uploadError) {
                console.error('Image upload error:', uploadError);
                return res.status(400).json({
                    error: 'Failed to upload images. Please try again.'
                });
            }
        }

        // Create item
        const item = new Item({
            title: title.trim(),
            description: description.trim(),
            category,
            price: Number(price),
            location,
            owner: req.user.userId,
            images: imageUrls,
            deposit: Number(deposit),
            minDays: Number(minDays),
            maxDays: Number(maxDays),
            condition,
            specifications: typeof specifications === 'string' ? JSON.parse(specifications) : specifications,
            rules: Array.isArray(rules) ? rules : (typeof rules === 'string' ? JSON.parse(rules) : []),
            insurance: typeof insurance === 'string' ? JSON.parse(insurance) : insurance
        });

        await item.save();

        // Populate owner information
        await item.populate('owner', 'name profileImage rating reviewCount verified');

        res.status(201).json({
            success: true,
            message: 'Item created successfully',
            item
        });

    } catch (error) {
        console.error('Create item error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ error: messages.join(', ') });
        }

        res.status(500).json({
            error: 'Failed to create item'
        });
    }
};
const mongoose = require('mongoose');

// GET /api/items/:id - fetch item by id, plus owner and most recent reviews
const getItemById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('GetItemById: received id param:', id);

        // Validate ObjectId shape (defensive, avoids server error)
        if (!mongoose.Types.ObjectId.isValid(id)) {
            console.warn('Invalid ObjectId:', id);
            return res.status(404).json({ error: 'Item not found' });
        }

        // Attempt to find and join the owner fields
        const item = await Item.findById(id)
            .populate('owner', 'name profileImage rating reviewCount verified location totalBookings')
            .lean();

        if (!item) {
            console.warn('No item found for id:', id);
            return res.status(404).json({ error: 'Item not found' });
        }

        // Explicit check: if isActive === false, treat as unavailable
        if (item.hasOwnProperty('isActive') && item.isActive === false) {
            console.warn('Item is inactive:', id);
            return res.status(404).json({ error: 'Item is no longer available' });
        }

        // Try to fetch up to 5 recent reviews, never crash if error
        let reviews = [];
        try {
            reviews = await Review.find({ item: id, type: 'item' })
                .populate('reviewer', 'name profileImage')
                .sort({ createdAt: -1 })
                .limit(5)
                .lean();
        } catch (reviewErr) {
            console.error('Failed to load reviews for item:', id, reviewErr);
            reviews = []; // Return empty array if error
        }

        // Success response -- fully populated item and recent reviews
        res.json({
            success: true,
            item: {
                ...item,
                reviews
            }
        });

    } catch (error) {
        console.error('General fetch error for item id:', req.params?.id, error);
        res.status(500).json({ error: 'Failed to fetch item details' });
    }
};

module.exports = getItemById;

// Update item
const updateItem = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            title,
            description,
            category,
            price,
            location,
            deposit,
            minDays,
            maxDays,
            condition,
            specifications,
            rules,
            insurance,
            isActive
        } = req.body;

        // Find item and check ownership
        const item = await Item.findById(id);
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }

        if (item.owner.toString() !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Handle image uploads if new images provided
        let newImageUrls = [...item.images];
        if (req.files && req.files.length > 0) {
            try {
                const uploadResults = await uploadMultipleImages(req.files, 'rent-local-gear/items');
                const uploadedUrls = uploadResults.map(result => result.url);
                newImageUrls = [...newImageUrls, ...uploadedUrls];

                // Limit to 5 images maximum
                if (newImageUrls.length > 5) {
                    newImageUrls = newImageUrls.slice(-5);
                }
            } catch (uploadError) {
                console.error('Image upload error:', uploadError);
                return res.status(400).json({
                    error: 'Failed to upload new images'
                });
            }
        }

        // Update item
        const updateData = {
            ...(title && { title: title.trim() }),
            ...(description && { description: description.trim() }),
            ...(category && { category }),
            ...(price && { price: Number(price) }),
            ...(location && { location }),
            ...(deposit !== undefined && { deposit: Number(deposit) }),
            ...(minDays && { minDays: Number(minDays) }),
            ...(maxDays && { maxDays: Number(maxDays) }),
            ...(condition && { condition }),
            ...(specifications && { specifications: typeof specifications === 'string' ? JSON.parse(specifications) : specifications }),
            ...(rules && { rules: Array.isArray(rules) ? rules : JSON.parse(rules) }),
            ...(insurance && { insurance: typeof insurance === 'string' ? JSON.parse(insurance) : insurance }),
            ...(isActive !== undefined && { isActive }),
            images: newImageUrls
        };

        const updatedItem = await Item.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).populate('owner', 'name profileImage rating reviewCount verified');

        res.json({
            success: true,
            message: 'Item updated successfully',
            item: updatedItem
        });

    } catch (error) {
        console.error('Update item error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ error: messages.join(', ') });
        }

        res.status(500).json({
            error: 'Failed to update item'
        });
    }
};

// Delete item
const deleteItem = async (req, res) => {
    try {
        const { id } = req.params;

        const item = await Item.findById(id);
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }

        if (item.owner.toString() !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Soft delete - just deactivate
        item.isActive = false;
        await item.save();

        res.json({
            success: true,
            message: 'Item deleted successfully'
        });

    } catch (error) {
        console.error('Delete item error:', error);
        res.status(500).json({
            error: 'Failed to delete item'
        });
    }
};

// Get categories with item counts
const getCategories = async (req, res) => {
    try {
        const categories = await Item.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$category', count: { $sum: 1 }, avgPrice: { $avg: '$price' } } },
            { $sort: { count: -1 } }
        ]);

        const formattedCategories = categories.map(cat => ({
            name: cat._id,
            count: cat.count,
            avgPrice: Math.round(cat.avgPrice)
        }));

        res.json({
            success: true,
            categories: formattedCategories
        });

    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            error: 'Failed to fetch categories'
        });
    }
};

// Get featured items
const getFeaturedItems = async (req, res) => {
    try {
        const featuredItems = await Item.find({
            isActive: true,
            $or: [
                { featured: true },
                { rating: { $gte: 4.5 } },
                { totalBookings: { $gte: 10 } }
            ]
        })
        .populate('owner', 'name profileImage rating verified')
        .sort({ rating: -1, totalBookings: -1 })
        .limit(8)
        .lean();

        res.json({
            success: true,
            items: featuredItems
        });

    } catch (error) {
        console.error('Get featured items error:', error);
        res.status(500).json({
            error: 'Failed to fetch featured items'
        });
    }
};

// Get popular items
const getPopularItems = async (req, res) => {
    try {
        const popularItems = await Item.find({ isActive: true })
            .populate('owner', 'name profileImage rating verified')
            .sort({ totalBookings: -1, rating: -1 })
            .limit(8)
            .lean();

        res.json({
            success: true,
            items: popularItems
        });

    } catch (error) {
        console.error('Get popular items error:', error);
        res.status(500).json({
            error: 'Failed to fetch popular items'
        });
    }
};

// Search items
const searchItems = async (req, res) => {
    try {
      const { q, location, category, page = 1, limit = 12 } = req.query;
  
      const filter = { isActive: true };
      if (q && q.trim()) {
        filter.$or = [
          { title: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { category: { $regex: q, $options: 'i' } }
        ];
      }
      if (location && location !== 'All') {
        filter.location = location;
      }
      if (category && category !== 'All') {
        filter.category = category;
      }
  
      const items = await Item.find(filter)
        .populate('owner', 'name profileImage rating verified')
        .sort({ rating: -1, totalBookings: -1 })
        .limit(Number(limit))
        .skip((Number(page) - 1) * Number(limit))
        .lean();
  
      const totalItems = await Item.countDocuments(filter);
  
      res.json({
        success: true,
        items,
        pagination: {
          currentPage: Number(page),
          totalPages: Math.ceil(totalItems / Number(limit)),
          totalItems,
        },
      });
    } catch (error) {
      console.error('Search items error:', error);
      res.status(500).json({
        error: 'Failed to search items',
      });
    }
  };
  
// Get owner's items
const getOwnerItems = async (req, res) => {
    try {
        const { page = 1, limit = 12, status = 'all' } = req.query;

        const filter = { owner: req.user.userId };

        if (status !== 'all') {
            filter.isActive = status === 'active';
        }

        const items = await Item.find(filter)
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit))
            .lean();

        const totalItems = await Item.countDocuments(filter);

        res.json({
            success: true,
            items,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(totalItems / Number(limit)),
                totalItems
            }
        });

    } catch (error) {
        console.error('Get owner items error:', error);
        res.status(500).json({
            error: 'Failed to fetch your items'
        });
    }
};

// Toggle favorite (placeholder - would need user favorites model)
const toggleFavorite = async (req, res) => {
    try {
        res.json({
            success: true,
            message: 'Favorite toggled successfully'
        });
    } catch (error) {
        res.status(500).json({
            error: 'Failed to toggle favorite'
        });
    }
};

// Get item reviews
const getItemReviews = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10 } = req.query;

        const reviews = await Review.find({ item: id, type: 'item' })
            .populate('reviewer', 'name profileImage')
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit))
            .lean();

        const totalReviews = await Review.countDocuments({ item: id, type: 'item' });

        res.json({
            success: true,
            reviews,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(totalReviews / Number(limit)),
                totalReviews
            }
        });

    } catch (error) {
        console.error('Get item reviews error:', error);
        res.status(500).json({
            error: 'Failed to fetch reviews'
        });
    }
};

// Get item availability
const getItemAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const { month, year } = req.query;

        const item = await Item.findById(id);
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }

        // This would typically query bookings to get unavailable dates
        // For now, returning sample availability
        const availability = {
            unavailable: [], // Array of unavailable dates
            minDays: item.minDays,
            maxDays: item.maxDays
        };

        res.json({
            success: true,
            availability
        });

    } catch (error) {
        console.error('Get availability error:', error);
        res.status(500).json({
            error: 'Failed to fetch availability'
        });
    }
};

// Update availability
const updateAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const { availability } = req.body;

        const item = await Item.findById(id);
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }

        if (item.owner.toString() !== req.user.userId) {
            return res.status(403).json({ error: 'Access denied' });
        }

        item.availability = availability;
        await item.save();

        res.json({
            success: true,
            message: 'Availability updated successfully'
        });

    } catch (error) {
        console.error('Update availability error:', error);
        res.status(500).json({
            error: 'Failed to update availability'
        });
    }
};

// Report item
const reportItem = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason, description } = req.body;

        // This would typically create a report record
        // For now, just acknowledge the report

        res.json({
            success: true,
            message: 'Item reported successfully. We will review it shortly.'
        });

    } catch (error) {
        console.error('Report item error:', error);
        res.status(500).json({
            error: 'Failed to report item'
        });
    }
};

module.exports = {
    getItems,
    createItem,
    getItemById,
    updateItem,
    deleteItem,
    getCategories,
    getFeaturedItems,
    getPopularItems,
    searchItems,
    getOwnerItems,
    toggleFavorite,
    getItemReviews,
    getItemAvailability,
    updateAvailability,
    reportItem
};
