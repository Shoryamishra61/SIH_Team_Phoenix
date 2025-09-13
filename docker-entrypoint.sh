#!/bin/sh
set -e

# Docker entrypoint script for Health Management System
# Handles graceful startup and shutdown of both frontend and backend services

echo "🚀 Starting Health Management System..."

# Function to handle graceful shutdown
shutdown() {
    echo "\n🛑 Received shutdown signal, stopping services..."
    
    # Kill background processes
    if [ ! -z "$BACKEND_PID" ]; then
        echo "Stopping backend (PID: $BACKEND_PID)..."
        kill -TERM "$BACKEND_PID" 2>/dev/null || true
        wait "$BACKEND_PID" 2>/dev/null || true
    fi
    
    if [ ! -z "$FRONTEND_PID" ]; then
        echo "Stopping frontend (PID: $FRONTEND_PID)..."
        kill -TERM "$FRONTEND_PID" 2>/dev/null || true
        wait "$FRONTEND_PID" 2>/dev/null || true
    fi
    
    echo "✅ Services stopped gracefully"
    exit 0
}

# Set up signal handlers
trap shutdown SIGTERM SIGINT SIGQUIT

# Validate required environment variables
required_vars="MONGODB_URI JWT_SECRET"
for var in $required_vars; do
    eval value=\$$var
    if [ -z "$value" ]; then
        echo "❌ Error: Required environment variable $var is not set"
        exit 1
    fi
done

# Set default values for optional variables
export NODE_ENV=${NODE_ENV:-production}
export PORT=${PORT:-3000}
export FRONTEND_PORT=${FRONTEND_PORT:-3001}
export LOG_LEVEL=${LOG_LEVEL:-info}
export REDIS_URL=${REDIS_URL:-redis://redis:6379}

echo "📋 Configuration:"
echo "  - Environment: $NODE_ENV"
echo "  - Backend Port: $PORT"
echo "  - Frontend Port: $FRONTEND_PORT"
echo "  - Log Level: $LOG_LEVEL"
echo "  - MongoDB: ${MONGODB_URI%%@*}@***" # Hide credentials in logs
echo "  - Redis: $REDIS_URL"

# Wait for dependencies
echo "\n⏳ Waiting for dependencies..."

# Wait for MongoDB
echo "Checking MongoDB connection..."
until node -e "
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI, { 
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 5000 
})
.then(() => { 
  console.log('MongoDB connected'); 
  mongoose.disconnect(); 
  process.exit(0); 
})
.catch(err => { 
  console.log('MongoDB not ready:', err.message); 
  process.exit(1); 
});
" 2>/dev/null; do
    echo "MongoDB not ready, waiting 5 seconds..."
    sleep 5
done

# Wait for Redis (optional)
if [ "$REDIS_URL" != "" ]; then
    echo "Checking Redis connection..."
    until node -e "
    const Redis = require('ioredis');
    const redis = new Redis(process.env.REDIS_URL, { 
      connectTimeout: 5000,
      lazyConnect: true 
    });
    redis.connect()
    .then(() => { 
      console.log('Redis connected'); 
      redis.disconnect(); 
      process.exit(0); 
    })
    .catch(err => { 
      console.log('Redis not ready:', err.message); 
      process.exit(1); 
    });
    " 2>/dev/null; do
        echo "Redis not ready, waiting 3 seconds..."
        sleep 3
    done
fi

echo "✅ All dependencies are ready"

# Initialize database indexes
echo "\n🔧 Initializing database..."
cd /app/backend
node -e "
const { createAllIndexes } = require('./src/config/indexes');
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI)
.then(() => createAllIndexes())
.then(() => {
  console.log('Database indexes created successfully');
  mongoose.disconnect();
  process.exit(0);
})
.catch(err => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});
" || {
    echo "❌ Database initialization failed"
    exit 1
}

# Start backend service
echo "\n🔧 Starting backend service..."
cd /app/backend
npm start &
BACKEND_PID=$!
echo "Backend started with PID: $BACKEND_PID"

# Wait a moment for backend to initialize
sleep 5

# Check if backend is healthy
echo "Checking backend health..."
for i in $(seq 1 10); do
    if curl -f -s "http://localhost:$PORT/api/health" > /dev/null 2>&1; then
        echo "✅ Backend is healthy"
        break
    fi
    
    if [ $i -eq 10 ]; then
        echo "❌ Backend health check failed after 10 attempts"
        shutdown
        exit 1
    fi
    
    echo "Backend not ready, attempt $i/10..."
    sleep 3
done

# Start frontend service (if frontend dist exists)
if [ -d "/app/frontend/dist" ]; then
    echo "\n🎨 Starting frontend service..."
    
    # Create a simple static file server for the frontend
    cd /app/frontend
    
    # Use a simple Node.js static server
    node -e "
    const express = require('express');
    const path = require('path');
    const app = express();
    
    // Serve static files
    app.use(express.static('dist'));
    
    // Handle SPA routing
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
    
    const port = process.env.FRONTEND_PORT || 3001;
    app.listen(port, () => {
        console.log(\`Frontend server running on port \${port}\`);
    });
    " &
    
    FRONTEND_PID=$!
    echo "Frontend started with PID: $FRONTEND_PID"
    
    # Wait for frontend to be ready
    sleep 3
    
    # Check if frontend is healthy
    echo "Checking frontend health..."
    for i in $(seq 1 5); do
        if curl -f -s "http://localhost:$FRONTEND_PORT" > /dev/null 2>&1; then
            echo "✅ Frontend is healthy"
            break
        fi
        
        if [ $i -eq 5 ]; then
            echo "⚠️  Frontend health check failed, but continuing..."
            break
        fi
        
        echo "Frontend not ready, attempt $i/5..."
        sleep 2
    done
else
    echo "⚠️  Frontend dist directory not found, skipping frontend service"
fi

echo "\n🎉 Health Management System is ready!"
echo "📊 Backend API: http://localhost:$PORT"
if [ ! -z "$FRONTEND_PID" ]; then
    echo "🎨 Frontend UI: http://localhost:$FRONTEND_PORT"
fi
echo "📋 Health Check: http://localhost:$PORT/api/health"
echo "📖 API Docs: http://localhost:$PORT/api/docs"

# Monitor services and wait for shutdown signal
echo "\n👀 Monitoring services..."
while true; do
    # Check if backend is still running
    if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
        echo "❌ Backend process died unexpectedly"
        shutdown
        exit 1
    fi
    
    # Check if frontend is still running (if it was started)
    if [ ! -z "$FRONTEND_PID" ] && ! kill -0 "$FRONTEND_PID" 2>/dev/null; then
        echo "⚠️  Frontend process died, restarting..."
        
        # Restart frontend
        cd /app/frontend
        node -e "
        const express = require('express');
        const path = require('path');
        const app = express();
        
        app.use(express.static('dist'));
        app.get('*', (req, res) => {
            res.sendFile(path.join(__dirname, 'dist', 'index.html'));
        });
        
        const port = process.env.FRONTEND_PORT || 3001;
        app.listen(port, () => {
            console.log(\`Frontend server restarted on port \${port}\`);
        });
        " &
        
        FRONTEND_PID=$!
        echo "Frontend restarted with PID: $FRONTEND_PID"
    fi
    
    sleep 10
done