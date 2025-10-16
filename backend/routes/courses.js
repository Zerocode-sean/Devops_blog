const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Course = require('../models/Course');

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

// GET /api/courses - Get all courses with filtering and pagination
router.get('/', [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('category').optional().isIn(['docker', 'kubernetes', 'aws', 'azure', 'cicd', 'terraform', 'monitoring', 'security', 'general']).withMessage('Invalid category'),
    query('level').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
    query('search').optional().isString().withMessage('Search must be a string'),
    query('sort').optional().isIn(['newest', 'oldest', 'popular', 'rating', 'price-low', 'price-high']).withMessage('Invalid sort option')
], handleValidationErrors, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 12,
            category,
            level,
            search,
            sort = 'newest',
            featured,
            minPrice,
            maxPrice
        } = req.query;

        // Build filter object
        const filter = { published: true };

        if (category) filter.category = category;
        if (level) filter.level = level;
        if (featured === 'true') filter.featured = true;

        // Price filtering
        if (minPrice || maxPrice) {
            filter['price.amount'] = {};
            if (minPrice) filter['price.amount'].$gte = parseFloat(minPrice);
            if (maxPrice) filter['price.amount'].$lte = parseFloat(maxPrice);
        }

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
                sortObj = { enrollmentCount: -1 };
                break;
            case 'rating':
                sortObj = { 'rating.average': -1 };
                break;
            case 'price-low':
                sortObj = { 'price.amount': 1 };
                break;
            case 'price-high':
                sortObj = { 'price.amount': -1 };
                break;
            default:
                sortObj = { createdAt: -1 };
        }

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Execute query
        const [courses, totalCourses] = await Promise.all([
            Course.find(filter)
                .sort(sortObj)
                .skip(skip)
                .limit(parseInt(limit))
                .select('-curriculum'), // Exclude detailed curriculum for list view
            Course.countDocuments(filter)
        ]);

        // Calculate pagination info
        const totalPages = Math.ceil(totalCourses / parseInt(limit));
        const hasNextPage = parseInt(page) < totalPages;
        const hasPrevPage = parseInt(page) > 1;

        res.status(200).json({
            success: true,
            data: {
                courses,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalCourses,
                    hasNextPage,
                    hasPrevPage,
                    limit: parseInt(limit)
                }
            },
            message: 'Courses fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching courses:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching courses',
            error: error.message
        });
    }
});

// GET /api/courses/featured - Get featured courses
router.get('/featured', async (req, res) => {
    try {
        const { limit = 6 } = req.query;
        
        const courses = await Course.getFeatured(parseInt(limit));
        
        res.status(200).json({
            success: true,
            data: { courses },
            message: 'Featured courses fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching featured courses:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching featured courses',
            error: error.message
        });
    }
});

// GET /api/courses/popular - Get popular courses
router.get('/popular', async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        
        const courses = await Course.getPopular(parseInt(limit));
        
        res.status(200).json({
            success: true,
            data: { courses },
            message: 'Popular courses fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching popular courses:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching popular courses',
            error: error.message
        });
    }
});

// GET /api/courses/categories - Get course categories with counts
router.get('/categories', async (req, res) => {
    try {
        const categories = await Course.aggregate([
            { $match: { published: true } },
            { 
                $group: { 
                    _id: '$category', 
                    count: { $sum: 1 },
                    avgRating: { $avg: '$rating.average' },
                    avgPrice: { $avg: '$price.amount' }
                } 
            },
            { $sort: { count: -1 } }
        ]);

        res.status(200).json({
            success: true,
            data: { categories },
            message: 'Course categories fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching course categories:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching course categories',
            error: error.message
        });
    }
});

// GET /api/courses/:id - Get single course by ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        if (!course.published) {
            return res.status(404).json({
                success: false,
                message: 'Course not available'
            });
        }

        res.status(200).json({
            success: true,
            data: { course },
            message: 'Course fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching course:', error);
        
        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid course ID format'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error fetching course',
            error: error.message
        });
    }
});

// POST /api/courses - Create new course (admin/instructor only)
router.post('/', [
    body('title').notEmpty().withMessage('Title is required').isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
    body('description').notEmpty().withMessage('Description is required').isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
    body('shortDescription').notEmpty().withMessage('Short description is required').isLength({ max: 200 }).withMessage('Short description cannot exceed 200 characters'),
    body('category').isIn(['docker', 'kubernetes', 'aws', 'azure', 'cicd', 'terraform', 'monitoring', 'security', 'general']).withMessage('Invalid category'),
    body('level').isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
    body('duration.hours').isInt({ min: 1, max: 100 }).withMessage('Duration must be between 1 and 100 hours'),
    body('price.amount').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('instructor.name').notEmpty().withMessage('Instructor name is required'),
    body('learningOutcomes').isArray({ min: 1 }).withMessage('At least one learning outcome is required'),
    body('technologies').isArray({ min: 1 }).withMessage('At least one technology is required')
], handleValidationErrors, async (req, res) => {
    try {
        const courseData = req.body;

        const course = new Course(courseData);
        await course.save();

        res.status(201).json({
            success: true,
            data: { course },
            message: 'Course created successfully'
        });

    } catch (error) {
        console.error('Error creating course:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating course',
            error: error.message
        });
    }
});

// POST /api/courses/:id/enroll - Enroll in a course
router.post('/:id/enroll', async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body; // In real app, this would come from auth middleware

        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        if (!course.published) {
            return res.status(400).json({
                success: false,
                message: 'Course is not available for enrollment'
            });
        }

        // Increment enrollment count
        await course.incrementEnrollment();

        res.status(200).json({
            success: true,
            data: { 
                courseId: course._id,
                enrollmentCount: course.enrollmentCount
            },
            message: 'Successfully enrolled in course'
        });

    } catch (error) {
        console.error('Error enrolling in course:', error);
        res.status(500).json({
            success: false,
            message: 'Error enrolling in course',
            error: error.message
        });
    }
});

// POST /api/courses/:id/reviews - Add a review to a course
router.post('/:id/reviews', [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').notEmpty().withMessage('Review comment is required').isLength({ max: 500 }).withMessage('Comment cannot exceed 500 characters'),
    body('user.name').notEmpty().withMessage('User name is required')
], handleValidationErrors, async (req, res) => {
    try {
        const { id } = req.params;
        const reviewData = req.body;

        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        await course.addReview(reviewData);

        res.status(201).json({
            success: true,
            data: { 
                rating: course.rating,
                reviewsCount: course.reviews.length
            },
            message: 'Review added successfully'
        });

    } catch (error) {
        console.error('Error adding review:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding review',
            error: error.message
        });
    }
});

// GET /api/courses/:id/reviews - Get course reviews
router.get('/:id/reviews', [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], handleValidationErrors, async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, limit = 10 } = req.query;

        const course = await Course.findById(id).select('reviews rating');

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Calculate pagination for reviews
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const totalReviews = course.reviews.length;
        const reviews = course.reviews
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(skip, skip + parseInt(limit));

        const totalPages = Math.ceil(totalReviews / parseInt(limit));

        res.status(200).json({
            success: true,
            data: {
                reviews,
                rating: course.rating,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalReviews,
                    hasNextPage: parseInt(page) < totalPages,
                    hasPrevPage: parseInt(page) > 1,
                    limit: parseInt(limit)
                }
            },
            message: 'Course reviews fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching course reviews:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching course reviews',
            error: error.message
        });
    }
});

// GET /api/courses/stats - Get course statistics
router.get('/admin/stats', async (req, res) => {
    try {
        const stats = await Course.aggregate([
            {
                $group: {
                    _id: null,
                    totalCourses: { $sum: 1 },
                    publishedCourses: {
                        $sum: { $cond: [{ $eq: ['$published', true] }, 1, 0] }
                    },
                    totalEnrollments: { $sum: '$enrollmentCount' },
                    avgRating: { $avg: '$rating.average' },
                    avgPrice: { $avg: '$price.amount' }
                }
            }
        ]);

        const categoryStats = await Course.aggregate([
            { $match: { published: true } },
            { 
                $group: { 
                    _id: '$category', 
                    count: { $sum: 1 },
                    avgRating: { $avg: '$rating.average' },
                    totalEnrollments: { $sum: '$enrollmentCount' }
                } 
            },
            { $sort: { count: -1 } }
        ]);

        const levelStats = await Course.aggregate([
            { $match: { published: true } },
            { 
                $group: { 
                    _id: '$level', 
                    count: { $sum: 1 },
                    avgRating: { $avg: '$rating.average' }
                } 
            },
            { $sort: { count: -1 } }
        ]);

        res.status(200).json({
            success: true,
            data: { 
                overview: stats[0] || {},
                categories: categoryStats,
                levels: levelStats
            },
            message: 'Course statistics fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching course stats:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching course statistics',
            error: error.message
        });
    }
});

module.exports = router;
