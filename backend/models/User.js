const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true,
        maxlength: [50, 'First name cannot exceed 50 characters']
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true,
        maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email address'
        ]
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters long'],
        select: false // Don't include password in queries by default
    },
    avatar: {
        type: String,
        default: ''
    },
    role: {
        type: String,
        enum: {
            values: ['student', 'instructor', 'admin'],
            message: 'Role must be one of: student, instructor, admin'
        },
        default: 'student'
    },
    profile: {
        bio: {
            type: String,
            maxlength: [500, 'Bio cannot exceed 500 characters']
        },
        title: {
            type: String,
            maxlength: [100, 'Title cannot exceed 100 characters']
        },
        location: {
            type: String,
            maxlength: [100, 'Location cannot exceed 100 characters']
        },
        website: {
            type: String,
            maxlength: [200, 'Website URL cannot exceed 200 characters']
        },
        socialLinks: {
            linkedin: String,
            github: String,
            twitter: String
        },
        skills: [{
            type: String,
            trim: true
        }],
        experience: {
            type: String,
            enum: ['beginner', 'intermediate', 'advanced', 'expert'],
            default: 'beginner'
        },
        interests: [{
            type: String,
            trim: true
        }]
    },
    enrolledCourses: [{
        course: {
            type: mongoose.Schema.ObjectId,
            ref: 'Course',
            required: true
        },
        enrolledAt: {
            type: Date,
            default: Date.now
        },
        progress: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },
        completedLessons: [{
            moduleIndex: Number,
            lessonIndex: Number,
            completedAt: {
                type: Date,
                default: Date.now
            }
        }],
        status: {
            type: String,
            enum: ['active', 'completed', 'paused'],
            default: 'active'
        },
        rating: {
            type: Number,
            min: 1,
            max: 5
        },
        review: {
            type: String,
            maxlength: [500, 'Review cannot exceed 500 characters']
        }
    }],
    favoriteResources: [{
        type: mongoose.Schema.ObjectId,
        ref: 'Resource'
    }],
    achievements: [{
        title: {
            type: String,
            required: true
        },
        description: String,
        icon: String,
        earnedAt: {
            type: Date,
            default: Date.now
        }
    }],
    preferences: {
        emailNotifications: {
            type: Boolean,
            default: true
        },
        marketingEmails: {
            type: Boolean,
            default: false
        },
        theme: {
            type: String,
            enum: ['light', 'dark', 'auto'],
            default: 'light'
        },
        language: {
            type: String,
            default: 'en'
        }
    },
    subscription: {
        plan: {
            type: String,
            enum: ['free', 'premium', 'enterprise'],
            default: 'free'
        },
        status: {
            type: String,
            enum: ['active', 'inactive', 'cancelled'],
            default: 'active'
        },
        expiresAt: Date,
        stripeCustomerId: String,
        stripeSubscriptionId: String
    },
    loginAttempts: {
        type: Number,
        default: 0
    },
    lockUntil: Date,
    emailVerified: {
        type: Boolean,
        default: false
    },
    emailVerificationToken: String,
    passwordResetToken: String,
    passwordResetExpires: Date,
    lastActive: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'subscription.plan': 1 });
userSchema.index({ lastActive: -1 });
userSchema.index({ createdAt: -1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

// Virtual for initials
userSchema.virtual('initials').get(function() {
    return `${this.firstName.charAt(0)}${this.lastName.charAt(0)}`.toUpperCase();
});

// Virtual for account lock status
userSchema.virtual('isLocked').get(function() {
    return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Virtual for total courses enrolled
userSchema.virtual('totalEnrolledCourses').get(function() {
    return this.enrolledCourses.length;
});

// Virtual for completed courses count
userSchema.virtual('completedCoursesCount').get(function() {
    return this.enrolledCourses.filter(enrollment => enrollment.status === 'completed').length;
});

// Virtual for average course progress
userSchema.virtual('averageProgress').get(function() {
    if (this.enrolledCourses.length === 0) return 0;
    
    const totalProgress = this.enrolledCourses.reduce((sum, enrollment) => sum + enrollment.progress, 0);
    return Math.round(totalProgress / this.enrolledCourses.length);
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
    // Only hash password if it's been modified
    if (!this.isModified('password')) return next();
    
    try {
        // Hash password with cost of 12
        const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
        this.password = await bcrypt.hash(this.password, saltRounds);
        next();
    } catch (error) {
        next(error);
    }
});

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

// Instance method to handle failed login attempts
userSchema.methods.incLoginAttempts = function() {
    // If we have a previous lock that has expired, restart at 1
    if (this.lockUntil && this.lockUntil < Date.now()) {
        return this.updateOne({
            $set: {
                loginAttempts: 1
            },
            $unset: {
                lockUntil: 1
            }
        });
    }
    
    const updates = { $inc: { loginAttempts: 1 } };
    
    // If we're already at max attempts and it's not locked, lock the account
    if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
        updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 }; // 2 hours
    }
    
    return this.updateOne(updates);
};

// Instance method to reset login attempts
userSchema.methods.resetLoginAttempts = function() {
    return this.updateOne({
        $unset: {
            loginAttempts: 1,
            lockUntil: 1
        }
    });
};

// Instance method to enroll in a course
userSchema.methods.enrollInCourse = function(courseId) {
    const existingEnrollment = this.enrolledCourses.find(
        enrollment => enrollment.course.toString() === courseId.toString()
    );
    
    if (existingEnrollment) {
        throw new Error('Already enrolled in this course');
    }
    
    this.enrolledCourses.push({
        course: courseId,
        enrolledAt: new Date(),
        progress: 0,
        status: 'active'
    });
    
    return this.save();
};

// Instance method to update course progress
userSchema.methods.updateCourseProgress = function(courseId, moduleIndex, lessonIndex) {
    const enrollment = this.enrolledCourses.find(
        enrollment => enrollment.course.toString() === courseId.toString()
    );
    
    if (!enrollment) {
        throw new Error('Not enrolled in this course');
    }
    
    // Check if lesson is already completed
    const existingCompletion = enrollment.completedLessons.find(
        lesson => lesson.moduleIndex === moduleIndex && lesson.lessonIndex === lessonIndex
    );
    
    if (!existingCompletion) {
        enrollment.completedLessons.push({
            moduleIndex,
            lessonIndex,
            completedAt: new Date()
        });
        
        // Calculate new progress (this would need course data to be accurate)
        // For now, we'll use a simple calculation
        enrollment.progress = Math.min(100, enrollment.completedLessons.length * 10);
        
        // Mark as completed if progress is 100%
        if (enrollment.progress >= 100) {
            enrollment.status = 'completed';
        }
    }
    
    return this.save();
};

// Instance method to add achievement
userSchema.methods.addAchievement = function(achievementData) {
    const existingAchievement = this.achievements.find(
        achievement => achievement.title === achievementData.title
    );
    
    if (!existingAchievement) {
        this.achievements.push(achievementData);
        return this.save();
    }
    
    return Promise.resolve(this);
};

// Static method to find by email
userSchema.statics.findByEmail = function(email) {
    return this.findOne({ email: email.toLowerCase() });
};

// Static method to get user stats
userSchema.statics.getStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: null,
                totalUsers: { $sum: 1 },
                totalStudents: {
                    $sum: { $cond: [{ $eq: ['$role', 'student'] }, 1, 0] }
                },
                totalInstructors: {
                    $sum: { $cond: [{ $eq: ['$role', 'instructor'] }, 1, 0] }
                },
                premiumUsers: {
                    $sum: { $cond: [{ $eq: ['$subscription.plan', 'premium'] }, 1, 0] }
                }
            }
        }
    ]);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
