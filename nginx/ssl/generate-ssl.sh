#!/bin/bash
# Generate self-signed SSL certificates for development
# Production deployments should use proper SSL certificates from a CA

set -e

echo "Generating self-signed SSL certificates for SIH Health Platform..."

# Create SSL directory if it doesn't exist
mkdir -p /etc/nginx/ssl

# Generate private key
openssl genrsa -out /etc/nginx/ssl/nginx.key 2048

# Generate certificate signing request
openssl req -new -key /etc/nginx/ssl/nginx.key -out /etc/nginx/ssl/nginx.csr -subj "/C=IN/ST=Delhi/L=Delhi/O=SIH Health Platform/OU=IT Department/CN=localhost/emailAddress=admin@sih-health.local"

# Generate self-signed certificate
openssl x509 -req -days 365 -in /etc/nginx/ssl/nginx.csr -signkey /etc/nginx/ssl/nginx.key -out /etc/nginx/ssl/nginx.crt

# Set proper permissions
chmod 600 /etc/nginx/ssl/nginx.key
chmod 644 /etc/nginx/ssl/nginx.crt

# Clean up CSR file
rm /etc/nginx/ssl/nginx.csr

echo "SSL certificates generated successfully!"
echo "Certificate: /etc/nginx/ssl/nginx.crt"
echo "Private Key: /etc/nginx/ssl/nginx.key"
echo ""
echo "Note: These are self-signed certificates for development only."
echo "For production, replace with certificates from a trusted CA."