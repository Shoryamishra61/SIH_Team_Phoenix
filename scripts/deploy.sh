#!/bin/bash
# SIH Health Platform Deployment Script
# Production-ready deployment with health checks and rollback capabilities

set -euo pipefail

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
LOG_FILE="/tmp/sih-deploy-$(date +%Y%m%d-%H%M%S).log"

# Default values
ENVIRONMENT="staging"
IMAGE_TAG="latest"
NAMESPACE="sih-health"
HELM_RELEASE="sih-health-platform"
SKIP_TESTS=false
DRY_RUN=false
ROLLBACK=false
FORCE_DEPLOY=false

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Validate environment
validate_environment() {
    if [[ "$ENVIRONMENT" != "staging" && "$ENVIRONMENT" != "production" ]]; then
        log_error "Invalid environment: $ENVIRONMENT. Use 'staging' or 'production'"
        exit 1
    fi
    
    log_info "Deploying to: $ENVIRONMENT"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check if required tools are installed
    command -v docker >/dev/null 2>&1 || { log_error "Docker is required but not installed."; exit 1; }
    command -v kubectl >/dev/null 2>&1 || { log_error "kubectl is required but not installed."; exit 1; }
    command -v helm >/dev/null 2>&1 || { log_error "Helm is required but not installed."; exit 1; }
    
    # Check if .env file exists
    if [[ ! -f ".env.${ENVIRONMENT}" ]]; then
        log_error "Environment file .env.${ENVIRONMENT} not found"
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Load environment variables
load_environment() {
    log_info "Loading environment variables for $ENVIRONMENT..."
    
    # Load base environment
    if [[ -f ".env" ]]; then
        export $(cat .env | grep -v '^#' | xargs)
    fi
    
    # Load environment-specific variables
    export $(cat ".env.${ENVIRONMENT}" | grep -v '^#' | xargs)
    
    # Set deployment-specific variables
    export DEPLOY_TIMESTAMP=$(date +%Y%m%d-%H%M%S)
    export GIT_COMMIT=$(git rev-parse --short HEAD)
    export IMAGE_TAG="${GIT_COMMIT}-${DEPLOY_TIMESTAMP}"
    
    log_success "Environment variables loaded"
}

# Run tests
run_tests() {
    log_info "Running tests..."
    
    # Run unit tests
    npm run test:unit || {
        log_error "Unit tests failed"
        exit 1
    }
    
    # Run integration tests for staging
    if [[ "$ENVIRONMENT" == "staging" ]]; then
        npm run test:integration || {
            log_error "Integration tests failed"
            exit 1
        }
    fi
    
    # Run security audit
    npm run security:audit || {
        log_warning "Security audit found issues. Review before proceeding."
        read -p "Continue deployment? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    }
    
    log_success "Tests passed"
}

# Build Docker images
build_images() {
    log_info "Building Docker images..."
    
    # Build backend image
    docker build -t "${DOCKER_REGISTRY}/${PROJECT_NAME}-backend:${IMAGE_TAG}" \
        --build-arg NODE_ENV="$ENVIRONMENT" \
        --build-arg BUILD_DATE="$(date -u +'%Y-%m-%dT%H:%M:%SZ')" \
        --build-arg VCS_REF="$GIT_COMMIT" \
        -f backend/Dockerfile .
    
    # Build frontend image
    docker build -t "${DOCKER_REGISTRY}/${PROJECT_NAME}-frontend:${IMAGE_TAG}" \
        --build-arg NODE_ENV="$ENVIRONMENT" \
        --build-arg BUILD_DATE="$(date -u +'%Y-%m-%dT%H:%M:%SZ')" \
        --build-arg VCS_REF="$GIT_COMMIT" \
        -f frontend/Dockerfile .
    
    log_success "Docker images built successfully"
}

# Push images to registry
push_images() {
    log_info "Pushing images to registry..."
    
    # Login to registry
    echo "$DOCKER_REGISTRY_PASSWORD" | docker login "$DOCKER_REGISTRY" -u "$DOCKER_REGISTRY_USERNAME" --password-stdin
    
    # Push images
    docker push "${DOCKER_REGISTRY}/${PROJECT_NAME}-backend:${IMAGE_TAG}"
    docker push "${DOCKER_REGISTRY}/${PROJECT_NAME}-frontend:${IMAGE_TAG}"
    
    # Tag as latest for the environment
    docker tag "${DOCKER_REGISTRY}/${PROJECT_NAME}-backend:${IMAGE_TAG}" "${DOCKER_REGISTRY}/${PROJECT_NAME}-backend:${ENVIRONMENT}-latest"
    docker tag "${DOCKER_REGISTRY}/${PROJECT_NAME}-frontend:${IMAGE_TAG}" "${DOCKER_REGISTRY}/${PROJECT_NAME}-frontend:${ENVIRONMENT}-latest"
    
    docker push "${DOCKER_REGISTRY}/${PROJECT_NAME}-backend:${ENVIRONMENT}-latest"
    docker push "${DOCKER_REGISTRY}/${PROJECT_NAME}-frontend:${ENVIRONMENT}-latest"
    
    log_success "Images pushed to registry"
}

# Deploy to Kubernetes
deploy_kubernetes() {
    log_info "Deploying to Kubernetes..."
    
    # Create namespace if it doesn't exist
    kubectl create namespace "$KUBERNETES_NAMESPACE" --dry-run=client -o yaml | kubectl apply -f -
    
    # Deploy using Helm
    helm upgrade --install "$HELM_RELEASE_NAME" ./k8s/helm-chart \
        --namespace "$KUBERNETES_NAMESPACE" \
        --set image.backend.tag="$IMAGE_TAG" \
        --set image.frontend.tag="$IMAGE_TAG" \
        --set environment="$ENVIRONMENT" \
        --set ingress.host="$INGRESS_HOST" \
        --values "./k8s/values-${ENVIRONMENT}.yaml" \
        --wait --timeout=10m
    
    log_success "Deployment to Kubernetes completed"
}

# Deploy using Docker Compose (for simple deployments)
deploy_docker_compose() {
    log_info "Deploying using Docker Compose..."
    
    # Export variables for docker-compose
    export IMAGE_TAG
    export ENVIRONMENT
    
    # Deploy
    if [[ "$ENVIRONMENT" == "production" ]]; then
        docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
    else
        docker-compose -f docker-compose.yml -f docker-compose.staging.yml up -d --build
    fi
    
    log_success "Docker Compose deployment completed"
}

# Run database migrations
run_migrations() {
    log_info "Running database migrations..."
    
    # Wait for database to be ready
    kubectl wait --for=condition=ready pod -l app=mongodb -n "$KUBERNETES_NAMESPACE" --timeout=300s
    
    # Run migrations
    kubectl run migration-job-"$DEPLOY_TIMESTAMP" \
        --image="${DOCKER_REGISTRY}/${PROJECT_NAME}-backend:${IMAGE_TAG}" \
        --restart=Never \
        --namespace="$KUBERNETES_NAMESPACE" \
        --env="NODE_ENV=$ENVIRONMENT" \
        --command -- npm run db:migrate
    
    # Wait for migration to complete
    kubectl wait --for=condition=complete job/migration-job-"$DEPLOY_TIMESTAMP" -n "$KUBERNETES_NAMESPACE" --timeout=300s
    
    log_success "Database migrations completed"
}

# Health check
health_check() {
    log_info "Performing health check..."
    
    # Get service URL
    if [[ "$DEPLOYMENT_TYPE" == "kubernetes" ]]; then
        SERVICE_URL="http://${INGRESS_HOST}"
    else
        SERVICE_URL="http://localhost:${BACKEND_PORT:-5000}"
    fi
    
    # Wait for service to be ready
    for i in {1..30}; do
        if curl -f "${SERVICE_URL}/api/health" >/dev/null 2>&1; then
            log_success "Health check passed"
            return 0
        fi
        log_info "Waiting for service to be ready... (attempt $i/30)"
        sleep 10
    done
    
    log_error "Health check failed after 5 minutes"
    return 1
}

# Rollback function
rollback() {
    log_warning "Rolling back deployment..."
    
    if [[ "$DEPLOYMENT_TYPE" == "kubernetes" ]]; then
        helm rollback "$HELM_RELEASE_NAME" --namespace="$KUBERNETES_NAMESPACE"
    else
        # For Docker Compose, we would need to keep track of previous images
        log_error "Rollback not implemented for Docker Compose deployments"
        return 1
    fi
    
    log_success "Rollback completed"
}

# Cleanup old deployments
cleanup() {
    log_info "Cleaning up old deployments..."
    
    # Keep only last 5 releases in Helm
    if [[ "$DEPLOYMENT_TYPE" == "kubernetes" ]]; then
        helm history "$HELM_RELEASE_NAME" --namespace="$KUBERNETES_NAMESPACE" --max=5
    fi
    
    # Clean up old Docker images
    docker image prune -f
    
    log_success "Cleanup completed"
}

# Send notification
send_notification() {
    local status=$1
    local message=$2
    
    if [[ -n "$SLACK_WEBHOOK_URL" ]]; then
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"🚀 Deployment $status: $message\"}" \
            "$SLACK_WEBHOOK_URL"
    fi
    
    if [[ -n "$DISCORD_WEBHOOK_URL" ]]; then
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"content\":\"🚀 Deployment $status: $message\"}" \
            "$DISCORD_WEBHOOK_URL"
    fi
}

# Main deployment function
main() {
    log_info "Starting deployment of SIH Team Phoenix Health Platform to $ENVIRONMENT"
    
    # Determine deployment type
    DEPLOYMENT_TYPE=${DEPLOYMENT_TYPE:-"docker-compose"}
    
    # Trap errors and rollback
    trap 'log_error "Deployment failed!"; rollback; send_notification "FAILED" "Deployment to $ENVIRONMENT failed"; exit 1' ERR
    
    validate_environment
    check_prerequisites
    load_environment
    
    # Production requires additional confirmation
    if [[ "$ENVIRONMENT" == "production" ]]; then
        log_warning "You are about to deploy to PRODUCTION!"
        read -p "Are you sure you want to continue? (yes/no): " -r
        if [[ ! $REPLY == "yes" ]]; then
            log_info "Deployment cancelled"
            exit 0
        fi
    fi
    
    run_tests
    build_images
    
    if [[ "$DEPLOYMENT_TYPE" == "kubernetes" ]]; then
        push_images
        deploy_kubernetes
        run_migrations
    else
        deploy_docker_compose
    fi
    
    health_check || {
        log_error "Health check failed, rolling back..."
        rollback
        exit 1
    }
    
    cleanup
    
    log_success "Deployment to $ENVIRONMENT completed successfully!"
    send_notification "SUCCESS" "Deployment to $ENVIRONMENT completed successfully"
    
    # Display deployment info
    echo
    log_info "Deployment Information:"
    echo "  Environment: $ENVIRONMENT"
    echo "  Image Tag: $IMAGE_TAG"
    echo "  Git Commit: $GIT_COMMIT"
    echo "  Timestamp: $DEPLOY_TIMESTAMP"
    if [[ "$DEPLOYMENT_TYPE" == "kubernetes" ]]; then
        echo "  Service URL: http://${INGRESS_HOST}"
        echo "  Namespace: $KUBERNETES_NAMESPACE"
    else
        echo "  Service URL: http://localhost:${BACKEND_PORT:-5000}"
    fi
    echo
}

# Run main function
main "$@"