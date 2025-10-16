const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Resource title is required'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Resource description is required'],
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    content: {
        type: String,
        required: [true, 'Resource content is required']
    },
    category: {
        type: String,
        required: [true, 'Resource category is required'],
        enum: {
            values: ['tutorial', 'guide', 'tool', 'article', 'video', 'book'],
            message: 'Category must be one of: tutorial, guide, tool, article, video, book'
        }
    },
    tags: [{
        type: String,
        trim: true
    }],
    difficulty: {
        type: String,
        enum: {
            values: ['beginner', 'intermediate', 'advanced'],
            message: 'Difficulty must be one of: beginner, intermediate, advanced'
        },
        default: 'beginner'
    },
    estimatedTime: {
        type: Number, // in minutes
        min: [1, 'Estimated time must be at least 1 minute'],
        max: [1440, 'Estimated time cannot exceed 24 hours']
    },
    author: {
        name: {
            type: String,
            required: [true, 'Author name is required'],
            trim: true
        },
        email: {
            type: String,
            trim: true,
            lowercase: true
        },
        avatar: {
            type: String,
            default: ''
        }
    },
    featured: {
        type: Boolean,
        default: false
    },
    published: {
        type: Boolean,
        default: true
    },
    views: {
        type: Number,
        default: 0
    },
    likes: {
        type: Number,
        default: 0
    },
    downloadCount: {
        type: Number,
        default: 0
    },
    fileUrl: {
        type: String,
        default: ''
    },
    thumbnailUrl: {
        type: String,
        default: ''
    },
    externalUrl: {
        type: String,
        default: ''
    },
    prerequisites: [{
        type: String,
        trim: true
    }],
    technologies: [{
        type: String,
        trim: true
    }],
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
resourceSchema.index({ category: 1, published: 1 });
resourceSchema.index({ tags: 1 });
resourceSchema.index({ difficulty: 1 });
resourceSchema.index({ featured: 1, published: 1 });
resourceSchema.index({ createdAt: -1 });
resourceSchema.index({ views: -1 });
resourceSchema.index({ title: 'text', description: 'text', content: 'text' });

// Virtual for formatted creation date
resourceSchema.virtual('formattedDate').get(function() {
    return this.createdAt.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
});

// Virtual for reading time estimation
resourceSchema.virtual('readingTime').get(function() {
    if (this.estimatedTime) {
        return this.estimatedTime;
    }
    
    // Estimate based on content length (average reading speed: 200 words per minute)
    const wordCount = this.content.split(' ').length;
    return Math.ceil(wordCount / 200);
});

// Static method to get featured resources
resourceSchema.statics.getFeatured = function(limit = 6) {
    return this.find({ featured: true, published: true })
        .sort({ createdAt: -1 })
        .limit(limit);
};

// Static method to get popular resources
resourceSchema.statics.getPopular = function(limit = 10) {
    return this.find({ published: true })
        .sort({ views: -1, likes: -1 })
        .limit(limit);
};

// Static method to get recent resources
resourceSchema.statics.getRecent = function(limit = 10) {
    return this.find({ published: true })
        .sort({ createdAt: -1 })
        .limit(limit);
};

// Instance method to increment views
resourceSchema.methods.incrementViews = function() {
    this.views += 1;
    return this.save();
};

// Instance method to increment likes
resourceSchema.methods.incrementLikes = function() {
    this.likes += 1;
    return this.save();
};

// Instance method to increment download count
resourceSchema.methods.incrementDownloads = function() {
    this.downloadCount += 1;
    return this.save();
};

// Pre-save middleware
resourceSchema.pre('save', function(next) {
    // Generate SEO metadata if not provided
    if (!this.metadata.seoTitle) {
        this.metadata.seoTitle = this.title;
    }
    
    if (!this.metadata.seoDescription) {
        this.metadata.seoDescription = this.description;
    }
    
    if (!this.metadata.seoKeywords || this.metadata.seoKeywords.length === 0) {
        this.metadata.seoKeywords = [...this.tags, ...this.technologies];
    }
    
    next();
});

const Resource = mongoose.model('Resource', resourceSchema);

module.exports = Resource;
