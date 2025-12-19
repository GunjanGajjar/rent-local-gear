const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Configure Cloudinary
const configureCloudinary = () => {
    if (!process.env.CLOUDINARY_CLOUD_NAME || 
        !process.env.CLOUDINARY_API_KEY || 
        !process.env.CLOUDINARY_API_SECRET) {
        console.error('❌ Cloudinary environment variables are not set');
        return false;
    }

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true
    });

    console.log('✅ Cloudinary configured successfully');
    return true;
};

// Initialize Cloudinary
configureCloudinary();

// Upload single image
const uploadImage = async (buffer, folder = 'rent-local-gear') => {
    try {
        return new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream(
                {
                    resource_type: 'image',
                    folder: folder,
                    transformation: [
                        { width: 800, height: 600, crop: 'fill', quality: 'auto' },
                        { fetch_format: 'auto' }
                    ],
                    allowed_formats: ['jpg', 'jpeg', 'png', 'webp']
                },
                (error, result) => {
                    if (error) {
                        console.error('Cloudinary upload error:', error);
                        reject(error);
                    } else {
                        resolve({
                            url: result.secure_url,
                            public_id: result.public_id,
                            width: result.width,
                            height: result.height,
                            format: result.format,
                            bytes: result.bytes
                        });
                    }
                }
            ).end(buffer);
        });
    } catch (error) {
        console.error('Image upload failed:', error);
        throw new Error('Failed to upload image');
    }
};

// Upload multiple images
const uploadMultipleImages = async (files, folder = 'rent-local-gear') => {
    try {
        const uploadPromises = files.map(file => 
            uploadImage(file.buffer, `${folder}/${Date.now()}-${Math.random()}`)
        );

        const results = await Promise.all(uploadPromises);
        return results;
    } catch (error) {
        console.error('Multiple images upload failed:', error);
        throw new Error('Failed to upload images');
    }
};

// Delete image
const deleteImage = async (publicId) => {
    try {
        const result = await cloudinary.uploader.destroy(publicId);

        if (result.result === 'ok') {
            console.log(`✅ Image deleted: ${publicId}`);
            return true;
        } else {
            console.warn(`⚠️ Failed to delete image: ${publicId}`);
            return false;
        }
    } catch (error) {
        console.error('Image deletion failed:', error);
        return false;
    }
};

// Generate thumbnail URL
const getThumbnailUrl = (originalUrl, width = 200, height = 150) => {
    try {
        return cloudinary.url(originalUrl, {
            transformation: [
                { width, height, crop: 'fill', quality: 'auto' },
                { fetch_format: 'auto' }
            ]
        });
    } catch (error) {
        console.error('Thumbnail generation failed:', error);
        return originalUrl;
    }
};

// Get optimized image URL
const getOptimizedUrl = (originalUrl, options = {}) => {
    const defaultOptions = {
        quality: 'auto',
        fetch_format: 'auto',
        width: 'auto',
        dpr: 'auto'
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
        return cloudinary.url(originalUrl, {
            transformation: [finalOptions]
        });
    } catch (error) {
        console.error('Image optimization failed:', error);
        return originalUrl;
    }
};

// Health check for Cloudinary
const checkCloudinaryHealth = async () => {
    try {
        const result = await cloudinary.api.ping();
        return { status: 'healthy', response: result };
    } catch (error) {
        return { status: 'unhealthy', error: error.message };
    }
};

module.exports = {
    cloudinary,
    uploadImage,
    uploadMultipleImages,
    deleteImage,
    getThumbnailUrl,
    getOptimizedUrl,
    checkCloudinaryHealth,
    configureCloudinary
};
