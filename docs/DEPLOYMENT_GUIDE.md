# SIH Health Platform - Production Deployment Guide

This comprehensive guide covers the complete production deployment of the SIH Health Platform, including infrastructure setup, monitoring, security, and maintenance procedures.

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Infrastructure Setup](#infrastructure-setup)
4. [Docker Deployment](#docker-deployment)
5. [Kubernetes Deployment](#kubernetes-deployment)
6. [Monitoring & Observability](#monitoring--observability)
7. [Security Configuration](#security-configuration)
8. [Backup & Recovery](#backup--recovery)
9. [CI/CD Pipeline](#cicd-pipeline)
10. [Troubleshooting](#troubleshooting)
11. [Maintenance](#maintenance)

## Overview

The SIH Health Platform is a comprehensive healthcare management system built with:

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: MongoDB + Redis
- **Infrastructure**: Docker + Kubernetes + Nginx
- **Monitoring**: Prometheus + Grafana + AlertManager
- **Logging**: ELK Stack (Elasticsearch + Logstash + Kibana)

### Architecture Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Load Balancer │────│      Nginx      │────│   Application   │
│    (External)   │    │   Reverse Proxy │    │     Pods        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                        │
                                │                        │
                       ┌─────────────────┐    ┌─────────────────┐
                       │   Monitoring    │    │    Database     │
                       │ (Prometheus +   │    │  (MongoDB +     │
                       │   Grafana)      │    │    Redis)       │
                       └─────────────────┘    └─────────────────┘
```

---

## Prerequisites

### System Requirements

**Minimum Requirements:**
- CPU: 2 cores
- RAM: 4GB
- Storage: 20GB SSD
- Network: 100 Mbps

**Recommended for Production:**
- CPU: 4+ cores
- RAM: 8GB+
- Storage: 100GB+ SSD
- Network: 1 Gbps

### Software Dependencies

- **Docker**: 20.10+
- **Docker Compose**: 2.0+
- **Node.js**: 18+ (for local development)
- **Git**: Latest version
- **SSL Certificate**: For HTTPS in production

### Cloud Services (Production)

- **MongoDB Atlas** or self-hosted MongoDB cluster
- **Redis Cloud** or self-hosted Redis cluster
- **AWS S3** or equivalent for file storage
- **SendGrid** or equivalent for email services
- **Twilio** or equivalent for SMS services

---

## Local Development Setup

### 1. Clone Repository

```bash
git clone https://github.com/your-org/SIH_Team_Phoenix.git
cd SIH_Team_Phoenix
```

### 2. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
nano .env
```

**Required Environment Variables:**

```env
# Application
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/health_management_dev
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# SMS Configuration (Optional)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890

# File Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 3. Install Dependencies

```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install

# Return to root
cd ..
```

### 4. Start Development Services

```bash
# Start MongoDB and Redis using Docker
docker-compose -f docker-compose.dev.yml up -d mongodb redis

# Start backend development server
cd backend
npm run dev

# In another terminal, start frontend
cd frontend
npm start
```

### 5. Verify Installation

- **Backend**: http://localhost:5000/api/health
- **Frontend**: http://localhost:3000
- **API Documentation**: http://localhost:5000/api-docs

---

## Docker Deployment

### Development Environment

```bash
# Start all services for development
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop services
docker-compose -f docker-compose.dev.yml down
```

**Development Services:**
- MongoDB with Mongo Express (UI)
- Redis with Redis Commander (UI)
- Backend with hot reload
- Frontend with hot reload
- MailHog for email testing

### Production Environment

```bash
# Build and start production services
docker-compose up -d

# Scale services if needed
docker-compose up -d --scale backend=3 --scale frontend=2

# View production logs
docker-compose logs -f
```

**Production Services:**
- MongoDB cluster
- Redis cluster
- Backend (multiple instances)
- Frontend (multiple instances)
- Nginx load balancer
- Monitoring stack (Prometheus, Grafana)
- Logging stack (Elasticsearch, Kibana)

### Docker Commands Reference

```bash
# Build specific service
docker-compose build backend

# Restart service
docker-compose restart backend

# View service logs
docker-compose logs -f backend

# Execute command in running container
docker-compose exec backend npm run test

# Scale services
docker-compose up -d --scale backend=3

# Update and restart services
docker-compose pull && docker-compose up -d

# Clean up unused resources
docker system prune -a
```

---

## CI/CD Pipeline

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      mongodb:
        image: mongo:6.0
        env:
          MONGO_INITDB_ROOT_USERNAME: admin
          MONGO_INITDB_ROOT_PASSWORD: password
        ports:
          - 27017:27017
      
      redis:
        image: redis:7-alpine
        ports:
          - 6379:6379
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: |
            backend/package-lock.json
            frontend/package-lock.json
      
      - name: Install backend dependencies
        run: |
          cd backend
          npm ci
      
      - name: Install frontend dependencies
        run: |
          cd frontend
          npm ci
      
      - name: Run backend tests
        env:
          NODE_ENV: test
          MONGODB_URI: mongodb://admin:password@localhost:27017/health_test?authSource=admin
          REDIS_URL: redis://localhost:6379
          JWT_SECRET: test-secret-key-for-ci-cd-pipeline
        run: |
          cd backend
          npm run test:coverage
      
      - name: Run frontend tests
        run: |
          cd frontend
          npm run test:coverage
      
      - name: Upload coverage reports
        uses: codecov/codecov-action@v3
        with:
          files: ./backend/coverage/lcov.info,./frontend/coverage/lcov.info
      
      - name: Run security audit
        run: |
          cd backend && npm audit --audit-level=high
          cd ../frontend && npm audit --audit-level=high
      
      - name: Lint code
        run: |
          cd backend && npm run lint
          cd ../frontend && npm run lint

  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    permissions:
      contents: read
      packages: write
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
      
      - name: Log in to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          tags: |
            type=ref,event=branch
            type=ref,event=pr
            type=sha,prefix={{branch}}-
            type=raw,value=latest,enable={{is_default_branch}}
      
      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    environment: staging
    
    steps:
      - name: Deploy to staging
        run: |
          echo "Deploying to staging environment"
          # Add your staging deployment commands here

  deploy-production:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    environment: production
    
    steps:
      - name: Deploy to production
        run: |
          echo "Deploying to production environment"
          # Add your production deployment commands here
```

### Deployment Scripts

Create `scripts/deploy.sh`:

```bash
#!/bin/bash

set -e

# Configuration
ENVIRONMENT=${1:-production}
IMAGE_TAG=${2:-latest}
REGISTRY="ghcr.io/your-org/sih_team_phoenix"

echo "Deploying Health Management System to $ENVIRONMENT"
echo "Using image tag: $IMAGE_TAG"

# Pull latest images
echo "Pulling latest Docker images..."
docker pull $REGISTRY:$IMAGE_TAG

# Backup database (production only)
if [ "$ENVIRONMENT" = "production" ]; then
    echo "Creating database backup..."
    ./scripts/backup.sh
fi

# Update docker-compose file with new image tag
sed -i "s|image: $REGISTRY:.*|image: $REGISTRY:$IMAGE_TAG|g" docker-compose.yml

# Deploy services with zero downtime
echo "Deploying services..."
docker-compose up -d --no-deps --scale backend=2 backend
sleep 30
docker-compose up -d --no-deps --scale frontend=2 frontend
sleep 15

# Health check
echo "Performing health checks..."
for i in {1..30}; do
    if curl -f http://localhost/api/health > /dev/null 2>&1; then
        echo "Health check passed!"
        break
    fi
    echo "Waiting for services to be ready... ($i/30)"
    sleep 10
done

# Scale down old instances
docker-compose up -d --scale backend=1 --scale frontend=1

echo "Deployment completed successfully!"

# Send notification
if [ -n "$SLACK_WEBHOOK_URL" ]; then
    curl -X POST -H 'Content-type: application/json' \
        --data "{\"text\":\"✅ Health Management System deployed to $ENVIRONMENT (tag: $IMAGE_TAG)\"}" \
        $SLACK_WEBHOOK_URL
fi
```

---

## Production Deployment

### Cloud Infrastructure Setup

#### AWS Deployment

**1. EC2 Instance Setup:**

```bash
# Launch EC2 instance (Ubuntu 22.04 LTS)
# Instance type: t3.large or larger
# Security groups: HTTP (80), HTTPS (443), SSH (22)

# Connect to instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Reboot to apply changes
sudo reboot
```

**2. Application Deployment:**

```bash
# Clone repository
git clone https://github.com/your-org/SIH_Team_Phoenix.git
cd SIH_Team_Phoenix

# Setup environment
cp .env.example .env
nano .env  # Configure production values

# Deploy application
docker-compose up -d

# Setup SSL with Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

#### Google Cloud Platform Deployment

**1. GKE Cluster Setup:**

```bash
# Create GKE cluster
gcloud container clusters create health-system-cluster \
    --zone=us-central1-a \
    --num-nodes=3 \
    --machine-type=e2-standard-2 \
    --enable-autoscaling \
    --min-nodes=1 \
    --max-nodes=10

# Get credentials
gcloud container clusters get-credentials health-system-cluster --zone=us-central1-a

# Deploy application
kubectl apply -f k8s/
```

**2. Kubernetes Manifests:**

Create `k8s/deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: health-system-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: health-system-backend
  template:
    metadata:
      labels:
        app: health-system-backend
    spec:
      containers:
      - name: backend
        image: ghcr.io/your-org/sih_team_phoenix:latest
        ports:
        - containerPort: 5000
        env:
        - name: NODE_ENV
          value: "production"
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: mongodb-uri
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: jwt-secret
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /api/health
            port: 5000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/health
            port: 5000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: health-system-backend-service
spec:
  selector:
    app: health-system-backend
  ports:
  - port: 80
    targetPort: 5000
  type: LoadBalancer
```

### Database Setup

#### MongoDB Atlas (Recommended)

```bash
# 1. Create MongoDB Atlas cluster
# 2. Configure network access (whitelist IPs)
# 3. Create database user
# 4. Get connection string
# 5. Update MONGODB_URI in environment
```

#### Self-hosted MongoDB

```bash
# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Configure replica set (for production)
mongo --eval "rs.initiate()"
```

### Load Balancer Configuration

#### Nginx Configuration

Create `/etc/nginx/sites-available/health-system`:

```nginx
upstream backend {
    least_conn;
    server 127.0.0.1:5001;
    server 127.0.0.1:5002;
    server 127.0.0.1:5003;
}

upstream frontend {
    least_conn;
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
}

server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' https:; connect-src 'self' wss:";
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=1r/s;
    
    # API routes
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # Login endpoint with stricter rate limiting
    location /api/auth/login {
        limit_req zone=login burst=5 nodelay;
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # WebSocket support
    location /socket.io/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Static files
    location /uploads/ {
        alias /var/www/health-system/uploads/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # Health check endpoint
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
```

---

## Monitoring and Logging

### Prometheus Configuration

Create `monitoring/prometheus.yml`:

```yaml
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
  - job_name: 'health-system-backend'
    static_configs:
      - targets: ['backend:5000']
    metrics_path: '/metrics'
    scrape_interval: 30s
  
  - job_name: 'mongodb'
    static_configs:
      - targets: ['mongodb-exporter:9216']
  
  - job_name: 'redis'
    static_configs:
      - targets: ['redis-exporter:9121']
  
  - job_name: 'nginx'
    static_configs:
      - targets: ['nginx-exporter:9113']
  
  - job_name: 'node-exporter'
    static_configs:
      - targets: ['node-exporter:9100']
```

### Grafana Dashboards

Create `monitoring/grafana/dashboards/health-system.json`:

```json
{
  "dashboard": {
    "title": "Health Management System",
    "panels": [
      {
        "title": "API Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      },
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "Requests/sec"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total{status=~\"5..\"}[5m]) / rate(http_requests_total[5m])",
            "legendFormat": "Error rate"
          }
        ]
      }
    ]
  }
}
```

### Log Management

#### ELK Stack Configuration

Create `logging/logstash.conf`:

```ruby
input {
  beats {
    port => 5044
  }
}

filter {
  if [fields][service] == "health-system-backend" {
    json {
      source => "message"
    }
    
    date {
      match => [ "timestamp", "ISO8601" ]
    }
    
    mutate {
      remove_field => [ "message" ]
    }
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "health-system-%{+YYYY.MM.dd}"
  }
}
```

---

## Security Configuration

### SSL/TLS Setup

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Firewall Configuration

```bash
# Configure UFW
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw enable

# Check status
sudo ufw status verbose
```

### Security Hardening

```bash
# Disable root login
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sudo systemctl restart ssh

# Install fail2ban
sudo apt install fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Configure automatic updates
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

---

## Backup and Recovery

### Database Backup Script

Create `scripts/backup.sh`:

```bash
#!/bin/bash

set -e

# Configuration
BACKUP_DIR="/var/backups/health-system"
DATE=$(date +"%Y%m%d_%H%M%S")
RETENTION_DAYS=30

# MongoDB backup
echo "Creating MongoDB backup..."
mongodump --uri="$MONGODB_URI" --out="$BACKUP_DIR/mongodb_$DATE"
tar -czf "$BACKUP_DIR/mongodb_$DATE.tar.gz" -C "$BACKUP_DIR" "mongodb_$DATE"
rm -rf "$BACKUP_DIR/mongodb_$DATE"

# Redis backup
echo "Creating Redis backup..."
redis-cli --rdb "$BACKUP_DIR/redis_$DATE.rdb"

# File uploads backup
echo "Creating uploads backup..."
tar -czf "$BACKUP_DIR/uploads_$DATE.tar.gz" -C "/var/www/health-system" "uploads"

# Upload to S3 (optional)
if [ -n "$AWS_S3_BUCKET" ]; then
    echo "Uploading backups to S3..."
    aws s3 cp "$BACKUP_DIR/mongodb_$DATE.tar.gz" "s3://$AWS_S3_BUCKET/backups/"
    aws s3 cp "$BACKUP_DIR/redis_$DATE.rdb" "s3://$AWS_S3_BUCKET/backups/"
    aws s3 cp "$BACKUP_DIR/uploads_$DATE.tar.gz" "s3://$AWS_S3_BUCKET/backups/"
fi

# Clean up old backups
find "$BACKUP_DIR" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR" -name "*.rdb" -mtime +$RETENTION_DAYS -delete

echo "Backup completed successfully!"
```

### Recovery Script

Create `scripts/restore.sh`:

```bash
#!/bin/bash

set -e

BACKUP_FILE=$1
BACKUP_TYPE=$2

if [ -z "$BACKUP_FILE" ] || [ -z "$BACKUP_TYPE" ]; then
    echo "Usage: $0 <backup_file> <mongodb|redis|uploads>"
    exit 1
fi

case $BACKUP_TYPE in
    "mongodb")
        echo "Restoring MongoDB from $BACKUP_FILE"
        tar -xzf "$BACKUP_FILE" -C "/tmp"
        mongorestore --uri="$MONGODB_URI" --drop "/tmp/mongodb_*"
        rm -rf "/tmp/mongodb_*"
        ;;
    "redis")
        echo "Restoring Redis from $BACKUP_FILE"
        redis-cli FLUSHALL
        redis-cli --rdb "$BACKUP_FILE"
        ;;
    "uploads")
        echo "Restoring uploads from $BACKUP_FILE"
        tar -xzf "$BACKUP_FILE" -C "/var/www/health-system"
        ;;
    *)
        echo "Invalid backup type: $BACKUP_TYPE"
        exit 1
        ;;
esac

echo "Restore completed successfully!"
```

---

## Troubleshooting

### Common Issues

#### 1. Application Won't Start

```bash
# Check Docker logs
docker-compose logs -f backend

# Check environment variables
docker-compose exec backend env | grep -E "(MONGODB|REDIS|JWT)"

# Test database connection
docker-compose exec backend node -e "console.log(process.env.MONGODB_URI)"
```

#### 2. Database Connection Issues

```bash
# Test MongoDB connection
mongo "$MONGODB_URI" --eval "db.adminCommand('ismaster')"

# Test Redis connection
redis-cli -u "$REDIS_URL" ping

# Check network connectivity
docker-compose exec backend ping mongodb
docker-compose exec backend ping redis
```

#### 3. Performance Issues

```bash
# Check resource usage
docker stats

# Monitor database performance
mongo "$MONGODB_URI" --eval "db.runCommand({serverStatus: 1})"

# Check slow queries
mongo "$MONGODB_URI" --eval "db.setProfilingLevel(2, {slowms: 100})"
```

#### 4. SSL Certificate Issues

```bash
# Check certificate status
sudo certbot certificates

# Test SSL configuration
openssl s_client -connect your-domain.com:443 -servername your-domain.com

# Renew certificate
sudo certbot renew --dry-run
```

### Health Check Commands

```bash
# Application health
curl -f http://localhost/api/health

# Database health
mongo "$MONGODB_URI" --eval "db.adminCommand('ping')"

# Redis health
redis-cli -u "$REDIS_URL" ping

# Service status
docker-compose ps
sudo systemctl status nginx
```

### Log Analysis

```bash
# Application logs
docker-compose logs -f --tail=100 backend

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# System logs
sudo journalctl -u docker -f
sudo journalctl -u nginx -f
```

---

## Performance Optimization

### Database Optimization

```javascript
// MongoDB indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.healthRecords.createIndex({ userId: 1, recordDate: -1 })
db.appointments.createIndex({ patientId: 1, appointmentDate: 1 })
db.appointments.createIndex({ doctorId: 1, appointmentDate: 1 })

// Compound indexes for common queries
db.healthRecords.createIndex({ userId: 1, recordType: 1, recordDate: -1 })
db.appointments.createIndex({ patientId: 1, status: 1, appointmentDate: 1 })
```

### Caching Strategy

```javascript
// Redis caching patterns
// User sessions: 24 hours
// Health analytics: 1 hour
// Doctor listings: 30 minutes
// Static data: 24 hours
```

### CDN Configuration

```nginx
# Static asset caching
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    add_header Vary Accept-Encoding;
    gzip_static on;
}
```

---

## Maintenance

### Regular Maintenance Tasks

```bash
# Weekly tasks
./scripts/backup.sh
docker system prune -f
sudo apt update && sudo apt upgrade -y

# Monthly tasks
sudo certbot renew
docker-compose pull
docker-compose up -d

# Quarterly tasks
# Review and rotate secrets
# Update dependencies
# Security audit
```

### Update Procedure

```bash
# 1. Backup current state
./scripts/backup.sh

# 2. Pull latest code
git pull origin main

# 3. Update dependencies
docker-compose build --no-cache

# 4. Deploy with zero downtime
./scripts/deploy.sh production latest

# 5. Verify deployment
curl -f http://localhost/api/health

# 6. Monitor for issues
docker-compose logs -f
```

---

*Last updated: July 3, 2023*