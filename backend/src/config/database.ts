import { PrismaClient } from '@prisma/client';
import mongoose from 'mongoose';
import { logger } from '../utils/logger';

// PostgreSQL connection via Prisma
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
  errorFormat: 'pretty',
});

// MongoDB connection
let mongoConnection: typeof mongoose | null = null;

export const connectDatabases = async (): Promise<void> => {
  try {
    // Connect to PostgreSQL via Prisma
    await prisma.$connect();
    logger.info('✅ PostgreSQL connected successfully');

    // Test PostgreSQL connection
    await prisma.$queryRaw`SELECT 1`;
    logger.info('✅ PostgreSQL connection tested successfully');

    // Connect to MongoDB
    const mongoUri = process.env.NODE_ENV === 'test' 
      ? process.env.MONGODB_TEST_URI 
      : process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MongoDB URI not provided in environment variables');
    }

    mongoConnection = await mongoose.connect(mongoUri, {
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      bufferCommands: false, // Disable mongoose buffering
    });

    logger.info('✅ MongoDB connected successfully');

    // MongoDB connection event handlers
    mongoose.connection.on('connected', () => {
      logger.info('MongoDB connection established');
    });

    mongoose.connection.on('error', (error) => {
      logger.error('MongoDB connection error:', error);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    // Handle MongoDB reconnection
    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected');
    });

  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    throw error;
  }
};

export const disconnectDatabases = async (): Promise<void> => {
  try {
    // Disconnect PostgreSQL
    await prisma.$disconnect();
    logger.info('PostgreSQL disconnected');

    // Disconnect MongoDB
    if (mongoConnection) {
      await mongoose.disconnect();
      logger.info('MongoDB disconnected');
    }
  } catch (error) {
    logger.error('Error disconnecting databases:', error);
    throw error;
  }
};

// Health check for databases
export const checkDatabaseHealth = async (): Promise<{
  postgresql: boolean;
  mongodb: boolean;
  details: {
    postgresql?: string;
    mongodb?: string;
  };
}> => {
  const health = {
    postgresql: false,
    mongodb: false,
    details: {} as { postgresql?: string; mongodb?: string }
  };

  // Check PostgreSQL
  try {
    await prisma.$queryRaw`SELECT 1`;
    health.postgresql = true;
    health.details.postgresql = 'Connected';
  } catch (error) {
    health.details.postgresql = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }

  // Check MongoDB
  try {
    if (mongoose.connection.readyState === 1) {
      health.mongodb = true;
      health.details.mongodb = 'Connected';
    } else {
      health.details.mongodb = `Connection state: ${mongoose.connection.readyState}`;
    }
  } catch (error) {
    health.details.mongodb = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }

  return health;
};

// Graceful shutdown handler
export const gracefulShutdown = async (): Promise<void> => {
  logger.info('Initiating graceful database shutdown...');
  
  try {
    await disconnectDatabases();
    logger.info('✅ Graceful database shutdown completed');
  } catch (error) {
    logger.error('❌ Error during graceful shutdown:', error);
    throw error;
  }
};

// Export mongoose for direct usage in models
export { mongoose };

// Export Prisma client for direct usage
export default prisma;