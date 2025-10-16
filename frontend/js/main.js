// Main JavaScript file for DevOps Bootcamp website

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize application
function initializeApp() {
    initializeNavigation();
    initializeScrollAnimations();
    initializeResourceFilters();
    loadResources();
    initializeHeroAnimations();
    initializeFormHandlers();
    initializeScrollEffects();
}

// Navigation functionality
function initializeNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const navbar = document.querySelector('.navbar');

    // Mobile menu toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });

    // Navbar scroll effect
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Scroll animations
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    }, observerOptions);

    // Add scroll animation class to elements
    const animateElements = document.querySelectorAll('.feature-card, .resource-card, .course-card');
    animateElements.forEach(el => {
        el.classList.add('scroll-animate');
        observer.observe(el);
    });
}

// Resource filtering
function initializeResourceFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const resourcesGrid = document.getElementById('resources-grid');

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');

            const filterValue = this.getAttribute('data-filter');
            filterResources(filterValue);
        });
    });
}

// Filter resources function
function filterResources(filter) {
    const resourceCards = document.querySelectorAll('.resource-card');
    
    resourceCards.forEach(card => {
        const category = card.getAttribute('data-category');
        
        if (filter === 'all' || category === filter) {
            card.style.display = 'block';
            card.classList.add('fade-in');
        } else {
            card.style.display = 'none';
            card.classList.remove('fade-in');
        }
    });
}

// Load resources dynamically
function loadResources() {
    const resourcesGrid = document.getElementById('resources-grid');
    
    // Sample resources data (in a real app, this would come from an API)
    const resources = [
        {
            id: 1,
            title: "Docker Complete Guide",
            description: "Master containerization with Docker from basics to advanced concepts",
            category: "tutorial",
            icon: "fab fa-docker",
            author: "DevOps Team",
            date: "2025-01-15"
        },
        {
            id: 2,
            title: "Kubernetes Deployment Guide",
            description: "Learn how to deploy and manage applications with Kubernetes",
            category: "guide",
            icon: "fab fa-kubernetes",
            author: "Cloud Expert",
            date: "2025-01-10"
        },
        {
            id: 3,
            title: "AWS CLI Cheat Sheet",
            description: "Essential AWS CLI commands for DevOps engineers",
            category: "tool",
            icon: "fab fa-aws",
            author: "AWS Specialist",
            date: "2025-01-08"
        },
        {
            id: 4,
            title: "CI/CD Pipeline Setup",
            description: "Step-by-step guide to setting up CI/CD pipelines with Jenkins",
            category: "tutorial",
            icon: "fas fa-code-branch",
            author: "DevOps Engineer",
            date: "2025-01-05"
        },
        {
            id: 5,
            title: "Terraform Best Practices",
            description: "Infrastructure as Code best practices with Terraform",
            category: "guide",
            icon: "fas fa-layer-group",
            author: "Infrastructure Expert",
            date: "2025-01-03"
        },
        {
            id: 6,
            title: "Monitoring Stack Setup",
            description: "Complete monitoring solution with Prometheus and Grafana",
            category: "tool",
            icon: "fas fa-chart-line",
            author: "Monitoring Specialist",
            date: "2025-01-01"
        }
    ];

    // Clear existing content
    resourcesGrid.innerHTML = '';

    // Generate resource cards
    resources.forEach(resource => {
        const resourceCard = createResourceCard(resource);
        resourcesGrid.appendChild(resourceCard);
    });
}

// Create resource card element
function createResourceCard(resource) {
    const card = document.createElement('div');
    card.className = 'resource-card';
    card.setAttribute('data-category', resource.category);
    
    card.innerHTML = `
        <div class="resource-image">
            <i class="${resource.icon}"></i>
        </div>
        <div class="resource-content">
            <span class="resource-category">${resource.category}</span>
            <h3>${resource.title}</h3>
            <p>${resource.description}</p>
            <div class="resource-meta">
                <span>By ${resource.author}</span>
                <span>${formatDate(resource.date)}</span>
            </div>
        </div>
    `;

    // Add click handler
    card.addEventListener('click', function() {
        openResourceModal(resource);
    });

    return card;
}

// Format date helper
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Open resource modal (placeholder for future implementation)
function openResourceModal(resource) {
    // This would open a modal with detailed resource information
    console.log('Opening resource:', resource.title);
    alert(`Opening: ${resource.title}\n\nThis feature will be implemented in the next iteration!`);
}

// Hero animations
function initializeHeroAnimations() {
    const floatingCards = document.querySelectorAll('.floating-card');
    
    // Add random rotation and scale effects
    floatingCards.forEach((card, index) => {
        const randomDelay = Math.random() * 2;
        card.style.animationDelay = `${randomDelay}s`;
        
        // Add hover effects
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1) rotate(5deg)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
        });
    });

    // Animate hero stats on scroll
    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) {
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounters();
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(heroStats);
    }
}

// Animate counters
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = parseInt(counter.textContent);
        const duration = 2000; // 2 seconds
        const step = target / (duration / 16); // 60fps
        let current = 0;
        
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                counter.textContent = target + '+';
                clearInterval(timer);
            } else {
                counter.textContent = Math.floor(current) + '+';
            }
        }, 16);
    });
}

// Form handlers
function initializeFormHandlers() {
    const newsletterForm = document.querySelector('.newsletter-form');
    
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleNewsletterSubmission(this);
        });
    }

    // Button click handlers
    const ctaButtons = document.querySelectorAll('.btn');
    ctaButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            const buttonText = this.textContent.trim();
            
            switch(buttonText) {
                case 'Start Learning':
                    handleStartLearning();
                    break;
                case 'Watch Demo':
                    handleWatchDemo();
                    break;
                case 'Join Community':
                    handleJoinCommunity();
                    break;
                case 'Start Course':
                    handleStartCourse(this);
                    break;
                default:
                    console.log('Button clicked:', buttonText);
            }
        });
    });
}

// Newsletter submission handler
function handleNewsletterSubmission(form) {
    const email = form.querySelector('input[type="email"]').value;
    
    if (!email) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }

    // Simulate API call
    showNotification('Processing...', 'info');
    
    setTimeout(() => {
        showNotification('Successfully subscribed to newsletter!', 'success');
        form.reset();
    }, 1500);
}

// Button action handlers
function handleStartLearning() {
    document.querySelector('#courses').scrollIntoView({ 
        behavior: 'smooth' 
    });
}

function handleWatchDemo() {
    showNotification('Demo video coming soon!', 'info');
}

function handleJoinCommunity() {
    document.querySelector('#community').scrollIntoView({ 
        behavior: 'smooth' 
    });
}

function handleStartCourse(button) {
    const courseCard = button.closest('.course-card');
    const courseTitle = courseCard.querySelector('h3').textContent;
    showNotification(`Starting "${courseTitle}" - Feature coming soon!`, 'info');
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;

    // Add styles
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '12px 20px',
        borderRadius: '8px',
        color: 'white',
        zIndex: '10000',
        maxWidth: '300px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
        transform: 'translateX(100%)',
        transition: 'transform 0.3s ease'
    });

    // Set background color based on type
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };
    notification.style.backgroundColor = colors[type] || colors.info;

    // Add to DOM
    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    // Add close handler
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    });

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Scroll effects
function initializeScrollEffects() {
    let ticking = false;

    function updateScrollEffects() {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;

        // Parallax effect for hero background
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.style.transform = `translateY(${rate}px)`;
        }

        ticking = false;
    }

    function requestScrollUpdate() {
        if (!ticking) {
            requestAnimationFrame(updateScrollEffects);
            ticking = true;
        }
    }

    window.addEventListener('scroll', requestScrollUpdate);
}

// Utility functions
function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func(...args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func(...args);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// API simulation functions (for future backend integration)
const API = {
    async getResources(filters = {}) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Return mock data (replace with actual API call)
        return {
            success: true,
            data: [],
            message: 'Resources fetched successfully'
        };
    },

    async subscribeNewsletter(email) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Return mock response (replace with actual API call)
        return {
            success: true,
            message: 'Successfully subscribed to newsletter'
        };
    },

    async getCourses() {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Return mock data (replace with actual API call)
        return {
            success: true,
            data: [],
            message: 'Courses fetched successfully'
        };
    }
};

// Export functions for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeApp,
        showNotification,
        API
    };
}
