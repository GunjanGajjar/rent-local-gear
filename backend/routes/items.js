const express = require('express');
const itemController = require('../controllers/itemController');
const { auth } = require('../middleware/auth');
const multer = require('multer');

const router = express.Router();

// Configure multer for image uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit per file
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'), false);
        }
    }
});

// Public routes
router.get('/', itemController.getItems);
router.get('/search', itemController.searchItems);
router.get('/categories', itemController.getCategories);
router.get('/featured', itemController.getFeaturedItems);
router.get('/popular', itemController.getPopularItems);
router.get('/:id', itemController.getItemById);
router.get('/:id/reviews', itemController.getItemReviews);
router.get('/:id/availability', itemController.getItemAvailability);

// Protected routes - require authentication
router.use(auth);

// Item management
router.post('/', upload.array('images', 5), itemController.createItem);
router.put('/:id', upload.array('images', 5), itemController.updateItem);
router.delete('/:id', itemController.deleteItem);
router.post('/:id/favorite', itemController.toggleFavorite);
router.get('/owner/my-items', itemController.getOwnerItems);
router.put('/:id/availability', itemController.updateAvailability);
router.post('/:id/report', itemController.reportItem);

module.exports = router;
