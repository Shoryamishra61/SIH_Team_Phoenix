# 🌿 NutriVeda: AI-Powered Ayurvedic Nutrition Platform

## Multi-Hospital SaaS Architecture & Cloud Deployment Guide

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-Native-326ce5.svg)](https://kubernetes.io/)
[![AWS](https://img.shields.io/badge/AWS-Compatible-orange.svg)](https://aws.amazon.com/)
[![Terraform](https://img.shields.io/badge/Terraform-IaC-623ce4.svg)](https://www.terraform.io/)

---

## 🚀 Overview

NutriVeda is the world's first comprehensive AI-powered Ayurvedic nutrition platform designed for multi-hospital deployment. It seamlessly integrates 5000-year-old Ayurvedic wisdom with cutting-edge machine learning to deliver personalized nutrition plans at scale.

### 🎯 Key Features

- **🤖 AI-Powered Intelligence**: Advanced ML algorithms analyzing 8000+ Ayurvedic ingredients
- **🏥 Multi-Hospital SaaS**: Scalable architecture supporting unlimited healthcare institutions
- **🔒 Enterprise Security**: Bank-level security with HIPAA compliance and end-to-end encryption
- **📊 Dual-Principle Analytics**: Modern nutrition science + traditional Ayurvedic analysis
- **🌍 Global Scalability**: Cloud-native architecture with auto-scaling capabilities
- **💡 Real-time Insights**: Instant recommendations and comprehensive health tracking

---

## 🏗️ Architecture Overview

### Multi-Tenant SaaS Architecture

```mermaid
graph TB
    subgraph "Cloud Infrastructure (AWS/GCP/Azure)"
        ALB[Application Load Balancer]
        EKS[EKS Cluster]
        RDS[(PostgreSQL RDS)]
        REDIS[(ElastiCache Redis)]
        S3[S3 Storage]
    end
    
    subgraph "Hospital Tenants"
        H1[Apollo Delhi<br/>Premium Tier]
        H2[Fortis Mumbai<br/>Enterprise Tier]
        H3[Max Bangalore<br/>Premium Tier]
        H4[AIIMS Delhi<br/>Enterprise Tier]
        H5[Manipal Udupi<br/>Basic Tier]
    end
    
    subgraph "Shared Services"
        AI[AI Model Service]
        DB[Database Service]
        CACHE[Cache Service]
        MONITOR[Monitoring]
    end
    
    ALB --> H1
    ALB --> H2
    ALB --> H3
    ALB --> H4
    ALB --> H5
    
    H1 --> AI
    H2 --> AI
    H3 --> AI
    H4 --> AI
    H5 --> AI
    
    AI --> DB
    AI --> CACHE
    DB --> RDS
    CACHE --> REDIS
```

### Technology Stack

#### Frontend
- **Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS + Material-UI
- **Animations**: Framer Motion
- **State Management**: Redux Toolkit + React Query
- **Build Tool**: Vite

#### Backend
- **Runtime**: Node.js 20 + Express.js
- **Database**: PostgreSQL 15 (Multi-schema for tenants)
- **Cache**: Redis 7 (Tenant-isolated)
- **Search**: Elasticsearch 8
- **Queue**: Bull Queue + Redis

#### AI/ML Stack
- **ML Framework**: TensorFlow.js + Python scikit-learn
- **Database**: 8000+ Ayurvedic items with complete profiles
- **Algorithms**: Neural Networks, Decision Trees, Genetic Algorithms
- **Features**: Constitutional analysis, seasonal recommendations, therapeutic matching

#### Infrastructure
- **Orchestration**: Kubernetes (EKS/GKE/AKS)
- **Service Mesh**: Istio (Optional)
- **Monitoring**: Prometheus + Grafana
- **Logging**: Fluentd + Elasticsearch
- **CI/CD**: GitHub Actions + ArgoCD
- **IaC**: Terraform + Helm

---

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+
- AWS CLI (for cloud deployment)
- kubectl & Helm
- Terraform 1.0+

### Local Development (Multi-Tenant)

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/nutriveda.git
   cd nutriveda
   ```

2. **Start multi-tenant environment**
   ```bash
   docker-compose -f docker-compose.saas.yml up -d
   ```

3. **Access hospital instances**
   - Apollo Delhi: http://apollo-delhi.nutriveda.local
   - Fortis Mumbai: http://fortis-mumbai.nutriveda.local
   - Max Bangalore: http://max-bangalore.nutriveda.local
   - AIIMS Delhi: http://aiims-delhi.nutriveda.local
   - Manipal Udupi: http://manipal-udupi.nutriveda.local
   - Main Platform: http://nutriveda.local

4. **Monitoring & Analytics**
   - Grafana: http://grafana.nutriveda.local (admin/admin123)
   - Prometheus: http://prometheus.nutriveda.local
   - Traefik Dashboard: http://traefik.nutriveda.local

### Add Local DNS Entries

Add these entries to your `/etc/hosts` (Linux/Mac) or `C:\Windows\System32\drivers\etc\hosts` (Windows):

```
127.0.0.1 nutriveda.local
127.0.0.1 apollo-delhi.nutriveda.local
127.0.0.1 fortis-mumbai.nutriveda.local
127.0.0.1 max-bangalore.nutriveda.local
127.0.0.1 aiims-delhi.nutriveda.local
127.0.0.1 manipal-udupi.nutriveda.local
127.0.0.1 grafana.nutriveda.local
127.0.0.1 prometheus.nutriveda.local
127.0.0.1 traefik.nutriveda.local
```

---

## ☁️ Cloud Deployment

### AWS Deployment (Recommended)

1. **Configure AWS credentials**
   ```bash
   aws configure
   ```

2. **Set environment variables**
   ```bash
   export ENVIRONMENT=production
   export AWS_REGION=us-west-2
   export DOMAIN=your-domain.com
   export REGISTRY=your-account.dkr.ecr.us-west-2.amazonaws.com
   ```

3. **Deploy infrastructure**
   ```bash
   chmod +x scripts/deploy-saas.sh
   ./scripts/deploy-saas.sh
   ```

4. **Monitor deployment**
   ```bash
   kubectl get pods --all-namespaces
   kubectl get ingress --all-namespaces
   ```

### Manual Deployment Steps

#### 1. Infrastructure Setup

```bash
# Deploy Terraform infrastructure
cd cloud/terraform
terraform init
terraform plan -var="environment=production"
terraform apply
```

#### 2. Kubernetes Configuration

```bash
# Configure kubectl
aws eks update-kubeconfig --region us-west-2 --name nutriveda-cluster

# Install cluster components
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm install ingress-nginx ingress-nginx/ingress-nginx

helm repo add jetstack https://charts.jetstack.io
helm install cert-manager jetstack/cert-manager --set installCRDs=true
```

#### 3. Deploy Hospital Tenants

```bash
# Deploy namespace and resources for each hospital
kubectl apply -f k8s/multi-tenant/namespace-template.yaml
kubectl apply -f k8s/multi-tenant/application-deployment.yaml
```

---

## 🏥 Hospital Tier Configuration

### Tier Specifications

| Feature | Basic | Premium | Enterprise |
|---------|-------|---------|------------|
| **Max Patients** | 500 | 2,000 | 10,000+ |
| **Max Practitioners** | 20 | 75 | 500+ |
| **AI Features** | ❌ | ✅ | ✅ |
| **Advanced Analytics** | ❌ | ✅ | ✅ |
| **Multi-Language** | ❌ | ✅ | ✅ |
| **Telemedicine** | ❌ | ❌ | ✅ |
| **Research Mode** | ❌ | ❌ | ✅ |
| **CPU Requests** | 2 cores | 4 cores | 8 cores |
| **Memory Requests** | 4 GB | 8 GB | 16 GB |
| **Storage** | 50 GB | 100 GB | 200 GB |
| **Replicas** | 1 | 2 | 3 |
| **SLA** | 99.5% | 99.9% | 99.95% |

### Adding New Hospital Tenant

1. **Create hospital configuration**
   ```bash
   export HOSPITAL_ID="new-hospital"
   export HOSPITAL_NAME="New Hospital Name"
   export HOSPITAL_TIER="premium"
   export HOSPITAL_DOMAIN="new-hospital.your-domain.com"
   ```

2. **Deploy tenant resources**
   ```bash
   envsubst < k8s/multi-tenant/namespace-template.yaml | kubectl apply -f -
   envsubst < k8s/multi-tenant/application-deployment.yaml | kubectl apply -f -
   ```

3. **Configure DNS and SSL**
   ```bash
   kubectl apply -f k8s/ingress/hospital-ingress.yaml
   ```

---

## 🔧 Configuration Management

### Environment Variables

#### Backend Configuration
```bash
# Hospital-specific
HOSPITAL_ID=apollo-delhi
HOSPITAL_NAME="Apollo Hospitals Delhi"
HOSPITAL_TIER=premium

# Database
DATABASE_URL=postgresql://user:pass@host:5432/hospital_apollo
REDIS_URL=redis://:pass@host:6379
REDIS_PREFIX="hospital:apollo-delhi:"

# Features (tier-based)
ENABLE_AI_FEATURES=true
ENABLE_ADVANCED_ANALYTICS=true
ENABLE_MULTI_LANGUAGE=true
MAX_PATIENTS=2000
MAX_PRACTITIONERS=75

# Security
JWT_SECRET=hospital_specific_jwt_secret
ENCRYPTION_KEY=hospital_specific_encryption_key
```

#### Frontend Configuration
```bash
# Hospital branding
HOSPITAL_ID=apollo-delhi
HOSPITAL_NAME="Apollo Hospitals Delhi"
HOSPITAL_LOGO_URL="/assets/hospitals/apollo-logo.png"
HOSPITAL_THEME_COLOR="#1e40af"
HOSPITAL_SECONDARY_COLOR="#3b82f6"

# Backend connection
BACKEND_URL=http://apollo-delhi-backend:3000

# Feature flags
ENABLE_FEATURES="ai,analytics,multilang"
```

---

## 📊 Monitoring & Observability

### Metrics Collection

- **Application Metrics**: Custom metrics via Prometheus client
- **Infrastructure Metrics**: Node Exporter, cAdvisor
- **Database Metrics**: PostgreSQL Exporter, Redis Exporter
- **Business Metrics**: Patient counts, consultation rates, success metrics

### Dashboards

1. **Infrastructure Overview**
   - Cluster health and resource utilization
   - Node performance and capacity
   - Network and storage metrics

2. **Application Performance**
   - Response times and error rates
   - Database query performance
   - Cache hit rates and memory usage

3. **Business Intelligence**
   - Hospital-wise patient statistics
   - AI recommendation accuracy
   - User engagement and satisfaction

4. **Multi-Tenant Analytics**
   - Per-hospital resource consumption
   - Tier-based feature usage
   - Cost allocation and billing metrics

### Alerting Rules

```yaml
# High-priority alerts
- alert: HighErrorRate
  expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
  for: 5m
  labels:
    severity: critical
  annotations:
    summary: "High error rate detected for {{ $labels.hospital_id }}"

- alert: DatabaseConnectionFailure
  expr: up{job="postgres"} == 0
  for: 1m
  labels:
    severity: critical
  annotations:
    summary: "Database connection failed"

- alert: HighMemoryUsage
  expr: container_memory_usage_bytes / container_spec_memory_limit_bytes > 0.9
  for: 10m
  labels:
    severity: warning
  annotations:
    summary: "High memory usage for {{ $labels.hospital_id }}"
```

---

## 🔒 Security & Compliance

### Security Features

- **Multi-Tenant Isolation**: Kubernetes namespaces with network policies
- **Data Encryption**: AES-256 encryption at rest and in transit
- **Authentication**: JWT-based with hospital-specific secrets
- **Authorization**: Role-based access control (RBAC)
- **API Security**: Rate limiting, input validation, CORS protection
- **Network Security**: Service mesh with mTLS (optional)

### Compliance Standards

- **HIPAA**: Healthcare data protection and privacy
- **GDPR**: European data protection regulation
- **SOC 2**: Security and availability controls
- **ISO 27001**: Information security management

### Security Checklist

- [ ] Enable pod security policies
- [ ] Configure network policies for tenant isolation
- [ ] Set up secrets management with external providers
- [ ] Enable audit logging for all API calls
- [ ] Configure backup encryption and retention
- [ ] Implement disaster recovery procedures
- [ ] Regular security scanning and penetration testing

---

## 🚀 Performance Optimization

### Scaling Strategies

#### Horizontal Pod Autoscaling (HPA)
```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: hospital-backend-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: nutriveda-backend
  minReplicas: 1
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

#### Vertical Pod Autoscaling (VPA)
```yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: hospital-backend-vpa
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: nutriveda-backend
  updatePolicy:
    updateMode: "Auto"
```

### Caching Strategy

1. **Application-Level Caching**
   - Redis for session storage and API responses
   - In-memory caching for frequently accessed data
   - CDN for static assets and images

2. **Database Optimization**
   - Connection pooling and query optimization
   - Read replicas for analytics workloads
   - Partitioning for large tables

3. **AI Model Caching**
   - Model inference result caching
   - Pre-computed recommendations
   - Batch processing for analytics

---

## 🧪 Testing Strategy

### Test Types

1. **Unit Tests**
   ```bash
   # Backend tests
   cd backend && npm test
   
   # Frontend tests
   cd frontend && npm test
   ```

2. **Integration Tests**
   ```bash
   # API integration tests
   npm run test:integration
   
   # Database integration tests
   npm run test:db
   ```

3. **End-to-End Tests**
   ```bash
   # Multi-tenant E2E tests
   npm run test:e2e:multi-tenant
   
   # Performance tests
   npm run test:performance
   ```

4. **Security Tests**
   ```bash
   # Security scanning
   npm run test:security
   
   # Penetration testing
   npm run test:pentest
   ```

### Test Data Management

- **Synthetic Data Generation**: Automated generation of test patients and consultations
- **Data Anonymization**: HIPAA-compliant test data creation
- **Multi-Tenant Test Isolation**: Separate test databases per hospital

---

## 📈 Cost Optimization

### Resource Management

1. **Right-Sizing**
   - Tier-based resource allocation
   - Automatic scaling based on usage
   - Spot instances for non-critical workloads

2. **Storage Optimization**
   - Lifecycle policies for data archival
   - Compression for historical data
   - Intelligent tiering for different access patterns

3. **Network Optimization**
   - CDN for global content delivery
   - Regional deployments for latency reduction
   - Bandwidth optimization for API calls

### Cost Monitoring

```yaml
# Cost allocation tags
tags:
  Hospital: "{{ .Values.hospital.id }}"
  Tier: "{{ .Values.hospital.tier }}"
  Environment: "{{ .Values.environment }}"
  CostCenter: "{{ .Values.hospital.costCenter }}"
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
name: NutriVeda SaaS Deployment

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run tests
        run: |
          npm install
          npm run test:all
          npm run test:security
  
  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Build and push images
        run: |
          docker build -t ${{ secrets.REGISTRY }}/nutriveda-backend:${{ github.sha }} backend/
          docker build -t ${{ secrets.REGISTRY }}/nutriveda-frontend:${{ github.sha }} frontend/
          docker push ${{ secrets.REGISTRY }}/nutriveda-backend:${{ github.sha }}
          docker push ${{ secrets.REGISTRY }}/nutriveda-frontend:${{ github.sha }}
  
  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Deploy to production
        run: |
          ./scripts/deploy-saas.sh -e production -v ${{ github.sha }}
```

---

## 📚 API Documentation

### Core Endpoints

#### Authentication
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "doctor@apollo-delhi.com",
  "password": "secure_password",
  "hospitalId": "apollo-delhi"
}
```

#### AI Model Endpoints
```http
# Generate AI meal plan
POST /api/ai-model/meal-plan
Authorization: Bearer <token>
Content-Type: application/json

{
  "userProfile": {
    "constitution": "Vata",
    "age": 35,
    "healthConditions": ["diabetes"],
    "allergies": ["nuts"]
  },
  "preferences": {
    "duration": "weekly",
    "mealType": "lunch",
    "cuisinePreference": "Indian"
  }
}

# Get food recommendations
GET /api/ai-model/food-recommendations?constitution=Vata&season=summer&limit=20
Authorization: Bearer <token>
```

#### Patient Management
```http
# Create patient
POST /api/patients
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Doe",
  "age": 35,
  "gender": "Male",
  "constitution": "Pitta",
  "healthConditions": ["hypertension"]
}

# Get patient analytics
GET /api/patients/{patientId}/analytics
Authorization: Bearer <token>
```

### Rate Limiting

- **Basic Tier**: 1000 requests/hour
- **Premium Tier**: 5000 requests/hour
- **Enterprise Tier**: 20000 requests/hour

---

## 🤝 Contributing

### Development Setup

1. **Fork the repository**
2. **Create feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make changes and test**
   ```bash
   npm run test:all
   npm run lint
   ```
4. **Commit changes**
   ```bash
   git commit -m "Add amazing feature"
   ```
5. **Push and create PR**
   ```bash
   git push origin feature/amazing-feature
   ```

### Code Standards

- **TypeScript**: Strict mode enabled
- **ESLint**: Airbnb configuration
- **Prettier**: Code formatting
- **Husky**: Pre-commit hooks
- **Conventional Commits**: Commit message format

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🆘 Support

### Documentation
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Troubleshooting Guide](docs/TROUBLESHOOTING.md)

### Community
- **GitHub Issues**: Bug reports and feature requests
- **Discussions**: Community support and questions
- **Slack**: Real-time community chat
- **Email**: enterprise@nutriveda.com

### Enterprise Support
- **24/7 Support**: Critical issue resolution
- **Dedicated Success Manager**: Implementation guidance
- **Custom Development**: Feature customization
- **Training & Onboarding**: Team training programs

---

## 🎉 Acknowledgments

- **Ayurvedic Experts**: Traditional knowledge validation
- **Healthcare Partners**: Real-world testing and feedback
- **Open Source Community**: Libraries and tools
- **SIH Team Phoenix**: Development and innovation

---

**Built with ❤️ by Team Phoenix for Smart India Hackathon 2025**

*Transforming healthcare through the perfect fusion of ancient wisdom and modern technology.*