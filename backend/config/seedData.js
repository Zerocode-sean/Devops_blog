const Resource = require('../models/Resource');
const Course = require('../models/Course');

// Create initial data if database is empty
async function createInitialData() {
    try {
        // Check if data already exists
        const resourceCount = await Resource.countDocuments();
        const courseCount = await Course.countDocuments();

        if (resourceCount === 0) {
            console.log('📚 Creating initial resources...');
            await createInitialResources();
        }

        if (courseCount === 0) {
            console.log('🎓 Creating initial courses...');
            await createInitialCourses();
        }

        if (resourceCount === 0 || courseCount === 0) {
            console.log('✅ Initial data created successfully');
        }

    } catch (error) {
        console.error('❌ Error creating initial data:', error);
    }
}

// Create initial resources
async function createInitialResources() {
    const resources = [
        {
            title: "Docker Fundamentals: Complete Beginner's Guide",
            description: "Learn Docker from scratch with hands-on examples and real-world scenarios. Perfect for beginners starting their containerization journey.",
            content: `# Docker Fundamentals

Docker is a containerization platform that allows developers to package applications and their dependencies into lightweight, portable containers.

## What is Docker?

Docker is a set of platform-as-a-service products that use OS-level virtualization to deliver software in packages called containers.

## Key Concepts

### Containers
- Lightweight, standalone packages that include everything needed to run an application
- Share the host OS kernel, making them more efficient than virtual machines

### Images
- Read-only templates used to create containers
- Built from Dockerfiles with layered architecture

### Dockerfile
- Text file containing instructions to build Docker images
- Uses simple commands like FROM, RUN, COPY, EXPOSE

## Getting Started

1. Install Docker Desktop
2. Pull your first image: \`docker pull hello-world\`
3. Run a container: \`docker run hello-world\`

## Common Commands

\`\`\`bash
# List running containers
docker ps

# List all containers
docker ps -a

# Build an image
docker build -t myapp .

# Run a container
docker run -d -p 8080:80 myapp

# Stop a container
docker stop <container-id>
\`\`\`

This guide provides a solid foundation for understanding Docker concepts and getting started with containerization.`,
            category: "tutorial",
            tags: ["docker", "containers", "beginner", "devops"],
            difficulty: "beginner",
            estimatedTime: 45,
            author: {
                name: "DevOps Team",
                email: "team@devopsbootcamp.com"
            },
            featured: true,
            published: true,
            views: 1250,
            likes: 89,
            downloadCount: 156,
            technologies: ["Docker", "Containers"],
            prerequisites: ["Basic command line knowledge"],
            thumbnailUrl: ""
        },
        {
            title: "Kubernetes Deployment Strategies",
            description: "Master different deployment strategies in Kubernetes including rolling updates, blue-green deployments, and canary releases.",
            content: `# Kubernetes Deployment Strategies

Learn various deployment strategies to ensure zero-downtime deployments and safe application updates.

## Rolling Updates

The default deployment strategy in Kubernetes that gradually replaces old pods with new ones.

### Advantages
- Zero downtime
- Gradual rollout
- Easy rollback

### Example
\`\`\`yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
spec:
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1
      maxSurge: 1
\`\`\`

## Blue-Green Deployment

Maintain two identical production environments (blue and green) and switch traffic between them.

### Process
1. Deploy new version to green environment
2. Test green environment
3. Switch traffic from blue to green
4. Keep blue as backup

## Canary Deployment

Gradually roll out changes to a subset of users before full deployment.

### Implementation
\`\`\`yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: canary-rollout
spec:
  strategy:
    canary:
      steps:
      - setWeight: 10
      - pause: {duration: 10m}
      - setWeight: 50
      - pause: {duration: 10m}
\`\`\`

Choose the right strategy based on your application requirements and risk tolerance.`,
            category: "guide",
            tags: ["kubernetes", "deployment", "devops", "k8s"],
            difficulty: "intermediate",
            estimatedTime: 60,
            author: {
                name: "Cloud Expert",
                email: "expert@devopsbootcamp.com"
            },
            featured: true,
            published: true,
            views: 892,
            likes: 67,
            downloadCount: 123,
            technologies: ["Kubernetes", "Docker", "CI/CD"],
            prerequisites: ["Basic Kubernetes knowledge", "Docker experience"]
        },
        {
            title: "AWS CLI Essential Commands Cheat Sheet",
            description: "A comprehensive reference of the most commonly used AWS CLI commands for DevOps engineers and cloud administrators.",
            content: `# AWS CLI Essential Commands

Quick reference for the most important AWS CLI commands every DevOps engineer should know.

## EC2 Commands

### List Instances
\`\`\`bash
# List all instances
aws ec2 describe-instances

# List running instances
aws ec2 describe-instances --filters "Name=instance-state-name,Values=running"

# List instances with specific tag
aws ec2 describe-instances --filters "Name=tag:Environment,Values=production"
\`\`\`

### Launch Instance
\`\`\`bash
aws ec2 run-instances \\
  --image-id ami-12345678 \\
  --count 1 \\
  --instance-type t2.micro \\
  --key-name my-key \\
  --security-group-ids sg-12345678
\`\`\`

## S3 Commands

### Bucket Operations
\`\`\`bash
# List buckets
aws s3 ls

# Create bucket
aws s3 mb s3://my-bucket-name

# Delete bucket
aws s3 rb s3://my-bucket-name --force
\`\`\`

### File Operations
\`\`\`bash
# Upload file
aws s3 cp file.txt s3://my-bucket/

# Download file
aws s3 cp s3://my-bucket/file.txt ./

# Sync directories
aws s3 sync ./local-folder s3://my-bucket/folder/
\`\`\`

## IAM Commands

### User Management
\`\`\`bash
# List users
aws iam list-users

# Create user
aws iam create-user --user-name johndoe

# Add user to group
aws iam add-user-to-group --user-name johndoe --group-name developers
\`\`\`

## CloudFormation Commands

\`\`\`bash
# Deploy stack
aws cloudformation deploy \\
  --template-file template.yaml \\
  --stack-name my-stack \\
  --capabilities CAPABILITY_IAM

# List stacks
aws cloudformation list-stacks

# Delete stack
aws cloudformation delete-stack --stack-name my-stack
\`\`\`

Keep this cheat sheet handy for quick reference during your AWS operations!`,
            category: "tool",
            tags: ["aws", "cli", "cloud", "cheat-sheet"],
            difficulty: "intermediate",
            estimatedTime: 30,
            author: {
                name: "AWS Specialist",
                email: "aws@devopsbootcamp.com"
            },
            featured: false,
            published: true,
            views: 2100,
            likes: 156,
            downloadCount: 340,
            technologies: ["AWS", "CLI", "Cloud"],
            prerequisites: ["AWS account", "AWS CLI installed"]
        },
        {
            title: "Jenkins CI/CD Pipeline Setup Tutorial",
            description: "Step-by-step guide to setting up a complete CI/CD pipeline using Jenkins, including integration with Git and automated testing.",
            content: `# Jenkins CI/CD Pipeline Setup

Learn how to create automated CI/CD pipelines with Jenkins for efficient software delivery.

## Prerequisites

- Jenkins server installed
- Git repository
- Basic understanding of version control

## Pipeline Overview

A typical CI/CD pipeline includes:
1. Source code checkout
2. Build application
3. Run tests
4. Deploy to staging
5. Deploy to production

## Jenkinsfile Example

\`\`\`groovy
pipeline {
    agent any
    
    stages {
        stage('Checkout') {
            steps {
                git 'https://github.com/your-repo/app.git'
            }
        }
        
        stage('Build') {
            steps {
                sh 'npm install'
                sh 'npm run build'
            }
        }
        
        stage('Test') {
            steps {
                sh 'npm test'
            }
            post {
                always {
                    publishTestResults testResultsPattern: 'test-results.xml'
                }
            }
        }
        
        stage('Deploy to Staging') {
            steps {
                sh 'docker build -t myapp:staging .'
                sh 'docker run -d -p 3001:3000 myapp:staging'
            }
        }
        
        stage('Deploy to Production') {
            when {
                branch 'main'
            }
            steps {
                input 'Deploy to production?'
                sh 'docker build -t myapp:prod .'
                sh 'docker run -d -p 3000:3000 myapp:prod'
            }
        }
    }
    
    post {
        success {
            mail to: 'team@company.com',
                 subject: 'Pipeline Success',
                 body: 'Build completed successfully!'
        }
        failure {
            mail to: 'team@company.com',
                 subject: 'Pipeline Failed',
                 body: 'Build failed. Please check the logs.'
        }
    }
}
\`\`\`

## Best Practices

1. **Use version control** for Jenkinsfiles
2. **Implement proper testing** at each stage
3. **Use environment-specific configurations**
4. **Implement proper error handling**
5. **Monitor pipeline performance**

## Plugins to Install

- Git Plugin
- Docker Plugin
- Blue Ocean (for better UI)
- Pipeline Stage View
- Email Extension

This setup provides a solid foundation for automating your software delivery process.`,
            category: "tutorial",
            tags: ["jenkins", "cicd", "automation", "devops"],
            difficulty: "intermediate",
            estimatedTime: 75,
            author: {
                name: "DevOps Engineer",
                email: "engineer@devopsbootcamp.com"
            },
            featured: true,
            published: true,
            views: 1456,
            likes: 98,
            downloadCount: 234,
            technologies: ["Jenkins", "Git", "Docker", "CI/CD"],
            prerequisites: ["Jenkins installation", "Git knowledge", "Basic scripting"]
        },
        {
            title: "Terraform Infrastructure as Code Best Practices",
            description: "Learn how to write maintainable, scalable Terraform code with industry best practices and real-world examples.",
            content: `# Terraform Best Practices

Master Infrastructure as Code with Terraform by following these proven best practices.

## Project Structure

Organize your Terraform code for maintainability:

\`\`\`
terraform/
├── environments/
│   ├── dev/
│   ├── staging/
│   └── prod/
├── modules/
│   ├── vpc/
│   ├── ec2/
│   └── rds/
└── shared/
    ├── variables.tf
    └── outputs.tf
\`\`\`

## State Management

### Remote State Backend

\`\`\`hcl
terraform {
  backend "s3" {
    bucket         = "my-terraform-state"
    key            = "prod/terraform.tfstate"
    region         = "us-west-2"
    encrypt        = true
    dynamodb_table = "terraform-locks"
  }
}
\`\`\`

### State Locking

Always use state locking to prevent concurrent modifications:

\`\`\`hcl
resource "aws_dynamodb_table" "terraform_locks" {
  name           = "terraform-locks"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "LockID"

  attribute {
    name = "LockID"
    type = "S"
  }
}
\`\`\`

## Module Design

### Input Variables

\`\`\`hcl
variable "environment" {
  description = "Environment name"
  type        = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be dev, staging, or prod."
  }
}

variable "instance_count" {
  description = "Number of instances to create"
  type        = number
  default     = 1
  
  validation {
    condition     = var.instance_count > 0 && var.instance_count <= 10
    error_message = "Instance count must be between 1 and 10."
  }
}
\`\`\`

### Outputs

\`\`\`hcl
output "vpc_id" {
  description = "ID of the VPC"
  value       = aws_vpc.main.id
}

output "private_subnet_ids" {
  description = "IDs of the private subnets"
  value       = aws_subnet.private[*].id
}
\`\`\`

## Security Best Practices

1. **Never hardcode secrets**
2. **Use IAM roles instead of access keys**
3. **Enable resource encryption**
4. **Implement least privilege access**
5. **Tag all resources**

### Example with Proper Tagging

\`\`\`hcl
resource "aws_instance" "web" {
  ami           = var.ami_id
  instance_type = var.instance_type

  tags = {
    Name        = "\${var.environment}-web-server"
    Environment = var.environment
    Project     = var.project_name
    Owner       = var.owner
    ManagedBy   = "terraform"
  }
}
\`\`\`

## Testing

Use \`terraform plan\` extensively and consider tools like:
- Terratest for automated testing
- Checkov for security scanning
- TFLint for code quality

Following these practices will help you build robust, maintainable infrastructure code.`,
            category: "guide",
            tags: ["terraform", "iac", "aws", "best-practices"],
            difficulty: "advanced",
            estimatedTime: 90,
            author: {
                name: "Infrastructure Expert",
                email: "infra@devopsbootcamp.com"
            },
            featured: false,
            published: true,
            views: 743,
            likes: 52,
            downloadCount: 98,
            technologies: ["Terraform", "AWS", "Infrastructure as Code"],
            prerequisites: ["Terraform basics", "Cloud platform knowledge"]
        },
        {
            title: "Complete Monitoring Stack with Prometheus and Grafana",
            description: "Set up a comprehensive monitoring solution using Prometheus for metrics collection and Grafana for visualization.",
            content: `# Monitoring Stack Setup

Build a complete monitoring solution with Prometheus and Grafana for your infrastructure and applications.

## Architecture Overview

The monitoring stack consists of:
- **Prometheus**: Metrics collection and storage
- **Grafana**: Visualization and dashboards
- **Node Exporter**: System metrics
- **AlertManager**: Alert handling

## Prometheus Configuration

### prometheus.yml

\`\`\`yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093

scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['node-exporter:9100']

  - job_name: 'web-app'
    static_configs:
      - targets: ['web-app:8080']
    metrics_path: '/metrics'
    scrape_interval: 5s
\`\`\`

## Docker Compose Setup

\`\`\`yaml
version: '3.8'
services:
  prometheus:
    image: prom/prometheus:latest
    container_name: prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'

  grafana:
    image: grafana/grafana:latest
    container_name: grafana
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana

  node-exporter:
    image: prom/node-exporter:latest
    container_name: node-exporter
    ports:
      - "9100:9100"
    volumes:
      - /proc:/host/proc:ro
      - /sys:/host/sys:ro
      - /:/rootfs:ro
    command:
      - '--path.procfs=/host/proc'
      - '--path.rootfs=/rootfs'
      - '--path.sysfs=/host/sys'

volumes:
  prometheus_data:
  grafana_data:
\`\`\`

## Alert Rules

### alert_rules.yml

\`\`\`yaml
groups:
  - name: basic_alerts
    rules:
      - alert: HighCPUUsage
        expr: 100 - (avg by(instance) (irate(node_cpu_seconds_total{mode="idle"}[5m])) * 100) > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High CPU usage detected"
          description: "CPU usage is above 80% for more than 5 minutes"

      - alert: HighMemoryUsage
        expr: (node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) / node_memory_MemTotal_bytes * 100 > 85
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High memory usage detected"
          description: "Memory usage is above 85% for more than 5 minutes"

      - alert: DiskSpaceLow
        expr: (node_filesystem_avail_bytes / node_filesystem_size_bytes) * 100 < 10
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Low disk space"
          description: "Disk space is below 10%"
\`\`\`

## Grafana Dashboard Setup

1. Access Grafana at http://localhost:3000
2. Login with admin/admin
3. Add Prometheus as data source (http://prometheus:9090)
4. Import community dashboards:
   - Node Exporter Full (ID: 1860)
   - Docker and system monitoring (ID: 893)

## Application Metrics

### Adding metrics to your app (Node.js example)

\`\`\`javascript
const express = require('express');
const promClient = require('prom-client');

const app = express();

// Create metrics
const httpRequestsTotal = new promClient.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status']
});

const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route']
});

// Middleware to track metrics
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    httpRequestsTotal.inc({
      method: req.method,
      route: req.route ? req.route.path : req.path,
      status: res.statusCode
    });
    httpRequestDuration.observe({
      method: req.method,
      route: req.route ? req.route.path : req.path
    }, duration);
  });
  
  next();
});

// Metrics endpoint
app.get('/metrics', (req, res) => {
  res.set('Content-Type', promClient.register.contentType);
  res.end(promClient.register.metrics());
});

app.listen(8080, () => {
  console.log('Server running on port 8080');
});
\`\`\`

This setup provides comprehensive monitoring for your infrastructure and applications with alerting capabilities.`,
            category: "tool",
            tags: ["prometheus", "grafana", "monitoring", "observability"],
            difficulty: "intermediate",
            estimatedTime: 120,
            author: {
                name: "Monitoring Specialist",
                email: "monitoring@devopsbootcamp.com"
            },
            featured: true,
            published: true,
            views: 567,
            likes: 43,
            downloadCount: 87,
            technologies: ["Prometheus", "Grafana", "Docker", "Monitoring"],
            prerequisites: ["Docker knowledge", "Basic understanding of metrics"]
        }
    ];

    await Resource.insertMany(resources);
    console.log(`✅ Created ${resources.length} initial resources`);
}

// Create initial courses
async function createInitialCourses() {
    const courses = [
        {
            title: "Docker Mastery: Complete Container Development",
            description: "Master Docker from basics to advanced concepts including Docker Compose, Swarm, and production best practices. Build, ship, and run applications anywhere with confidence.",
            shortDescription: "Complete Docker course from beginner to advanced with hands-on projects",
            category: "docker",
            level: "beginner",
            duration: { hours: 12 },
            price: { amount: 89.99, currency: "USD" },
            instructor: {
                name: "John Docker",
                bio: "Senior DevOps Engineer with 8+ years of experience in containerization and cloud technologies",
                experience: "8+ years in DevOps and Container Technologies"
            },
            curriculum: [
                {
                    module: "Docker Fundamentals",
                    lessons: [
                        { title: "Introduction to Containerization", duration: 45, type: "video", preview: true },
                        { title: "Installing Docker", duration: 30, type: "hands-on", preview: true },
                        { title: "Your First Container", duration: 60, type: "hands-on" },
                        { title: "Docker Images and Containers", duration: 75, type: "video" }
                    ]
                },
                {
                    module: "Working with Images",
                    lessons: [
                        { title: "Understanding Docker Images", duration: 45, type: "video" },
                        { title: "Building Custom Images", duration: 90, type: "hands-on" },
                        { title: "Dockerfile Best Practices", duration: 60, type: "video" },
                        { title: "Multi-stage Builds", duration: 75, type: "hands-on" }
                    ]
                },
                {
                    module: "Container Management",
                    lessons: [
                        { title: "Container Networking", duration: 60, type: "video" },
                        { title: "Volume Management", duration: 75, type: "hands-on" },
                        { title: "Environment Variables", duration: 45, type: "video" },
                        { title: "Container Logging", duration: 30, type: "hands-on" }
                    ]
                },
                {
                    module: "Docker Compose",
                    lessons: [
                        { title: "Introduction to Docker Compose", duration: 45, type: "video" },
                        { title: "Multi-container Applications", duration: 90, type: "hands-on" },
                        { title: "Service Discovery", duration: 60, type: "video" },
                        { title: "Production Compose Files", duration: 75, type: "hands-on" }
                    ]
                }
            ],
            prerequisites: ["Basic command line knowledge", "Understanding of software development"],
            learningOutcomes: [
                "Master Docker fundamentals and core concepts",
                "Build and manage Docker images efficiently",
                "Deploy multi-container applications with Docker Compose",
                "Implement Docker best practices for production",
                "Understand container networking and storage"
            ],
            technologies: ["Docker", "Docker Compose", "Linux", "Containers"],
            tags: ["docker", "containers", "devops", "hands-on"],
            featured: true,
            published: true,
            enrollmentCount: 1247,
            rating: { average: 4.8, count: 156 },
            reviews: [
                {
                    user: { name: "Sarah Chen", avatar: "" },
                    rating: 5,
                    comment: "Excellent course! Very clear explanations and great hands-on exercises.",
                    createdAt: new Date("2024-12-15")
                },
                {
                    user: { name: "Mike Johnson", avatar: "" },
                    rating: 4,
                    comment: "Good content, but could use more advanced topics.",
                    createdAt: new Date("2024-12-10")
                }
            ],
            certificateOffered: true
        },
        {
            title: "AWS Cloud Practitioner Certification Prep",
            description: "Complete preparation course for AWS Cloud Practitioner certification. Learn AWS fundamentals, core services, pricing, and best practices with hands-on labs and practice exams.",
            shortDescription: "Master AWS fundamentals and prepare for Cloud Practitioner certification",
            category: "aws",
            level: "beginner",
            duration: { hours: 16 },
            price: { amount: 129.99, currency: "USD", discountPercent: 20 },
            instructor: {
                name: "Emma CloudTech",
                bio: "AWS Solutions Architect with multiple certifications and 6+ years of cloud experience",
                experience: "6+ years in AWS and Cloud Architecture"
            },
            curriculum: [
                {
                    module: "Cloud Computing Fundamentals",
                    lessons: [
                        { title: "What is Cloud Computing?", duration: 30, type: "video", preview: true },
                        { title: "Cloud Service Models", duration: 45, type: "video", preview: true },
                        { title: "Cloud Deployment Models", duration: 30, type: "video" },
                        { title: "Benefits of Cloud Computing", duration: 45, type: "video" }
                    ]
                },
                {
                    module: "AWS Global Infrastructure",
                    lessons: [
                        { title: "Regions and Availability Zones", duration: 60, type: "video" },
                        { title: "Edge Locations and CloudFront", duration: 45, type: "video" },
                        { title: "Choosing the Right Region", duration: 30, type: "hands-on" }
                    ]
                },
                {
                    module: "Core AWS Services",
                    lessons: [
                        { title: "Amazon EC2 Overview", duration: 75, type: "video" },
                        { title: "Amazon S3 Storage", duration: 60, type: "hands-on" },
                        { title: "Amazon RDS Database", duration: 75, type: "video" },
                        { title: "Amazon VPC Networking", duration: 90, type: "hands-on" },
                        { title: "AWS Lambda Serverless", duration: 60, type: "video" }
                    ]
                },
                {
                    module: "Security and Compliance",
                    lessons: [
                        { title: "AWS Security Model", duration: 45, type: "video" },
                        { title: "IAM Users and Roles", duration: 75, type: "hands-on" },
                        { title: "AWS Security Services", duration: 60, type: "video" },
                        { title: "Compliance Programs", duration: 30, type: "video" }
                    ]
                },
                {
                    module: "Pricing and Support",
                    lessons: [
                        { title: "AWS Pricing Models", duration: 45, type: "video" },
                        { title: "Cost Management Tools", duration: 60, type: "hands-on" },
                        { title: "AWS Support Plans", duration: 30, type: "video" },
                        { title: "Billing and Cost Optimization", duration: 45, type: "hands-on" }
                    ]
                }
            ],
            prerequisites: ["Basic IT knowledge", "Understanding of networking concepts"],
            learningOutcomes: [
                "Understand AWS core services and their use cases",
                "Master AWS pricing and billing concepts",
                "Learn AWS security and compliance best practices",
                "Prepare for AWS Cloud Practitioner certification exam",
                "Gain hands-on experience with AWS console"
            ],
            technologies: ["AWS", "Cloud Computing", "IAM", "EC2", "S3", "RDS"],
            tags: ["aws", "cloud", "certification", "beginner"],
            featured: true,
            published: true,
            enrollmentCount: 2156,
            rating: { average: 4.7, count: 287 },
            reviews: [
                {
                    user: { name: "David Wilson", avatar: "" },
                    rating: 5,
                    comment: "Perfect for certification prep! Passed the exam on first try.",
                    createdAt: new Date("2024-12-18")
                },
                {
                    user: { name: "Lisa Garcia", avatar: "" },
                    rating: 4,
                    comment: "Great content and labs. Very comprehensive coverage.",
                    createdAt: new Date("2024-12-12")
                }
            ],
            certificateOffered: true
        },
        {
            title: "Kubernetes Administration and Operations",
            description: "Advanced Kubernetes course covering cluster administration, troubleshooting, monitoring, and production best practices. Perfect for platform engineers and DevOps professionals.",
            shortDescription: "Advanced Kubernetes for cluster administration and operations",
            category: "kubernetes",
            level: "advanced",
            duration: { hours: 24 },
            price: { amount: 199.99, currency: "USD" },
            instructor: {
                name: "Alex K8s",
                bio: "Kubernetes expert and CNCF ambassador with experience managing large-scale production clusters",
                experience: "5+ years in Kubernetes and Container Orchestration"
            },
            curriculum: [
                {
                    module: "Kubernetes Architecture Deep Dive",
                    lessons: [
                        { title: "Control Plane Components", duration: 90, type: "video" },
                        { title: "Node Components and Kubelet", duration: 75, type: "video" },
                        { title: "etcd and Cluster State", duration: 60, type: "hands-on" },
                        { title: "API Server and Authentication", duration: 105, type: "hands-on" }
                    ]
                },
                {
                    module: "Cluster Setup and Configuration",
                    lessons: [
                        { title: "Installing Kubernetes with kubeadm", duration: 120, type: "hands-on" },
                        { title: "Cluster Networking with CNI", duration: 90, type: "hands-on" },
                        { title: "Certificate Management", duration: 75, type: "video" },
                        { title: "High Availability Setup", duration: 135, type: "hands-on" }
                    ]
                },
                {
                    module: "Security and RBAC",
                    lessons: [
                        { title: "RBAC Implementation", duration: 90, type: "hands-on" },
                        { title: "Pod Security Policies", duration: 75, type: "video" },
                        { title: "Network Policies", duration: 105, type: "hands-on" },
                        { title: "Secrets Management", duration: 60, type: "hands-on" }
                    ]
                },
                {
                    module: "Monitoring and Troubleshooting",
                    lessons: [
                        { title: "Cluster Monitoring Setup", duration: 120, type: "hands-on" },
                        { title: "Log Aggregation", duration: 90, type: "hands-on" },
                        { title: "Troubleshooting Techniques", duration: 105, type: "video" },
                        { title: "Performance Optimization", duration: 75, type: "hands-on" }
                    ]
                }
            ],
            prerequisites: ["Docker experience", "Basic Kubernetes knowledge", "Linux command line proficiency"],
            learningOutcomes: [
                "Master Kubernetes cluster administration",
                "Implement security best practices with RBAC",
                "Set up monitoring and logging solutions",
                "Troubleshoot complex cluster issues",
                "Design highly available Kubernetes clusters"
            ],
            technologies: ["Kubernetes", "Docker", "etcd", "Prometheus", "Grafana", "Linux"],
            tags: ["kubernetes", "administration", "advanced", "production"],
            featured: true,
            published: true,
            enrollmentCount: 634,
            rating: { average: 4.9, count: 89 },
            reviews: [
                {
                    user: { name: "Tom Anderson", avatar: "" },
                    rating: 5,
                    comment: "Best Kubernetes course I've taken. Very detailed and practical.",
                    createdAt: new Date("2024-12-20")
                }
            ],
            certificateOffered: true
        },
        {
            title: "Complete CI/CD Pipeline Mastery",
            description: "Build robust CI/CD pipelines using Jenkins, GitLab CI, GitHub Actions, and other modern tools. Learn automated testing, deployment strategies, and DevOps best practices.",
            shortDescription: "Master CI/CD pipelines with multiple tools and platforms",
            category: "cicd",
            level: "intermediate",
            duration: { hours: 18 },
            price: { amount: 159.99, currency: "USD" },
            instructor: {
                name: "Jordan Pipeline",
                bio: "DevOps consultant specializing in CI/CD automation and release management",
                experience: "7+ years in DevOps and Automation"
            },
            curriculum: [
                {
                    module: "CI/CD Fundamentals",
                    lessons: [
                        { title: "Continuous Integration Principles", duration: 45, type: "video", preview: true },
                        { title: "Continuous Deployment vs Delivery", duration: 30, type: "video", preview: true },
                        { title: "Pipeline Design Patterns", duration: 60, type: "video" },
                        { title: "Version Control Strategies", duration: 45, type: "video" }
                    ]
                },
                {
                    module: "Jenkins Pipelines",
                    lessons: [
                        { title: "Jenkins Setup and Configuration", duration: 75, type: "hands-on" },
                        { title: "Declarative vs Scripted Pipelines", duration: 90, type: "hands-on" },
                        { title: "Pipeline as Code", duration: 60, type: "hands-on" },
                        { title: "Jenkins Plugins and Integrations", duration: 75, type: "hands-on" }
                    ]
                },
                {
                    module: "GitHub Actions",
                    lessons: [
                        { title: "Workflow Basics", duration: 60, type: "hands-on" },
                        { title: "Custom Actions Development", duration: 90, type: "hands-on" },
                        { title: "Matrix Builds and Strategies", duration: 75, type: "hands-on" },
                        { title: "Security and Secrets Management", duration: 45, type: "video" }
                    ]
                },
                {
                    module: "Testing and Quality Gates",
                    lessons: [
                        { title: "Automated Testing in Pipelines", duration: 90, type: "hands-on" },
                        { title: "Code Quality Analysis", duration: 60, type: "hands-on" },
                        { title: "Security Scanning", duration: 75, type: "hands-on" },
                        { title: "Performance Testing Integration", duration: 60, type: "video" }
                    ]
                },
                {
                    module: "Deployment Strategies",
                    lessons: [
                        { title: "Blue-Green Deployments", duration: 75, type: "hands-on" },
                        { title: "Canary Releases", duration: 90, type: "hands-on" },
                        { title: "Rolling Updates", duration: 60, type: "hands-on" },
                        { title: "Rollback Strategies", duration: 45, type: "video" }
                    ]
                }
            ],
            prerequisites: ["Git version control", "Basic programming knowledge", "Understanding of software development lifecycle"],
            learningOutcomes: [
                "Design and implement CI/CD pipelines",
                "Master Jenkins and GitHub Actions",
                "Implement automated testing strategies",
                "Apply various deployment patterns",
                "Integrate security into DevOps workflows"
            ],
            technologies: ["Jenkins", "GitHub Actions", "GitLab CI", "Docker", "Kubernetes", "Testing Tools"],
            tags: ["cicd", "jenkins", "github-actions", "automation"],
            featured: false,
            published: true,
            enrollmentCount: 987,
            rating: { average: 4.6, count: 134 },
            reviews: [],
            certificateOffered: true
        },
        {
            title: "Terraform Infrastructure as Code Masterclass",
            description: "Master Infrastructure as Code with Terraform. Learn to provision, manage, and scale cloud infrastructure across AWS, Azure, and GCP with best practices and real-world projects.",
            shortDescription: "Complete Terraform course for multi-cloud infrastructure automation",
            category: "terraform",
            level: "intermediate",
            duration: { hours: 20 },
            price: { amount: 179.99, currency: "USD", discountPercent: 15 },
            instructor: {
                name: "Sam Infrastructure",
                bio: "Cloud architect and Terraform expert with extensive experience in multi-cloud deployments",
                experience: "6+ years in Infrastructure as Code and Cloud Architecture"
            },
            curriculum: [
                {
                    module: "Terraform Fundamentals",
                    lessons: [
                        { title: "Infrastructure as Code Concepts", duration: 45, type: "video", preview: true },
                        { title: "Terraform Installation and Setup", duration: 30, type: "hands-on", preview: true },
                        { title: "Your First Terraform Configuration", duration: 75, type: "hands-on" },
                        { title: "Terraform State Management", duration: 90, type: "video" }
                    ]
                },
                {
                    module: "Core Terraform Concepts",
                    lessons: [
                        { title: "Providers and Resources", duration: 75, type: "hands-on" },
                        { title: "Variables and Outputs", duration: 60, type: "hands-on" },
                        { title: "Data Sources", duration: 45, type: "hands-on" },
                        { title: "Terraform Functions", duration: 90, type: "video" }
                    ]
                },
                {
                    module: "Advanced Terraform Features",
                    lessons: [
                        { title: "Modules Development", duration: 120, type: "hands-on" },
                        { title: "Remote State and Backends", duration: 90, type: "hands-on" },
                        { title: "Workspaces and Environments", duration: 75, type: "hands-on" },
                        { title: "Terraform Cloud Integration", duration: 60, type: "video" }
                    ]
                },
                {
                    module: "Multi-Cloud Deployments",
                    lessons: [
                        { title: "AWS Infrastructure with Terraform", duration: 135, type: "hands-on" },
                        { title: "Azure Resources Management", duration: 120, type: "hands-on" },
                        { title: "GCP Deployment Strategies", duration: 105, type: "hands-on" },
                        { title: "Cross-Cloud Networking", duration: 90, type: "video" }
                    ]
                }
            ],
            prerequisites: ["Basic cloud computing knowledge", "Command line proficiency", "Understanding of networking concepts"],
            learningOutcomes: [
                "Master Terraform core concepts and syntax",
                "Build reusable infrastructure modules",
                "Implement multi-cloud deployment strategies",
                "Manage Terraform state and workflows",
                "Apply Infrastructure as Code best practices"
            ],
            technologies: ["Terraform", "AWS", "Azure", "GCP", "Infrastructure as Code"],
            tags: ["terraform", "iac", "multi-cloud", "automation"],
            featured: false,
            published: true,
            enrollmentCount: 743,
            rating: { average: 4.8, count: 97 },
            reviews: [],
            certificateOffered: true
        },
        {
            title: "DevOps Security and Compliance",
            description: "Learn to integrate security practices into DevOps workflows. Cover container security, secrets management, compliance automation, and security scanning in CI/CD pipelines.",
            shortDescription: "Integrate security practices into DevOps workflows and pipelines",
            category: "security",
            level: "intermediate",
            duration: { hours: 14 },
            price: { amount: 139.99, currency: "USD" },
            instructor: {
                name: "Maya SecureOps",
                bio: "Security engineer specializing in DevSecOps practices and compliance automation",
                experience: "5+ years in Security and DevSecOps"
            },
            curriculum: [
                {
                    module: "DevSecOps Fundamentals",
                    lessons: [
                        { title: "Security in DevOps Culture", duration: 45, type: "video", preview: true },
                        { title: "Threat Modeling for DevOps", duration: 60, type: "video" },
                        { title: "Security Testing Strategies", duration: 75, type: "video" },
                        { title: "Compliance Automation", duration: 60, type: "video" }
                    ]
                },
                {
                    module: "Container Security",
                    lessons: [
                        { title: "Docker Security Best Practices", duration: 90, type: "hands-on" },
                        { title: "Image Scanning and Vulnerability Management", duration: 75, type: "hands-on" },
                        { title: "Kubernetes Security Policies", duration: 105, type: "hands-on" },
                        { title: "Runtime Security Monitoring", duration: 60, type: "video" }
                    ]
                },
                {
                    module: "Secrets Management",
                    lessons: [
                        { title: "Secrets Management Patterns", duration: 45, type: "video" },
                        { title: "HashiCorp Vault Integration", duration: 90, type: "hands-on" },
                        { title: "Cloud Secrets Services", duration: 75, type: "hands-on" },
                        { title: "Secret Rotation Strategies", duration: 60, type: "video" }
                    ]
                },
                {
                    module: "Security in CI/CD",
                    lessons: [
                        { title: "SAST and DAST Integration", duration: 90, type: "hands-on" },
                        { title: "Dependency Scanning", duration: 60, type: "hands-on" },
                        { title: "Infrastructure Security Scanning", duration: 75, type: "hands-on" },
                        { title: "Security Gates and Policies", duration: 45, type: "video" }
                    ]
                }
            ],
            prerequisites: ["DevOps fundamentals", "Basic security knowledge", "CI/CD experience"],
            learningOutcomes: [
                "Implement security practices in DevOps workflows",
                "Secure containerized applications and infrastructure",
                "Manage secrets and sensitive data securely",
                "Integrate security testing into CI/CD pipelines",
                "Ensure compliance with security standards"
            ],
            technologies: ["Docker", "Kubernetes", "HashiCorp Vault", "Security Scanners", "CI/CD Tools"],
            tags: ["security", "devsecops", "compliance", "containers"],
            featured: false,
            published: true,
            enrollmentCount: 456,
            rating: { average: 4.7, count: 62 },
            reviews: [],
            certificateOffered: true
        }
    ];

    await Course.insertMany(courses);
    console.log(`✅ Created ${courses.length} initial courses`);
}

module.exports = { createInitialData };
