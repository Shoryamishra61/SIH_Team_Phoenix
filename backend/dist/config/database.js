"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mongoose = exports.gracefulShutdown = exports.checkDatabaseHealth = exports.disconnectDatabases = exports.connectDatabases = exports.prisma = void 0;
const client_1 = require("@prisma/client");
const mongoose_1 = __importDefault(require("mongoose"));
exports.mongoose = mongoose_1.default;
const logger_1 = require("../utils/logger");
exports.prisma = new client_1.PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
    errorFormat: 'pretty',
});
let mongoConnection = null;
const connectDatabases = async () => {
    try {
        await exports.prisma.$connect();
        logger_1.logger.info('✅ PostgreSQL connected successfully');
        await exports.prisma.$queryRaw `SELECT 1`;
        logger_1.logger.info('✅ PostgreSQL connection tested successfully');
        const mongoUri = process.env.NODE_ENV === 'test'
            ? process.env.MONGODB_TEST_URI
            : process.env.MONGODB_URI;
        if (!mongoUri) {
            throw new Error('MongoDB URI not provided in environment variables');
        }
        mongoConnection = await mongoose_1.default.connect(mongoUri, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
            bufferCommands: false,
        });
        logger_1.logger.info('✅ MongoDB connected successfully');
        mongoose_1.default.connection.on('connected', () => {
            logger_1.logger.info('MongoDB connection established');
        });
        mongoose_1.default.connection.on('error', (error) => {
            logger_1.logger.error('MongoDB connection error:', error);
        });
        mongoose_1.default.connection.on('disconnected', () => {
            logger_1.logger.warn('MongoDB disconnected');
        });
        mongoose_1.default.connection.on('reconnected', () => {
            logger_1.logger.info('MongoDB reconnected');
        });
    }
    catch (error) {
        logger_1.logger.error('❌ Database connection failed:', error);
        throw error;
    }
};
exports.connectDatabases = connectDatabases;
const disconnectDatabases = async () => {
    try {
        await exports.prisma.$disconnect();
        logger_1.logger.info('PostgreSQL disconnected');
        if (mongoConnection) {
            await mongoose_1.default.disconnect();
            logger_1.logger.info('MongoDB disconnected');
        }
    }
    catch (error) {
        logger_1.logger.error('Error disconnecting databases:', error);
        throw error;
    }
};
exports.disconnectDatabases = disconnectDatabases;
const checkDatabaseHealth = async () => {
    const health = {
        postgresql: false,
        mongodb: false,
        details: {}
    };
    try {
        await exports.prisma.$queryRaw `SELECT 1`;
        health.postgresql = true;
        health.details.postgresql = 'Connected';
    }
    catch (error) {
        health.details.postgresql = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
    try {
        if (mongoose_1.default.connection.readyState === 1) {
            health.mongodb = true;
            health.details.mongodb = 'Connected';
        }
        else {
            health.details.mongodb = `Connection state: ${mongoose_1.default.connection.readyState}`;
        }
    }
    catch (error) {
        health.details.mongodb = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
    return health;
};
exports.checkDatabaseHealth = checkDatabaseHealth;
const gracefulShutdown = async () => {
    logger_1.logger.info('Initiating graceful database shutdown...');
    try {
        await (0, exports.disconnectDatabases)();
        logger_1.logger.info('✅ Graceful database shutdown completed');
    }
    catch (error) {
        logger_1.logger.error('❌ Error during graceful shutdown:', error);
        throw error;
    }
};
exports.gracefulShutdown = gracefulShutdown;
exports.default = exports.prisma;
//# sourceMappingURL=database.js.map