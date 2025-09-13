import express from 'express';
// import { ApolloServer } from 'apollo-server-express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { connectDatabases } from './config/database';
// import { typeDefs } from './graphql/typeDefs';
// import { resolvers } from './graphql/resolvers';
const authMiddleware = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const auditLogger = require('./middleware/auditLogger');
import { logger } from './utils/logger';
const healthCheck = require('./routes/health');
const websocketService = require('./services/websocket');
import dietPlanRoutes from './routes/dietPlanRoutes';
import foodItemRoutes from './routes/foodItemRoutes';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || 'development';

async function startServer() {
  try {
    // Initialize Express app
    const app = express();
    const httpServer = createServer(app);

    // Security middleware
    app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
      hsts: {
        maxAge: parseInt(process.env.HSTS_MAX_AGE || '31536000'),
        includeSubDomains: true,
        preload: true
      }
    }));

    // CORS configuration
    app.use(cors({
      origin: process.env.CORS_ORIGIN?.split(',') || 'http://localhost:5173',
      credentials: process.env.CORS_CREDENTIALS === 'true',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
      max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
      message: {
        error: 'Too many requests from this IP, please try again later.',
        retryAfter: '15 minutes'
      },
      standardHeaders: true,
      legacyHeaders: false,
    });
    app.use('/graphql', limiter);

    // Compression middleware
    app.use(compression());

    // Body parsing middleware
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Audit logging middleware
    app.use(auditLogger);

    // Health check endpoint
    app.use('/health', healthCheck);

    // REST API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/health', healthCheck);
app.use('/api/nutrition', require('./routes/nutrition'));
app.use('/api/dietplans', dietPlanRoutes);
app.use('/api/fooditems', foodItemRoutes);

    // Connect to databases
    await connectDatabases();
    logger.info('✅ Database connections established');

    // Create Apollo Server
    // const server = new ApolloServer({
    //   typeDefs,
    //   resolvers,
    //   context: ({ req, res }) => ({
    //     req,
    //     res,
    //     user: req.user, // Set by auth middleware
    //   }),
    //   introspection: NODE_ENV === 'development',
    //   debug: NODE_ENV === 'development',
    //   formatError: (error) => {
    //     logger.error('GraphQL Error:', error);
        
    //     // Don't expose internal errors in production
    //     if (NODE_ENV === 'production' && !error.message.startsWith('User:')) {
    //       return new Error('Internal server error');
    //     }
        
    //     return error;
    //   },
    // });

    // Start Apollo Server
    // await server.start();
    
    // Apply GraphQL middleware
    // server.applyMiddleware({ 
    //   app, 
    //   path: '/graphql',
    //   cors: false // We handle CORS above
    // });

    // Authentication middleware for GraphQL
    app.use('/graphql', authMiddleware);

    // Global error handler
    app.use(errorHandler);

    // 404 handler
    app.use('*', (req, res) => {
      res.status(404).json({
        error: 'Route not found',
        message: `The requested endpoint ${req.originalUrl} does not exist.`
      });
    });

    // Initialize WebSocket service
    websocketService.initialize(httpServer);

    // Start HTTP server
    httpServer.listen(PORT, () => {
      logger.info(`🚀 NutriVeda Server ready at http://localhost:${PORT}`);
      // logger.info(`📊 GraphQL endpoint: http://localhost:${PORT}${server.graphqlPath}`);
      logger.info(`🏥 Health check: http://localhost:${PORT}/health`);
      logger.info(`🌍 Environment: ${NODE_ENV}`);
      logger.info('WebSocket service ready for connections');
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      logger.info('SIGTERM received, shutting down gracefully');
      httpServer.close(() => {
        logger.info('Process terminated');
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      logger.info('SIGINT received, shutting down gracefully');
      httpServer.close(() => {
        logger.info('Process terminated');
        process.exit(0);
      });
    });

  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start the server
startServer();

export default startServer;