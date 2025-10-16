const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Resource = require('../models/Resource');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation errors',
            errors: errors.array()
        });
    }
    next();
};

// GET /api/resources - Get all resources with filtering and pagination
router.get('/', [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('category').optional().isIn(['tutorial', 'guide', 'tool', 'article', 'video', 'book']).withMessage('Invalid category'),
    query('difficulty').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid difficulty'),
    query('search').optional().isString().withMessage('Search must be a string'),
    query('sort').optional().isIn(['newest', 'oldest', 'popular', 'title']).withMessage('Invalid sort option')
], handleValidationErrors, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 12,
            category,
            difficulty,
            search,
            sort = 'newest',
            featured
        } = req.query;

        // Build filter object
        const filter = { published: true };

        if (category) filter.category = category;
        if (difficulty) filter.difficulty = difficulty;
        if (featured === 'true') filter.featured = true;

        // Build search query
        if (search) {
            filter.$text = { $search: search };
        }

        // Build sort object
        let sortObj = {};
        switch (sort) {
            case 'newest':
                sortObj = { createdAt: -1 };
                break;
            case 'oldest':
                sortObj = { createdAt: 1 };
                break;
            case 'popular':
                sortObj = { views: -1, likes: -1 };
                break;
            case 'title':
                sortObj = { title: 1 };
                break;
            default:
                sortObj = { createdAt: -1 };
        }

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Execute query
        const [resources, totalResources] = await Promise.all([
            Resource.find(filter)
                .sort(sortObj)
                .skip(skip)
                .limit(parseInt(limit))
                .select('-content'), // Exclude full content for list view
            Resource.countDocuments(filter)
        ]);

        // Calculate pagination info
        const totalPages = Math.ceil(totalResources / parseInt(limit));
        const hasNextPage = parseInt(page) < totalPages;
        const hasPrevPage = parseInt(page) > 1;

        res.status(200).json({
            success: true,
            data: {
                resources,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalResources,
                    hasNextPage,
                    hasPrevPage,
                    limit: parseInt(limit)
                }
            },
            message: 'Resources fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching resources:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching resources',
            error: error.message
        });
    }
});

// GET /api/resources/featured - Get featured resources
router.get('/featured', async (req, res) => {
    try {
        const { limit = 6 } = req.query;
        
        const resources = await Resource.getFeatured(parseInt(limit));
        
        res.status(200).json({
            success: true,
            data: { resources },
            message: 'Featured resources fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching featured resources:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching featured resources',
            error: error.message
        });
    }
});

// GET /api/resources/popular - Get popular resources
router.get('/popular', async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        
        const resources = await Resource.getPopular(parseInt(limit));
        
        res.status(200).json({
            success: true,
            data: { resources },
            message: 'Popular resources fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching popular resources:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching popular resources',
            error: error.message
        });
    }
});

// GET /api/resources/recent - Get recent resources
router.get('/recent', async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        
        const resources = await Resource.getRecent(parseInt(limit));
        
        res.status(200).json({
            success: true,
            data: { resources },
            message: 'Recent resources fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching recent resources:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching recent resources',
            error: error.message
        });
    }
});

// GET /api/resources/categories - Get resource categories with counts
router.get('/categories', async (req, res) => {
    try {
        const categories = await Resource.aggregate([
            { $match: { published: true } },
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.status(200).json({
            success: true,
            data: { categories },
            message: 'Resource categories fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching resource categories:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching resource categories',
            error: error.message
        });
    }
});

// GET /api/resources/:id - Get single resource by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const resource = await Resource.findById(id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        if (!resource.published) {
            return res.status(404).json({
                success: false,
                message: 'Resource not available'
            });
        }

        // Increment view count
        await resource.incrementViews();

        res.status(200).json({
            success: true,
            data: { resource },
            message: 'Resource fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching resource:', error);
        
        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid resource ID format'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error fetching resource',
            error: error.message
        });
    }
});

// POST /api/resources - Create new resource (admin only for now)
router.post('/', [
    body('title').notEmpty().withMessage('Title is required').isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
    body('description').notEmpty().withMessage('Description is required').isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
    body('content').notEmpty().withMessage('Content is required'),
    body('category').isIn(['tutorial', 'guide', 'tool', 'article', 'video', 'book']).withMessage('Invalid category'),
    body('difficulty').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid difficulty'),
    body('author.name').notEmpty().withMessage('Author name is required'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
    body('technologies').optional().isArray().withMessage('Technologies must be an array')
], handleValidationErrors, async (req, res) => {
    try {
        const resourceData = req.body;

        const resource = new Resource(resourceData);
        await resource.save();

        res.status(201).json({
            success: true,
            data: { resource },
            message: 'Resource created successfully'
        });

    } catch (error) {
        console.error('Error creating resource:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating resource',
            error: error.message
        });
    }
});

// PUT /api/resources/:id/like - Like a resource
router.put('/:id/like', async (req, res) => {
    try {
        const { id } = req.params;

        const resource = await Resource.findById(id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        await resource.incrementLikes();

        res.status(200).json({
            success: true,
            data: { 
                likes: resource.likes 
            },
            message: 'Resource liked successfully'
        });

    } catch (error) {
        console.error('Error liking resource:', error);
        res.status(500).json({
            success: false,
            message: 'Error liking resource',
            error: error.message
        });
    }
});

// PUT /api/resources/:id/download - Track resource download
router.put('/:id/download', async (req, res) => {
    try {
        const { id } = req.params;

        const resource = await Resource.findById(id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        await resource.incrementDownloads();

        res.status(200).json({
            success: true,
            data: { 
                downloadCount: resource.downloadCount 
            },
            message: 'Download tracked successfully'
        });

    } catch (error) {
        console.error('Error tracking download:', error);
        res.status(500).json({
            success: false,
            message: 'Error tracking download',
            error: error.message
        });
    }
});

// GET /api/resources/stats - Get resource statistics
router.get('/admin/stats', async (req, res) => {
    try {
        const stats = await Resource.aggregate([
            {
                $group: {
                    _id: null,
                    totalResources: { $sum: 1 },
                    publishedResources: {
                        $sum: { $cond: [{ $eq: ['$published', true] }, 1, 0] }
                    },
                    totalViews: { $sum: '$views' },
                    totalLikes: { $sum: '$likes' },
                    totalDownloads: { $sum: '$downloadCount' }
                }
            }
        ]);

        const categoryStats = await Resource.aggregate([
            { $match: { published: true } },
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.status(200).json({
            success: true,
            data: { 
                overview: stats[0] || {},
                categories: categoryStats
            },
            message: 'Resource statistics fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching resource stats:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching resource statistics',
            error: error.message
        });
    }
});

module.exports = router;
