#!/bin/bash

# NutriVeda SaaS Multi-Hospital Deployment Script
# Automated deployment for cloud-based multi-tenant architecture

set -e

# Configuration
APP_NAME="nutriveda"
ENVIRONMENT=${ENVIRONMENT:-"production"}
AWS_REGION=${AWS_REGION:-"us-west-2"}
CLUSTER_NAME="${APP_NAME}-cluster"
NAMESPACE_PREFIX="hospital"
DOMAIN=${DOMAIN:-"nutriveda.com"}
REGISTRY=${REGISTRY:-"your-account.dkr.ecr.us-west-2.amazonaws.com"}
APP_VERSION=${APP_VERSION:-"latest"}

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

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check required tools
    local tools=("aws" "kubectl" "helm" "terraform" "docker")
    for tool in "${tools[@]}"; do
        if ! command -v "$tool" &> /dev/null; then
            log_error "$tool is not installed or not in PATH"
            exit 1
        fi
    done
    
    # Check AWS credentials
    if ! aws sts get-caller-identity &> /dev/null; then
        log_error "AWS credentials not configured"
        exit 1
    fi
    
    # Check kubectl context
    if ! kubectl cluster-info &> /dev/null; then
        log_error "kubectl not configured or cluster not accessible"
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Deploy infrastructure with Terraform
deploy_infrastructure() {
    log_info "Deploying cloud infrastructure..."
    
    cd cloud/terraform
    
    # Initialize Terraform
    terraform init
    
    # Plan deployment
    terraform plan -var="environment=$ENVIRONMENT" -var="aws_region=$AWS_REGION" -out=tfplan
    
    # Apply infrastructure
    terraform apply tfplan
    
    # Get outputs
    CLUSTER_ENDPOINT=$(terraform output -raw cluster_endpoint)
    RDS_ENDPOINT=$(terraform output -raw rds_endpoint)
    REDIS_ENDPOINT=$(terraform output -raw redis_endpoint)
    ALB_DNS=$(terraform output -raw alb_dns_name)
    
    log_success "Infrastructure deployed successfully"
    
    cd ../..
}

# Configure kubectl for EKS
configure_kubectl() {
    log_info "Configuring kubectl for EKS cluster..."
    
    aws eks update-kubeconfig --region "$AWS_REGION" --name "$CLUSTER_NAME"
    
    # Verify connection
    kubectl cluster-info
    
    log_success "kubectl configured successfully"
}

# Install cluster-wide components
install_cluster_components() {
    log_info "Installing cluster-wide components..."
    
    # Install AWS Load Balancer Controller
    helm repo add eks https://aws.github.io/eks-charts
    helm repo update
    
    helm upgrade --install aws-load-balancer-controller eks/aws-load-balancer-controller \
        -n kube-system \
        --set clusterName="$CLUSTER_NAME" \
        --set serviceAccount.create=false \
        --set serviceAccount.name=aws-load-balancer-controller
    
    # Install NGINX Ingress Controller
    helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
    helm upgrade --install ingress-nginx ingress-nginx/ingress-nginx \
        --namespace ingress-nginx \
        --create-namespace \
        --set controller.service.type=LoadBalancer
    
    # Install Cert Manager for SSL
    helm repo add jetstack https://charts.jetstack.io
    helm upgrade --install cert-manager jetstack/cert-manager \
        --namespace cert-manager \
        --create-namespace \
        --set installCRDs=true
    
    # Install Prometheus and Grafana for monitoring
    helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
    helm upgrade --install kube-prometheus-stack prometheus-community/kube-prometheus-stack \
        --namespace monitoring \
        --create-namespace \
        --set grafana.adminPassword=admin123
    
    log_success "Cluster components installed successfully"
}

# Build and push Docker images
build_and_push_images() {
    log_info "Building and pushing Docker images..."
    
    # Login to ECR
    aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$REGISTRY"
    
    # Build backend image
    log_info "Building backend image..."
    docker build -t "$REGISTRY/$APP_NAME-backend:$APP_VERSION" -f backend/Dockerfile backend/
    docker push "$REGISTRY/$APP_NAME-backend:$APP_VERSION"
    
    # Build frontend image
    log_info "Building frontend image..."
    docker build -t "$REGISTRY/$APP_NAME-frontend:$APP_VERSION" -f frontend/Dockerfile frontend/
    docker push "$REGISTRY/$APP_NAME-frontend:$APP_VERSION"
    
    log_success "Docker images built and pushed successfully"
}

# Create shared services namespace
create_shared_services() {
    log_info "Creating shared services namespace..."
    
    kubectl apply -f - <<EOF
apiVersion: v1
kind: Namespace
metadata:
  name: shared-services
  labels:
    app.kubernetes.io/name: nutriveda
    app.kubernetes.io/component: shared-services
---
apiVersion: v1
kind: Secret
metadata:
  name: database-credentials
  namespace: shared-services
type: Opaque
data:
  host: $(echo -n "$RDS_ENDPOINT" | base64)
  username: $(echo -n "nutriveda_admin" | base64)
  password: $(echo -n "$(openssl rand -base64 32)" | base64)
---
apiVersion: v1
kind: Secret
metadata:
  name: redis-credentials
  namespace: shared-services
type: Opaque
data:
  host: $(echo -n "$REDIS_ENDPOINT" | base64)
  port: $(echo -n "6379" | base64)
EOF
    
    log_success "Shared services namespace created"
}

# Deploy hospital tenant
deploy_hospital_tenant() {
    local hospital_id="$1"
    local hospital_name="$2"
    local hospital_tier="$3"
    local hospital_domain="$4"
    
    log_info "Deploying tenant for hospital: $hospital_name (ID: $hospital_id)"
    
    # Set tier-specific resource limits
    case "$hospital_tier" in
        "basic")
            CPU_REQUESTS="2"
            MEMORY_REQUESTS="4Gi"
            CPU_LIMITS="4"
            MEMORY_LIMITS="8Gi"
            STORAGE_REQUESTS="50Gi"
            BACKEND_REPLICAS="1"
            FRONTEND_REPLICAS="1"
            MAX_PATIENTS="500"
            ;;
        "premium")
            CPU_REQUESTS="4"
            MEMORY_REQUESTS="8Gi"
            CPU_LIMITS="8"
            MEMORY_LIMITS="16Gi"
            STORAGE_REQUESTS="100Gi"
            BACKEND_REPLICAS="2"
            FRONTEND_REPLICAS="2"
            MAX_PATIENTS="2000"
            ;;
        "enterprise")
            CPU_REQUESTS="8"
            MEMORY_REQUESTS="16Gi"
            CPU_LIMITS="16"
            MEMORY_LIMITS="32Gi"
            STORAGE_REQUESTS="200Gi"
            BACKEND_REPLICAS="3"
            FRONTEND_REPLICAS="3"
            MAX_PATIENTS="10000"
            ;;
        *)
            log_error "Invalid hospital tier: $hospital_tier"
            return 1
            ;;
    esac
    
    # Create namespace from template
    envsubst < k8s/multi-tenant/namespace-template.yaml | \
        sed "s/\${HOSPITAL_ID}/$hospital_id/g" | \
        sed "s/\${HOSPITAL_NAME}/$hospital_name/g" | \
        sed "s/\${HOSPITAL_TIER}/$hospital_tier/g" | \
        sed "s/\${CPU_REQUESTS}/$CPU_REQUESTS/g" | \
        sed "s/\${MEMORY_REQUESTS}/$MEMORY_REQUESTS/g" | \
        sed "s/\${CPU_LIMITS}/$CPU_LIMITS/g" | \
        sed "s/\${MEMORY_LIMITS}/$MEMORY_LIMITS/g" | \
        sed "s/\${STORAGE_REQUESTS}/$STORAGE_REQUESTS/g" | \
        kubectl apply -f -
    
    # Deploy application from template
    envsubst < k8s/multi-tenant/application-deployment.yaml | \
        sed "s/\${HOSPITAL_ID}/$hospital_id/g" | \
        sed "s/\${HOSPITAL_NAME}/$hospital_name/g" | \
        sed "s/\${HOSPITAL_TIER}/$hospital_tier/g" | \
        sed "s/\${APP_VERSION}/$APP_VERSION/g" | \
        sed "s/\${BACKEND_IMAGE}/$REGISTRY\/$APP_NAME-backend/g" | \
        sed "s/\${FRONTEND_IMAGE}/$REGISTRY\/$APP_NAME-frontend/g" | \
        sed "s/\${BACKEND_REPLICAS}/$BACKEND_REPLICAS/g" | \
        sed "s/\${FRONTEND_REPLICAS}/$FRONTEND_REPLICAS/g" | \
        sed "s/\${MAX_PATIENTS}/$MAX_PATIENTS/g" | \
        kubectl apply -f -
    
    # Create ingress for hospital
    kubectl apply -f - <<EOF
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: $hospital_id-ingress
  namespace: hospital-$hospital_id
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    nginx.ingress.kubernetes.io/force-ssl-redirect: "true"
spec:
  tls:
  - hosts:
    - $hospital_domain
    secretName: $hospital_id-tls
  rules:
  - host: $hospital_domain
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: nutriveda-frontend
            port:
              number: 80
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: nutriveda-backend
            port:
              number: 3000
EOF
    
    log_success "Hospital tenant deployed: $hospital_name"
}

# Deploy sample hospitals
deploy_sample_hospitals() {
    log_info "Deploying sample hospital tenants..."
    
    # Sample hospitals configuration
    declare -A hospitals=(
        ["apollo-delhi"]="Apollo Hospitals Delhi,premium,apollo-delhi.$DOMAIN"
        ["fortis-mumbai"]="Fortis Healthcare Mumbai,enterprise,fortis-mumbai.$DOMAIN"
        ["max-bangalore"]="Max Healthcare Bangalore,premium,max-bangalore.$DOMAIN"
        ["aiims-delhi"]="AIIMS Delhi,enterprise,aiims-delhi.$DOMAIN"
        ["manipal-udupi"]="Manipal Hospital Udupi,basic,manipal-udupi.$DOMAIN"
    )
    
    for hospital_id in "${!hospitals[@]}"; do
        IFS=',' read -r hospital_name hospital_tier hospital_domain <<< "${hospitals[$hospital_id]}"
        deploy_hospital_tenant "$hospital_id" "$hospital_name" "$hospital_tier" "$hospital_domain"
    done
    
    log_success "Sample hospitals deployed successfully"
}

# Setup monitoring and logging
setup_monitoring() {
    log_info "Setting up monitoring and logging..."
    
    # Deploy Fluentd for log aggregation
    kubectl apply -f - <<EOF
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: fluentd
  namespace: kube-system
spec:
  selector:
    matchLabels:
      name: fluentd
  template:
    metadata:
      labels:
        name: fluentd
    spec:
      containers:
      - name: fluentd
        image: fluent/fluentd-kubernetes-daemonset:v1-debian-elasticsearch
        env:
        - name: FLUENT_ELASTICSEARCH_HOST
          value: "elasticsearch.monitoring.svc.cluster.local"
        - name: FLUENT_ELASTICSEARCH_PORT
          value: "9200"
        volumeMounts:
        - name: varlog
          mountPath: /var/log
        - name: varlibdockercontainers
          mountPath: /var/lib/docker/containers
          readOnly: true
      volumes:
      - name: varlog
        hostPath:
          path: /var/log
      - name: varlibdockercontainers
        hostPath:
          path: /var/lib/docker/containers
EOF
    
    # Create Grafana dashboards for multi-tenant monitoring
    kubectl create configmap nutriveda-dashboards \
        --from-file=monitoring/grafana-dashboard.json \
        -n monitoring
    
    log_success "Monitoring and logging setup completed"
}

# Setup SSL certificates
setup_ssl() {
    log_info "Setting up SSL certificates..."
    
    kubectl apply -f - <<EOF
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: admin@$DOMAIN
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
    - http01:
        ingress:
          class: nginx
EOF
    
    log_success "SSL certificates setup completed"
}

# Verify deployment
verify_deployment() {
    log_info "Verifying deployment..."
    
    # Check cluster health
    kubectl get nodes
    kubectl get pods --all-namespaces
    
    # Check hospital namespaces
    kubectl get namespaces | grep hospital
    
    # Check ingress controllers
    kubectl get svc -n ingress-nginx
    
    # Check monitoring
    kubectl get pods -n monitoring
    
    log_success "Deployment verification completed"
}

# Cleanup function
cleanup() {
    log_info "Cleaning up temporary files..."
    rm -f tfplan
    log_success "Cleanup completed"
}

# Main deployment function
main() {
    log_info "Starting NutriVeda SaaS deployment..."
    
    # Set trap for cleanup
    trap cleanup EXIT
    
    # Execute deployment steps
    check_prerequisites
    deploy_infrastructure
    configure_kubectl
    install_cluster_components
    build_and_push_images
    create_shared_services
    setup_ssl
    deploy_sample_hospitals
    setup_monitoring
    verify_deployment
    
    log_success "NutriVeda SaaS deployment completed successfully!"
    log_info "Access your deployments at:"
    echo "  - Apollo Delhi: https://apollo-delhi.$DOMAIN"
    echo "  - Fortis Mumbai: https://fortis-mumbai.$DOMAIN"
    echo "  - Max Bangalore: https://max-bangalore.$DOMAIN"
    echo "  - AIIMS Delhi: https://aiims-delhi.$DOMAIN"
    echo "  - Manipal Udupi: https://manipal-udupi.$DOMAIN"
    echo "  - Monitoring: https://grafana.$DOMAIN (admin/admin123)"
}

# Script usage
usage() {
    echo "Usage: $0 [OPTIONS]"
    echo "Options:"
    echo "  -e, --environment    Environment (default: production)"
    echo "  -r, --region         AWS region (default: us-west-2)"
    echo "  -d, --domain         Base domain (default: nutriveda.com)"
    echo "  -v, --version        App version (default: latest)"
    echo "  -h, --help           Show this help message"
    echo ""
    echo "Environment variables:"
    echo "  ENVIRONMENT          Deployment environment"
    echo "  AWS_REGION           AWS region for deployment"
    echo "  DOMAIN               Base domain for hospitals"
    echo "  REGISTRY             Docker registry URL"
    echo "  APP_VERSION          Application version tag"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -e|--environment)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -r|--region)
            AWS_REGION="$2"
            shift 2
            ;;
        -d|--domain)
            DOMAIN="$2"
            shift 2
            ;;
        -v|--version)
            APP_VERSION="$2"
            shift 2
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            log_error "Unknown option: $1"
            usage
            exit 1
            ;;
    esac
done

# Run main function
main "$@"