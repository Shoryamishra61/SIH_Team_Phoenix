#!/bin/bash
# SIH Health Platform Backup Script
# Automated backup solution for MongoDB, Redis, and application data

set -euo pipefail

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/sih-health}"
LOG_FILE="$BACKUP_DIR/backup-$(date +%Y%m%d-%H%M%S).log"

# Default values
ENVIRONMENT="production"
RETENTION_DAYS=30
COMPRESSION=true
ENCRYPTION=false
REMOTE_STORAGE=false
VERIFY_BACKUP=true
NOTIFY=false

# Database configuration
MONGODB_HOST="${MONGODB_HOST:-localhost}"
MONGODB_PORT="${MONGODB_PORT:-27017}"
MONGODB_DATABASE="${MONGODB_DATABASE:-sih_health}"
MONGODB_USERNAME="${MONGODB_USERNAME:-}"
MONGODB_PASSWORD="${MONGODB_PASSWORD:-}"

REDIS_HOST="${REDIS_HOST:-localhost}"
REDIS_PORT="${REDIS_PORT:-6379}"
REDIS_PASSWORD="${REDIS_PASSWORD:-}"

# Remote storage configuration
S3_BUCKET="${S3_BUCKET:-}"
S3_REGION="${S3_REGION:-us-east-1}"
GCS_BUCKET="${GCS_BUCKET:-}"
AZURE_CONTAINER="${AZURE_CONTAINER:-}"

# Encryption configuration
ENCRYPTION_KEY="${ENCRYPTION_KEY:-}"
GPG_RECIPIENT="${GPG_RECIPIENT:-}"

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

# Load environment variables
load_environment() {
    if [[ -f ".env" ]]; then
        export $(cat .env | grep -v '^#' | xargs)
    fi
    
    if [[ -f ".env.production" ]]; then
        export $(cat .env.production | grep -v '^#' | xargs)
    fi
}

# Create backup directory
setup_backup_dir() {
    log_info "Setting up backup directory..."
    
    mkdir -p "$BACKUP_DIR"
    mkdir -p "$BACKUP_DIR/database"
    mkdir -p "$BACKUP_DIR/files"
    mkdir -p "$BACKUP_DIR/logs"
    
    log_success "Backup directory created: $BACKUP_DIR"
}

# Backup MongoDB database
backup_mongodb() {
    log_info "Backing up MongoDB database..."
    
    local backup_file="$BACKUP_DIR/database/mongodb_${TIMESTAMP}.gz"
    
    # Get MongoDB connection details
    local mongo_host=${MONGODB_HOST:-localhost}
    local mongo_port=${MONGODB_PORT:-27017}
    local mongo_db=${MONGODB_DATABASE:-health_platform}
    local mongo_user=${MONGODB_USERNAME:-}
    local mongo_pass=${MONGODB_PASSWORD:-}
    
    # Build mongodump command
    local mongodump_cmd="mongodump --host ${mongo_host}:${mongo_port} --db ${mongo_db}"
    
    if [[ -n "$mongo_user" && -n "$mongo_pass" ]]; then
        mongodump_cmd="$mongodump_cmd --username $mongo_user --password $mongo_pass --authenticationDatabase admin"
    fi
    
    # Execute backup
    $mongodump_cmd --archive="$backup_file" --gzip
    
    # Verify backup
    if [[ -f "$backup_file" ]]; then
        local file_size=$(du -h "$backup_file" | cut -f1)
        log_success "MongoDB backup completed: $backup_file ($file_size)"
        echo "$backup_file" >> "$BACKUP_DIR/database/backup_manifest_${TIMESTAMP}.txt"
    else
        log_error "MongoDB backup failed"
        return 1
    fi
}

# Backup Redis data
backup_redis() {
    log_info "Backing up Redis data..."
    
    local backup_file="$BACKUP_DIR/database/redis_${TIMESTAMP}.rdb"
    
    # Get Redis connection details
    local redis_host=${REDIS_HOST:-localhost}
    local redis_port=${REDIS_PORT:-6379}
    local redis_pass=${REDIS_PASSWORD:-}
    
    # Create Redis backup
    if [[ -n "$redis_pass" ]]; then
        redis-cli -h "$redis_host" -p "$redis_port" -a "$redis_pass" --rdb "$backup_file"
    else
        redis-cli -h "$redis_host" -p "$redis_port" --rdb "$backup_file"
    fi
    
    # Verify backup
    if [[ -f "$backup_file" ]]; then
        local file_size=$(du -h "$backup_file" | cut -f1)
        log_success "Redis backup completed: $backup_file ($file_size)"
        echo "$backup_file" >> "$BACKUP_DIR/database/backup_manifest_${TIMESTAMP}.txt"
    else
        log_error "Redis backup failed"
        return 1
    fi
}

# Backup application files
backup_files() {
    log_info "Backing up application files..."
    
    local backup_file="$BACKUP_DIR/files/app_files_${TIMESTAMP}.tar.gz"
    
    # Files and directories to backup
    local files_to_backup=(
        "backend/uploads"
        "backend/logs"
        "docs"
        "k8s"
        "scripts"
        ".env.example"
        "docker-compose.yml"
        "docker-compose.dev.yml"
        "README.md"
    )
    
    # Create tar archive
    tar -czf "$backup_file" "${files_to_backup[@]}" 2>/dev/null || {
        log_warning "Some files may not exist, continuing with available files"
    }
    
    # Verify backup
    if [[ -f "$backup_file" ]]; then
        local file_size=$(du -h "$backup_file" | cut -f1)
        log_success "Application files backup completed: $backup_file ($file_size)"
        echo "$backup_file" >> "$BACKUP_DIR/files/backup_manifest_${TIMESTAMP}.txt"
    else
        log_error "Application files backup failed"
        return 1
    fi
}

# Backup configuration files
backup_config() {
    log_info "Backing up configuration files..."
    
    local backup_file="$BACKUP_DIR/files/config_${TIMESTAMP}.tar.gz"
    
    # Configuration files to backup
    local config_files=(
        ".env"
        ".env.production"
        ".env.staging"
        "backend/.env"
        "frontend/.env"
        "k8s/values-production.yaml"
        "k8s/values-staging.yaml"
    )
    
    # Create tar archive (only existing files)
    local existing_files=()
    for file in "${config_files[@]}"; do
        if [[ -f "$file" ]]; then
            existing_files+=("$file")
        fi
    done
    
    if [[ ${#existing_files[@]} -gt 0 ]]; then
        tar -czf "$backup_file" "${existing_files[@]}"
        
        local file_size=$(du -h "$backup_file" | cut -f1)
        log_success "Configuration backup completed: $backup_file ($file_size)"
        echo "$backup_file" >> "$BACKUP_DIR/files/backup_manifest_${TIMESTAMP}.txt"
    else
        log_warning "No configuration files found to backup"
    fi
}

# Upload to S3 (if configured)
upload_to_s3() {
    if [[ -z "$AWS_ACCESS_KEY_ID" || -z "$AWS_SECRET_ACCESS_KEY" ]]; then
        log_warning "AWS credentials not configured, skipping S3 upload"
        return 0
    fi
    
    log_info "Uploading backups to S3..."
    
    # Upload database backups
    if [[ -d "$BACKUP_DIR/database" ]]; then
        aws s3 sync "$BACKUP_DIR/database" "s3://$S3_BUCKET/database/" --delete
    fi
    
    # Upload file backups
    if [[ -d "$BACKUP_DIR/files" ]]; then
        aws s3 sync "$BACKUP_DIR/files" "s3://$S3_BUCKET/files/" --delete
    fi
    
    log_success "Backups uploaded to S3: s3://$S3_BUCKET"
}

# Cleanup old backups
cleanup_old_backups() {
    log_info "Cleaning up old backups..."
    
    # Remove local backups older than retention period
    find "$BACKUP_DIR" -type f -mtime +$RETENTION_DAYS -delete
    
    # Remove empty directories
    find "$BACKUP_DIR" -type d -empty -delete
    
    log_success "Old backups cleaned up (older than $RETENTION_DAYS days)"
}

# Verify backup integrity
verify_backups() {
    log_info "Verifying backup integrity..."
    
    local verification_failed=false
    
    # Verify MongoDB backup
    local mongo_backup=$(find "$BACKUP_DIR/database" -name "mongodb_${TIMESTAMP}.gz" -type f)
    if [[ -n "$mongo_backup" ]]; then
        if gzip -t "$mongo_backup" 2>/dev/null; then
            log_success "MongoDB backup integrity verified"
        else
            log_error "MongoDB backup integrity check failed"
            verification_failed=true
        fi
    fi
    
    # Verify Redis backup
    local redis_backup=$(find "$BACKUP_DIR/database" -name "redis_${TIMESTAMP}.rdb" -type f)
    if [[ -n "$redis_backup" ]]; then
        if file "$redis_backup" | grep -q "Redis RDB"; then
            log_success "Redis backup integrity verified"
        else
            log_error "Redis backup integrity check failed"
            verification_failed=true
        fi
    fi
    
    # Verify tar archives
    for tar_file in $(find "$BACKUP_DIR/files" -name "*_${TIMESTAMP}.tar.gz" -type f); do
        if tar -tzf "$tar_file" >/dev/null 2>&1; then
            log_success "Archive integrity verified: $(basename "$tar_file")"
        else
            log_error "Archive integrity check failed: $(basename "$tar_file")"
            verification_failed=true
        fi
    done
    
    if [[ "$verification_failed" == "true" ]]; then
        log_error "Backup verification failed"
        return 1
    else
        log_success "All backups verified successfully"
    fi
}

# Send notification
send_notification() {
    local status=$1
    local message=$2
    
    if [[ -n "$SLACK_WEBHOOK_URL" ]]; then
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"💾 Backup $status: $message\"}" \
            "$SLACK_WEBHOOK_URL"
    fi
    
    if [[ -n "$DISCORD_WEBHOOK_URL" ]]; then
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"content\":\"💾 Backup $status: $message\"}" \
            "$DISCORD_WEBHOOK_URL"
    fi
}

# Generate backup report
generate_report() {
    local report_file="$BACKUP_DIR/logs/backup_report_${TIMESTAMP}.txt"
    
    cat > "$report_file" << EOF
SIH Team Phoenix Health Platform - Backup Report
===============================================

Backup Type: $BACKUP_TYPE
Timestamp: $TIMESTAMP
Date: $(date)

Backup Summary:
--------------
EOF
    
    # Add file sizes and counts
    if [[ -d "$BACKUP_DIR/database" ]]; then
        echo "Database Backups:" >> "$report_file"
        ls -lh "$BACKUP_DIR/database/"*"$TIMESTAMP"* >> "$report_file" 2>/dev/null || echo "  No database backups created" >> "$report_file"
        echo "" >> "$report_file"
    fi
    
    if [[ -d "$BACKUP_DIR/files" ]]; then
        echo "File Backups:" >> "$report_file"
        ls -lh "$BACKUP_DIR/files/"*"$TIMESTAMP"* >> "$report_file" 2>/dev/null || echo "  No file backups created" >> "$report_file"
        echo "" >> "$report_file"
    fi
    
    # Add total backup size
    local total_size=$(du -sh "$BACKUP_DIR" | cut -f1)
    echo "Total Backup Size: $total_size" >> "$report_file"
    
    log_success "Backup report generated: $report_file"
}

# Main backup function
main() {
    log_info "Starting backup process: $BACKUP_TYPE"
    
    # Trap errors
    trap 'log_error "Backup process failed!"; send_notification "FAILED" "Backup process failed"; exit 1' ERR
    
    load_environment
    setup_backup_dir
    
    case "$BACKUP_TYPE" in
        "full")
            backup_mongodb
            backup_redis
            backup_files
            backup_config
            ;;
        "incremental")
            # For incremental, we'll backup only changed files
            backup_mongodb  # Always backup database for consistency
            backup_redis
            backup_config   # Config changes are important
            ;;
        "database")
            backup_mongodb
            backup_redis
            ;;
        "files")
            backup_files
            backup_config
            ;;
        *)
            log_error "Invalid backup type: $BACKUP_TYPE. Use: full, incremental, database, or files"
            exit 1
            ;;
    esac
    
    verify_backups
    upload_to_s3
    cleanup_old_backups
    generate_report
    
    log_success "Backup process completed successfully!"
    send_notification "SUCCESS" "Backup process completed successfully"
    
    # Display backup summary
    echo
    log_info "Backup Summary:"
    echo "  Type: $BACKUP_TYPE"
    echo "  Timestamp: $TIMESTAMP"
    echo "  Location: $BACKUP_DIR"
    if [[ -n "$AWS_ACCESS_KEY_ID" ]]; then
        echo "  S3 Bucket: s3://$S3_BUCKET"
    fi
    echo "  Total Size: $(du -sh "$BACKUP_DIR" | cut -f1)"
    echo
}

# Run main function
main "$@"