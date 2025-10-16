const express = require('express');
const { body, query, validationResult } = require('express-validator');
const User = require('../models/User');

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

// POST /api/users/register - Register new user
router.post('/register', [
    body('firstName')
        .notEmpty()
        .withMessage('First name is required')
        .trim()
        .isLength({ min: 1, max: 50 })
        .withMessage('First name must be between 1 and 50 characters'),
    body('lastName')
        .notEmpty()
        .withMessage('Last name is required')
        .trim()
        .isLength({ min: 1, max: 50 })
        .withMessage('Last name must be between 1 and 50 characters'),
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail()
        .toLowerCase(),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number')
], handleValidationErrors, async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        // Create new user
        const user = new User({
            firstName,
            lastName,
            email,
            password
        });

        await user.save();

        // Remove password from response
        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(201).json({
            success: true,
            data: { user: userResponse },
            message: 'User registered successfully'
        });

    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({
            success: false,
            message: 'Error registering user',
            error: error.message
        });
    }
});

// POST /api/users/login - User login
router.post('/login', [
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail()
        .toLowerCase(),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
], handleValidationErrors, async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user and include password for comparison
        const user = await User.findByEmail(email).select('+password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check if account is locked
        if (user.isLocked) {
            return res.status(423).json({
                success: false,
                message: 'Account is temporarily locked due to too many failed login attempts'
            });
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);
        
        if (!isPasswordValid) {
            await user.incLoginAttempts();
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Reset login attempts on successful login
        if (user.loginAttempts && user.loginAttempts > 0) {
            await user.resetLoginAttempts();
        }

        // Update last active
        user.lastActive = new Date();
        await user.save();

        // Remove password from response
        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(200).json({
            success: true,
            data: { user: userResponse },
            message: 'Login successful'
        });

    } catch (error) {
        console.error('Error logging in user:', error);
        res.status(500).json({
            success: false,
            message: 'Error logging in user',
            error: error.message
        });
    }
});

// GET /api/users/profile/:id - Get user profile
router.get('/profile/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id)
            .populate('enrolledCourses.course', 'title category level thumbnailUrl')
            .populate('favoriteResources', 'title category description thumbnailUrl');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Remove sensitive information
        const userResponse = user.toObject();
        delete userResponse.password;
        delete userResponse.loginAttempts;
        delete userResponse.lockUntil;
        delete userResponse.emailVerificationToken;
        delete userResponse.passwordResetToken;
        delete userResponse.passwordResetExpires;

        res.status(200).json({
            success: true,
            data: { user: userResponse },
            message: 'User profile fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching user profile:', error);
        
        if (error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID format'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error fetching user profile',
            error: error.message
        });
    }
});

// PUT /api/users/profile/:id - Update user profile
router.put('/profile/:id', [
    body('firstName')
        .optional()
        .trim()
        .isLength({ min: 1, max: 50 })
        .withMessage('First name must be between 1 and 50 characters'),
    body('lastName')
        .optional()
        .trim()
        .isLength({ min: 1, max: 50 })
        .withMessage('Last name must be between 1 and 50 characters'),
    body('profile.bio')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Bio cannot exceed 500 characters'),
    body('profile.title')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Title cannot exceed 100 characters'),
    body('profile.location')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Location cannot exceed 100 characters'),
    body('profile.website')
        .optional()
        .isURL()
        .withMessage('Please provide a valid website URL'),
    body('profile.skills')
        .optional()
        .isArray()
        .withMessage('Skills must be an array'),
    body('profile.experience')
        .optional()
        .isIn(['beginner', 'intermediate', 'advanced', 'expert'])
        .withMessage('Invalid experience level')
], handleValidationErrors, async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const user = await User.findById(id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Update user fields
        Object.keys(updates).forEach(key => {
            if (key === 'profile') {
                Object.keys(updates.profile).forEach(profileKey => {
                    user.profile[profileKey] = updates.profile[profileKey];
                });
            } else {
                user[key] = updates[key];
            }
        });

        await user.save();

        // Remove sensitive information
        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(200).json({
            success: true,
            data: { user: userResponse },
            message: 'Profile updated successfully'
        });

    } catch (error) {
        console.error('Error updating user profile:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating user profile',
            error: error.message
        });
    }
});

// POST /api/users/:id/enroll - Enroll user in a course
router.post('/:id/enroll', [
    body('courseId')
        .notEmpty()
        .withMessage('Course ID is required')
        .isMongoId()
        .withMessage('Invalid course ID format')
], handleValidationErrors, async (req, res) => {
    try {
        const { id } = req.params;
        const { courseId } = req.body;

        const user = await User.findById(id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        await user.enrollInCourse(courseId);

        res.status(200).json({
            success: true,
            data: { courseId, enrolledAt: new Date() },
            message: 'Successfully enrolled in course'
        });

    } catch (error) {
        console.error('Error enrolling user in course:', error);
        
        if (error.message === 'Already enrolled in this course') {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error enrolling in course',
            error: error.message
        });
    }
});

// PUT /api/users/:id/course-progress - Update course progress
router.put('/:id/course-progress', [
    body('courseId')
        .notEmpty()
        .withMessage('Course ID is required')
        .isMongoId()
        .withMessage('Invalid course ID format'),
    body('moduleIndex')
        .isInt({ min: 0 })
        .withMessage('Module index must be a non-negative integer'),
    body('lessonIndex')
        .isInt({ min: 0 })
        .withMessage('Lesson index must be a non-negative integer')
], handleValidationErrors, async (req, res) => {
    try {
        const { id } = req.params;
        const { courseId, moduleIndex, lessonIndex } = req.body;

        const user = await User.findById(id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        await user.updateCourseProgress(courseId, moduleIndex, lessonIndex);

        // Get updated enrollment info
        const enrollment = user.enrolledCourses.find(
            e => e.course.toString() === courseId
        );

        res.status(200).json({
            success: true,
            data: { 
                courseId, 
                progress: enrollment.progress,
                status: enrollment.status,
                completedLessons: enrollment.completedLessons.length
            },
            message: 'Course progress updated successfully'
        });

    } catch (error) {
        console.error('Error updating course progress:', error);
        
        if (error.message === 'Not enrolled in this course') {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error updating course progress',
            error: error.message
        });
    }
});

// POST /api/users/:id/achievements - Add achievement to user
router.post('/:id/achievements', [
    body('title')
        .notEmpty()
        .withMessage('Achievement title is required'),
    body('description')
        .optional()
        .trim(),
    body('icon')
        .optional()
        .trim()
], handleValidationErrors, async (req, res) => {
    try {
        const { id } = req.params;
        const achievementData = req.body;

        const user = await User.findById(id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        await user.addAchievement(achievementData);

        res.status(201).json({
            success: true,
            data: { achievement: achievementData },
            message: 'Achievement added successfully'
        });

    } catch (error) {
        console.error('Error adding achievement:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding achievement',
            error: error.message
        });
    }
});

// GET /api/users/stats - Get user statistics (admin only)
router.get('/admin/stats', async (req, res) => {
    try {
        const stats = await User.getStats();

        const additionalStats = await User.aggregate([
            {
                $group: {
                    _id: null,
                    avgEnrolledCourses: { $avg: { $size: '$enrolledCourses' } },
                    activeUsersLast30Days: {
                        $sum: {
                            $cond: [
                                { $gte: ['$lastActive', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        const registrationTrend = await User.aggregate([
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': -1, '_id.month': -1 } },
            { $limit: 12 }
        ]);

        res.status(200).json({
            success: true,
            data: {
                overview: { ...stats[0], ...additionalStats[0] },
                registrationTrend
            },
            message: 'User statistics fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching user stats:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching user statistics',
            error: error.message
        });
    }
});

module.exports = router;
