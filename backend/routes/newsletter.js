const express = require('express');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// In-memory storage for newsletter subscriptions (in production, use database)
let newsletterSubscriptions = [];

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

// POST /api/newsletter/subscribe - Subscribe to newsletter
router.post('/subscribe', [
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail()
        .toLowerCase(),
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
    body('interests')
        .optional()
        .isArray()
        .withMessage('Interests must be an array'),
    body('source')
        .optional()
        .isIn(['website', 'social', 'referral', 'other'])
        .withMessage('Invalid source')
], handleValidationErrors, async (req, res) => {
    try {
        const { email, firstName, lastName, interests, source } = req.body;

        // Check if email already exists
        const existingSubscription = newsletterSubscriptions.find(sub => sub.email === email);
        
        if (existingSubscription) {
            return res.status(409).json({
                success: false,
                message: 'Email address is already subscribed to our newsletter'
            });
        }

        // Create new subscription
        const subscription = {
            id: Date.now().toString(),
            email,
            firstName: firstName || '',
            lastName: lastName || '',
            interests: interests || [],
            source: source || 'website',
            subscribedAt: new Date(),
            status: 'active',
            confirmationToken: generateConfirmationToken(),
            confirmed: false
        };

        newsletterSubscriptions.push(subscription);

        // In a real application, you would:
        // 1. Save to database
        // 2. Send confirmation email
        // 3. Add to email marketing service (e.g., Mailchimp, SendGrid)

        // Simulate email sending
        await simulateEmailSending(subscription);

        res.status(201).json({
            success: true,
            data: {
                email: subscription.email,
                subscribedAt: subscription.subscribedAt
            },
            message: 'Successfully subscribed to newsletter! Please check your email to confirm your subscription.'
        });

    } catch (error) {
        console.error('Error subscribing to newsletter:', error);
        res.status(500).json({
            success: false,
            message: 'Error subscribing to newsletter',
            error: error.message
        });
    }
});

// GET /api/newsletter/confirm/:token - Confirm newsletter subscription
router.get('/confirm/:token', async (req, res) => {
    try {
        const { token } = req.params;

        const subscription = newsletterSubscriptions.find(sub => sub.confirmationToken === token);

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Invalid or expired confirmation token'
            });
        }

        if (subscription.confirmed) {
            return res.status(400).json({
                success: false,
                message: 'Email address is already confirmed'
            });
        }

        // Confirm subscription
        subscription.confirmed = true;
        subscription.confirmedAt = new Date();

        res.status(200).json({
            success: true,
            message: 'Email address confirmed successfully! Welcome to our newsletter.'
        });

    } catch (error) {
        console.error('Error confirming subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Error confirming subscription',
            error: error.message
        });
    }
});

// POST /api/newsletter/unsubscribe - Unsubscribe from newsletter
router.post('/unsubscribe', [
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail()
        .toLowerCase()
], handleValidationErrors, async (req, res) => {
    try {
        const { email } = req.body;

        const subscriptionIndex = newsletterSubscriptions.findIndex(sub => sub.email === email);

        if (subscriptionIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Email address not found in our newsletter subscribers'
            });
        }

        const subscription = newsletterSubscriptions[subscriptionIndex];

        if (subscription.status === 'unsubscribed') {
            return res.status(400).json({
                success: false,
                message: 'Email address is already unsubscribed'
            });
        }

        // Update subscription status
        subscription.status = 'unsubscribed';
        subscription.unsubscribedAt = new Date();

        res.status(200).json({
            success: true,
            message: 'Successfully unsubscribed from newsletter. We\'re sorry to see you go!'
        });

    } catch (error) {
        console.error('Error unsubscribing from newsletter:', error);
        res.status(500).json({
            success: false,
            message: 'Error unsubscribing from newsletter',
            error: error.message
        });
    }
});

// GET /api/newsletter/stats - Get newsletter statistics (admin only)
router.get('/stats', async (req, res) => {
    try {
        const stats = {
            totalSubscribers: newsletterSubscriptions.length,
            activeSubscribers: newsletterSubscriptions.filter(sub => sub.status === 'active').length,
            confirmedSubscribers: newsletterSubscriptions.filter(sub => sub.confirmed).length,
            unsubscribedCount: newsletterSubscriptions.filter(sub => sub.status === 'unsubscribed').length,
            subscriptionsBySource: getSubscriptionsBySource(),
            recentSubscriptions: getRecentSubscriptions(10)
        };

        res.status(200).json({
            success: true,
            data: stats,
            message: 'Newsletter statistics fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching newsletter stats:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching newsletter statistics',
            error: error.message
        });
    }
});

// GET /api/newsletter/subscribers - Get all subscribers (admin only)
router.get('/subscribers', async (req, res) => {
    try {
        const { page = 1, limit = 20, status, confirmed } = req.query;

        let filteredSubscriptions = [...newsletterSubscriptions];

        // Apply filters
        if (status) {
            filteredSubscriptions = filteredSubscriptions.filter(sub => sub.status === status);
        }

        if (confirmed !== undefined) {
            const isConfirmed = confirmed === 'true';
            filteredSubscriptions = filteredSubscriptions.filter(sub => sub.confirmed === isConfirmed);
        }

        // Sort by subscription date (newest first)
        filteredSubscriptions.sort((a, b) => new Date(b.subscribedAt) - new Date(a.subscribedAt));

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const totalSubscribers = filteredSubscriptions.length;
        const subscribers = filteredSubscriptions.slice(skip, skip + parseInt(limit));

        const totalPages = Math.ceil(totalSubscribers / parseInt(limit));

        res.status(200).json({
            success: true,
            data: {
                subscribers: subscribers.map(sub => ({
                    id: sub.id,
                    email: sub.email,
                    firstName: sub.firstName,
                    lastName: sub.lastName,
                    interests: sub.interests,
                    source: sub.source,
                    status: sub.status,
                    confirmed: sub.confirmed,
                    subscribedAt: sub.subscribedAt,
                    confirmedAt: sub.confirmedAt,
                    unsubscribedAt: sub.unsubscribedAt
                })),
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalSubscribers,
                    hasNextPage: parseInt(page) < totalPages,
                    hasPrevPage: parseInt(page) > 1,
                    limit: parseInt(limit)
                }
            },
            message: 'Newsletter subscribers fetched successfully'
        });

    } catch (error) {
        console.error('Error fetching newsletter subscribers:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching newsletter subscribers',
            error: error.message
        });
    }
});

// Helper functions
function generateConfirmationToken() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

async function simulateEmailSending(subscription) {
    // In a real application, you would use a service like SendGrid, Mailchimp, etc.
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log(`📧 Confirmation email sent to ${subscription.email}`);
            resolve();
        }, 500);
    });
}

function getSubscriptionsBySource() {
    const sources = {};
    newsletterSubscriptions.forEach(sub => {
        sources[sub.source] = (sources[sub.source] || 0) + 1;
    });
    return sources;
}

function getRecentSubscriptions(limit = 10) {
    return newsletterSubscriptions
        .sort((a, b) => new Date(b.subscribedAt) - new Date(a.subscribedAt))
        .slice(0, limit)
        .map(sub => ({
            email: sub.email,
            subscribedAt: sub.subscribedAt,
            source: sub.source,
            confirmed: sub.confirmed
        }));
}

module.exports = router;
