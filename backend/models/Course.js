const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Course title is required'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Course description is required'],
        trim: true,
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    shortDescription: {
        type: String,
        required: [true, 'Short description is required'],
        trim: true,
        maxlength: [200, 'Short description cannot exceed 200 characters']
    },
    category: {
        type: String,
        required: [true, 'Course category is required'],
        enum: {
            values: ['docker', 'kubernetes', 'aws', 'azure', 'cicd', 'terraform', 'monitoring', 'security', 'general'],
            message: 'Category must be one of: docker, kubernetes, aws, azure, cicd, terraform, monitoring, security, general'
        }
    },
    level: {
        type: String,
        required: [true, 'Course level is required'],
        enum: {
            values: ['beginner', 'intermediate', 'advanced'],
            message: 'Level must be one of: beginner, intermediate, advanced'
        }
    },
    duration: {
        hours: {
            type: Number,
            required: [true, 'Duration in hours is required'],
            min: [1, 'Duration must be at least 1 hour'],
            max: [100, 'Duration cannot exceed 100 hours']
        },
        weeks: {
            type: Number,
            default: function() {
                return Math.ceil(this.duration.hours / 10); // Assume 10 hours per week
            }
        }
    },
    price: {
        amount: {
            type: Number,
            required: [true, 'Course price is required'],
            min: [0, 'Price cannot be negative']
        },
        currency: {
            type: String,
            default: 'USD',
            enum: ['USD', 'EUR', 'GBP']
        },
        discountPercent: {
            type: Number,
            min: [0, 'Discount cannot be negative'],
            max: [100, 'Discount cannot exceed 100%'],
            default: 0
        }
    },
    instructor: {
        name: {
            type: String,
            required: [true, 'Instructor name is required'],
            trim: true
        },
        bio: {
            type: String,
            maxlength: [500, 'Instructor bio cannot exceed 500 characters']
        },
        avatar: {
            type: String,
            default: ''
        },
        experience: {
            type: String,
            maxlength: [200, 'Experience description cannot exceed 200 characters']
        },
        socialLinks: {
            linkedin: String,
            github: String,
            twitter: String,
            website: String
        }
    },
    curriculum: [{
        module: {
            type: String,
            required: [true, 'Module name is required'],
            trim: true
        },
        lessons: [{
            title: {
                type: String,
                required: [true, 'Lesson title is required'],
                trim: true
            },
            duration: {
                type: Number, // in minutes
                required: [true, 'Lesson duration is required'],
                min: [1, 'Lesson duration must be at least 1 minute']
            },
            type: {
                type: String,
                enum: ['video', 'text', 'quiz', 'hands-on', 'project'],
                default: 'video'
            },
            preview: {
                type: Boolean,
                default: false
            }
        }]
    }],
    prerequisites: [{
        type: String,
        trim: true
    }],
    learningOutcomes: [{
        type: String,
        required: [true, 'Learning outcomes are required'],
        trim: true
    }],
    technologies: [{
        type: String,
        required: [true, 'Technologies covered are required'],
        trim: true
    }],
    tags: [{
        type: String,
        trim: true
    }],
    featured: {
        type: Boolean,
        default: false
    },
    published: {
        type: Boolean,
        default: false
    },
    enrollmentCount: {
        type: Number,
        default: 0
    },
    rating: {
        average: {
            type: Number,
            min: [0, 'Rating cannot be negative'],
            max: [5, 'Rating cannot exceed 5'],
            default: 0
        },
        count: {
            type: Number,
            default: 0
        }
    },
    reviews: [{
        user: {
            name: String,
            avatar: String
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },
        comment: {
            type: String,
            required: true,
            maxlength: [500, 'Review comment cannot exceed 500 characters']
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    thumbnailUrl: {
        type: String,
        default: ''
    },
    videoTrailerUrl: {
        type: String,
        default: ''
    },
    certificateOffered: {
        type: Boolean,
        default: true
    },
    metadata: {
        seoTitle: String,
        seoDescription: String,
        seoKeywords: [String]
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for better performance
courseSchema.index({ category: 1, published: 1 });
courseSchema.index({ level: 1, published: 1 });
courseSchema.index({ featured: 1, published: 1 });
courseSchema.index({ 'rating.average': -1 });
courseSchema.index({ enrollmentCount: -1 });
courseSchema.index({ createdAt: -1 });
courseSchema.index({ title: 'text', description: 'text', shortDescription: 'text' });

// Virtual for discounted price
courseSchema.virtual('discountedPrice').get(function() {
    if (this.price.discountPercent > 0) {
        return this.price.amount * (1 - this.price.discountPercent / 100);
    }
    return this.price.amount;
});

// Virtual for total lessons count
courseSchema.virtual('totalLessons').get(function() {
    return this.curriculum.reduce((total, module) => total + module.lessons.length, 0);
});

// Virtual for total course duration in minutes
courseSchema.virtual('totalDurationMinutes').get(function() {
    return this.curriculum.reduce((total, module) => {
        return total + module.lessons.reduce((moduleTotal, lesson) => moduleTotal + lesson.duration, 0);
    }, 0);
});

// Virtual for formatted price
courseSchema.virtual('formattedPrice').get(function() {
    const price = this.discountedPrice;
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: this.price.currency
    }).format(price);
});

// Static method to get featured courses
courseSchema.statics.getFeatured = function(limit = 6) {
    return this.find({ featured: true, published: true })
        .sort({ createdAt: -1 })
        .limit(limit);
};

// Static method to get popular courses
courseSchema.statics.getPopular = function(limit = 10) {
    return this.find({ published: true })
        .sort({ enrollmentCount: -1, 'rating.average': -1 })
        .limit(limit);
};

// Static method to get courses by category
courseSchema.statics.getByCategory = function(category, limit = 10) {
    return this.find({ category, published: true })
        .sort({ 'rating.average': -1, enrollmentCount: -1 })
        .limit(limit);
};

// Instance method to add review
courseSchema.methods.addReview = function(reviewData) {
    this.reviews.push(reviewData);
    
    // Recalculate rating
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.rating.average = totalRating / this.reviews.length;
    this.rating.count = this.reviews.length;
    
    return this.save();
};

// Instance method to increment enrollment
courseSchema.methods.incrementEnrollment = function() {
    this.enrollmentCount += 1;
    return this.save();
};

// Pre-save middleware
courseSchema.pre('save', function(next) {
    // Calculate weeks based on hours if not provided
    if (!this.duration.weeks) {
        this.duration.weeks = Math.ceil(this.duration.hours / 10);
    }
    
    // Generate SEO metadata if not provided
    if (!this.metadata.seoTitle) {
        this.metadata.seoTitle = `${this.title} | DevOps Bootcamp`;
    }
    
    if (!this.metadata.seoDescription) {
        this.metadata.seoDescription = this.shortDescription;
    }
    
    if (!this.metadata.seoKeywords || this.metadata.seoKeywords.length === 0) {
        this.metadata.seoKeywords = [...this.tags, ...this.technologies, this.category, this.level];
    }
    
    next();
});

const Course = mongoose.model('Course', courseSchema);

module.exports = Course;
