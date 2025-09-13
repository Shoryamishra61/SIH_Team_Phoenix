# Health Management System - Team Phoenix

[![Build Status](https://github.com/your-org/SIH_Team_Phoenix/workflows/CI%2FCD%20Pipeline/badge.svg)](https://github.com/your-org/SIH_Team_Phoenix/actions)
[![Coverage Status](https://codecov.io/gh/your-org/SIH_Team_Phoenix/branch/main/graph/badge.svg)](https://codecov.io/gh/your-org/SIH_Team_Phoenix)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/docker-%3E%3D20.10.0-blue.svg)](https://www.docker.com/)

> A comprehensive digital health management platform built for the Smart India Hackathon 2024, designed to revolutionize healthcare accessibility and patient care through innovative technology solutions.

## 🌟 Overview

The Health Management System is a full-stack web application that provides a unified platform for patients, healthcare providers, and administrators to manage health records, appointments, and medical services efficiently. Built with modern technologies and following industry best practices, this system aims to bridge the gap between traditional healthcare and digital innovation.

### 🎯 Key Features

- **🔐 Secure Authentication & Authorization**: Multi-role access control with JWT-based authentication
- **📱 Responsive Design**: Mobile-first approach with PWA capabilities
- **🏥 Comprehensive Health Records**: Digital health record management with data analytics
- **📅 Smart Appointment System**: Intelligent scheduling with automated reminders
- **🚨 Emergency Services**: Real-time emergency alerts and location-based services
- **💬 Telemedicine Support**: Video consultations and chat-based medical support
- **📊 Health Analytics**: AI-powered insights and health trend analysis
- **🔔 Real-time Notifications**: WebSocket-based live updates and alerts
- **📄 Document Management**: Secure medical document storage and sharing
- **🌐 Multi-language Support**: Localization for diverse user base

## 🏗️ Architecture

### Technology Stack

#### Frontend
- **React 18** - Modern UI library with hooks and concurrent features
- **Next.js 13** - Full-stack React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions
- **React Query** - Server state management
- **Socket.io Client** - Real-time communication

#### Backend
- **Node.js 18+** - JavaScript runtime
- **Express.js** - Web application framework
- **TypeScript** - Type-safe server development
- **MongoDB** - NoSQL database with Mongoose ODM
- **Redis** - In-memory caching and session storage
- **Socket.io** - Real-time bidirectional communication
- **JWT** - Secure authentication tokens
- **Multer** - File upload handling

#### DevOps & Infrastructure
- **Docker & Docker Compose** - Containerization
- **Nginx** - Reverse proxy and load balancer
- **GitHub Actions** - CI/CD pipeline
- **Prometheus & Grafana** - Monitoring and observability
- **ELK Stack** - Centralized logging
- **Let's Encrypt** - SSL/TLS certificates

### System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Load Balancer │    │   Backend API   │
│   (React/Next)  │◄──►│   (Nginx)       │◄──►│   (Node.js)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                       ┌─────────────────┐             │
                       │   File Storage  │◄────────────┤
                       │   (AWS S3/Local)│             │
                       └─────────────────┘             │
                                                        │
┌─────────────────┐    ┌─────────────────┐             │
│   Monitoring    │    │   Caching       │◄────────────┤
│ (Prometheus/    │    │   (Redis)       │             │
│  Grafana)       │    └─────────────────┘             │
└─────────────────┘                                    │
                                                        │
┌─────────────────┐    ┌─────────────────┐             │
│   Logging       │    │   Database      │◄────────────┘
│   (ELK Stack)   │    │   (MongoDB)     │
└─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18.0.0 or higher
- **npm** 8.0.0 or higher
- **Docker** 20.10.0 or higher
- **Docker Compose** 2.0.0 or higher
- **Git** latest version

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/SIH_Team_Phoenix.git
   cd SIH_Team_Phoenix
   ```

2. **Environment Setup**
   ```bash
   # Copy environment template
   cp .env.example .env
   
   # Edit environment variables (see Configuration section)
   nano .env
   ```

3. **Install Dependencies**
   ```bash
   # Backend dependencies
   cd backend
   npm install
   
   # Frontend dependencies
   cd ../frontend
   npm install
   
   # Return to root directory
   cd ..
   ```

4. **Start Development Environment**
   ```bash
   # Option 1: Using Docker (Recommended)
   docker-compose -f docker-compose.dev.yml up -d
   
   # Option 2: Manual setup
   # Start MongoDB and Redis
   docker-compose -f docker-compose.dev.yml up -d mongodb redis
   
   # Start backend (in one terminal)
   cd backend && npm run dev
   
   # Start frontend (in another terminal)
   cd frontend && npm start
   ```

5. **Verify Installation**
   - Backend API: http://localhost:5000/api/health
   - Frontend: http://localhost:3000
   - API Documentation: http://localhost:5000/api-docs
   - MongoDB UI: http://localhost:8081 (admin/password)
   - Redis UI: http://localhost:8082

## 📋 Configuration

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Application Configuration
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
API_VERSION=v1

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/health_management_dev
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=

# Authentication & Security
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
JWT_REFRESH_SECRET=your-refresh-secret-key-minimum-32-characters
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d
BCRYPT_ROUNDS=12

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_SKIP_FAILED_REQUESTS=true

# File Upload Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=jpg,jpeg,png,pdf,doc,docx

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=Health Management System <noreply@healthsystem.com>

# SMS Configuration (Optional)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# External API Keys (Optional)
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
OPENAI_API_KEY=your-openai-api-key

# Monitoring & Logging
LOG_LEVEL=info
LOG_FORMAT=combined
ENABLE_REQUEST_LOGGING=true

# Development Tools
ENABLE_CORS=true
ENABLE_SWAGGER=true
ENABLE_MORGAN_LOGGING=true
```

## 📁 Project Structure

```
SIH_Team_Phoenix/
├── 📁 backend/                 # Backend API server
│   ├── 📁 src/
│   │   ├── 📁 controllers/     # Route controllers
│   │   ├── 📁 middleware/      # Custom middleware
│   │   ├── 📁 models/          # Database models
│   │   ├── 📁 routes/          # API routes
│   │   ├── 📁 services/        # Business logic
│   │   ├── 📁 utils/           # Utility functions
│   │   ├── 📁 config/          # Configuration files
│   │   └── 📄 app.js           # Express app setup
│   ├── 📁 tests/               # Test suites
│   │   ├── 📁 unit/            # Unit tests
│   │   ├── 📁 integration/     # Integration tests
│   │   ├── 📁 e2e/             # End-to-end tests
│   │   └── 📁 setup/           # Test configuration
│   ├── 📄 package.json
│   ├── 📄 jest.config.js
│   └── 📄 Dockerfile
├── 📁 frontend/                # React frontend
│   ├── 📁 src/
│   │   ├── 📁 components/      # Reusable components
│   │   ├── 📁 pages/           # Next.js pages
│   │   ├── 📁 hooks/           # Custom React hooks
│   │   ├── 📁 services/        # API services
│   │   ├── 📁 store/           # State management
│   │   ├── 📁 styles/          # CSS and styling
│   │   ├── 📁 utils/           # Utility functions
│   │   └── 📁 types/           # TypeScript types
│   ├── 📁 public/              # Static assets
│   ├── 📄 package.json
│   ├── 📄 next.config.js
│   ├── 📄 tailwind.config.js
│   └── 📄 Dockerfile
├── 📁 docs/                    # Documentation
│   ├── 📄 API_DOCUMENTATION.md
│   ├── 📄 DEPLOYMENT_GUIDE.md
│   └── 📄 CONTRIBUTING.md
├── 📁 scripts/                 # Utility scripts
│   ├── 📄 deploy.sh
│   ├── 📄 backup.sh
│   └── 📄 setup.sh
├── 📁 monitoring/              # Monitoring configuration
│   ├── 📄 prometheus.yml
│   └── 📁 grafana/
├── 📄 docker-compose.yml       # Production Docker setup
├── 📄 docker-compose.dev.yml   # Development Docker setup
├── 📄 .env.example             # Environment template
├── 📄 .gitignore
├── 📄 README.md
└── 📄 LICENSE
```

## 🧪 Testing

### Running Tests

```bash
# Backend tests
cd backend

# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test suites
npm run test:unit
npm run test:integration
npm run test:e2e

# Run tests in watch mode
npm run test:watch

# Frontend tests
cd frontend

# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Test Coverage

The project maintains high test coverage across all components:

- **Unit Tests**: Individual function and component testing
- **Integration Tests**: API endpoint and database integration testing
- **End-to-End Tests**: Complete user workflow testing
- **Performance Tests**: Load testing and performance benchmarking
- **Security Tests**: Security vulnerability and penetration testing

## 📚 API Documentation

### Interactive API Documentation

Once the backend is running, you can access the interactive API documentation at:
- **Swagger UI**: http://localhost:5000/api-docs
- **Postman Collection**: Available in `/docs/postman/`

### Key API Endpoints

#### Authentication
```
POST   /api/auth/register     # User registration
POST   /api/auth/login        # User login
POST   /api/auth/refresh      # Refresh JWT token
POST   /api/auth/logout       # User logout
POST   /api/auth/forgot       # Password reset request
POST   /api/auth/reset        # Password reset confirmation
```

#### Health Records
```
GET    /api/health-records    # Get user's health records
POST   /api/health-records    # Create new health record
GET    /api/health-records/:id # Get specific health record
PUT    /api/health-records/:id # Update health record
DELETE /api/health-records/:id # Delete health record
```

#### Appointments
```
GET    /api/appointments      # Get user's appointments
POST   /api/appointments      # Book new appointment
GET    /api/appointments/:id  # Get specific appointment
PUT    /api/appointments/:id  # Update appointment
DELETE /api/appointments/:id  # Cancel appointment
```

For complete API documentation, see [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md)

## 🚀 Deployment

### Development Deployment

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop services
docker-compose -f docker-compose.dev.yml down
```

### Production Deployment

```bash
# Build and start production services
docker-compose up -d

# Scale services
docker-compose up -d --scale backend=3 --scale frontend=2

# Update services
docker-compose pull && docker-compose up -d
```

### Cloud Deployment

For detailed deployment instructions including AWS, GCP, and Azure setups, see [DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md)

## 📊 Monitoring & Observability

### Health Checks

```bash
# Application health
curl http://localhost:5000/api/health

# Database connectivity
curl http://localhost:5000/api/health/database

# Cache connectivity
curl http://localhost:5000/api/health/cache
```

### Monitoring Stack

- **Prometheus**: Metrics collection and alerting
- **Grafana**: Visualization and dashboards
- **ELK Stack**: Centralized logging and analysis
- **Jaeger**: Distributed tracing (optional)

### Key Metrics

- API response times and throughput
- Database query performance
- Cache hit/miss ratios
- Error rates and types
- User activity and engagement
- System resource utilization

## 🔒 Security

### Security Features

- **Authentication**: JWT-based with refresh tokens
- **Authorization**: Role-based access control (RBAC)
- **Data Encryption**: AES-256 for sensitive data
- **Password Security**: bcrypt with configurable rounds
- **Rate Limiting**: Configurable per-endpoint limits
- **Input Validation**: Comprehensive request validation
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Input sanitization and CSP headers
- **HTTPS Enforcement**: SSL/TLS in production
- **Security Headers**: Helmet.js security headers

### Security Best Practices

- Regular security audits and dependency updates
- Environment variable management
- Secure file upload handling
- API versioning and deprecation
- Audit logging for sensitive operations
- Regular backup and disaster recovery testing

## 🤝 Contributing

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Add tests for new functionality**
5. **Run the test suite**
   ```bash
   npm test
   ```
6. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
7. **Push to your branch**
   ```bash
   git push origin feature/amazing-feature
   ```
8. **Open a Pull Request**

### Code Standards

- **ESLint**: JavaScript/TypeScript linting
- **Prettier**: Code formatting
- **Husky**: Git hooks for quality checks
- **Conventional Commits**: Standardized commit messages
- **JSDoc**: Code documentation

### Pull Request Guidelines

- Ensure all tests pass
- Maintain or improve code coverage
- Update documentation as needed
- Follow the existing code style
- Provide clear commit messages
- Reference related issues

## 📈 Performance

### Optimization Strategies

- **Database Indexing**: Optimized MongoDB indexes
- **Caching**: Redis-based caching strategy
- **CDN Integration**: Static asset delivery
- **Code Splitting**: Lazy loading for frontend
- **Image Optimization**: WebP and AVIF support
- **Gzip Compression**: Response compression
- **Connection Pooling**: Database connection optimization

### Performance Metrics

- **API Response Time**: < 200ms for 95th percentile
- **Database Query Time**: < 100ms average
- **Cache Hit Ratio**: > 80%
- **Frontend Load Time**: < 3 seconds
- **Core Web Vitals**: All metrics in "Good" range

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check MongoDB connection
mongo mongodb://localhost:27017/health_management_dev

# Check Redis connection
redis-cli ping
```

#### Port Conflicts
```bash
# Check port usage
netstat -tulpn | grep :5000
lsof -i :5000

# Kill process using port
kill -9 $(lsof -t -i:5000)
```

#### Docker Issues
```bash
# Rebuild containers
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Clean Docker system
docker system prune -a
```

### Getting Help

- **Issues**: [GitHub Issues](https://github.com/your-org/SIH_Team_Phoenix/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-org/SIH_Team_Phoenix/discussions)
- **Documentation**: [Project Wiki](https://github.com/your-org/SIH_Team_Phoenix/wiki)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🏆 Team Phoenix

### Core Team

- **Project Lead**: [Name] - Full-stack development and architecture
- **Backend Developer**: [Name] - API development and database design
- **Frontend Developer**: [Name] - UI/UX and React development
- **DevOps Engineer**: [Name] - Infrastructure and deployment
- **QA Engineer**: [Name] - Testing and quality assurance
- **Designer**: [Name] - UI/UX design and user experience

### Acknowledgments

- Smart India Hackathon 2024 organizers
- Open source community for amazing tools and libraries
- Healthcare professionals for domain expertise
- Beta testers and early adopters

## 🔮 Roadmap

### Phase 1 (Current)
- ✅ Core authentication and authorization
- ✅ Basic health record management
- ✅ Appointment scheduling system
- ✅ Real-time notifications
- ✅ Responsive web interface

### Phase 2 (Q3 2024)
- 🔄 Telemedicine integration
- 🔄 AI-powered health insights
- 🔄 Mobile application (React Native)
- 🔄 Advanced analytics dashboard
- 🔄 Multi-language support

### Phase 3 (Q4 2024)
- 📋 IoT device integration
- 📋 Blockchain for health records
- 📋 Advanced AI diagnostics
- 📋 Healthcare provider network
- 📋 Insurance integration

### Phase 4 (2025)
- 📋 Machine learning predictions
- 📋 Wearable device integration
- 📋 Advanced telemedicine features
- 📋 Global healthcare network
- 📋 Research data platform

---

## 📞 Support

For support, email support@healthsystem.com or join our [Discord community](https://discord.gg/healthsystem).

---

<div align="center">
  <p><strong>Built with ❤️ by Team Phoenix for Smart India Hackathon 2024</strong></p>
  <p>
    <a href="https://github.com/your-org/SIH_Team_Phoenix">🌟 Star us on GitHub</a> |
    <a href="https://github.com/your-org/SIH_Team_Phoenix/issues">🐛 Report Bug</a> |
    <a href="https://github.com/your-org/SIH_Team_Phoenix/discussions">💬 Request Feature</a>
  </p>
</div>

---

*Last updated: July 3, 2023*