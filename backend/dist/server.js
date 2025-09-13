"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const dotenv_1 = __importDefault(require("dotenv"));
const http_1 = require("http");
const database_1 = require("./config/database");
const authMiddleware = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const auditLogger = require('./middleware/auditLogger');
const logger_1 = require("./utils/logger");
const healthCheck = require('./routes/health');
const websocketService = require('./services/websocket');
const dietPlanRoutes_1 = __importDefault(require("./routes/dietPlanRoutes"));
const foodItemRoutes_1 = __importDefault(require("./routes/foodItemRoutes"));
dotenv_1.default.config();
const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || 'development';
async function startServer() {
    try {
        const app = (0, express_1.default)();
        const httpServer = (0, http_1.createServer)(app);
        app.use((0, helmet_1.default)({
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
        app.use((0, cors_1.default)({
            origin: process.env.CORS_ORIGIN?.split(',') || 'http://localhost:5173',
            credentials: process.env.CORS_CREDENTIALS === 'true',
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
        }));
        const limiter = (0, express_rate_limit_1.default)({
            windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
            max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
            message: {
                error: 'Too many requests from this IP, please try again later.',
                retryAfter: '15 minutes'
            },
            standardHeaders: true,
            legacyHeaders: false,
        });
        app.use('/graphql', limiter);
        app.use((0, compression_1.default)());
        app.use(express_1.default.json({ limit: '10mb' }));
        app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
        app.use(auditLogger);
        app.use('/health', healthCheck);
        app.use('/api/auth', require('./routes/auth'));
        app.use('/api/health', healthCheck);
        app.use('/api/nutrition', require('./routes/nutrition'));
        app.use('/api/dietplans', dietPlanRoutes_1.default);
        app.use('/api/fooditems', foodItemRoutes_1.default);
        await (0, database_1.connectDatabases)();
        logger_1.logger.info('✅ Database connections established');
        app.use('/graphql', authMiddleware);
        app.use(errorHandler);
        app.use('*', (req, res) => {
            res.status(404).json({
                error: 'Route not found',
                message: `The requested endpoint ${req.originalUrl} does not exist.`
            });
        });
        websocketService.initialize(httpServer);
        httpServer.listen(PORT, () => {
            logger_1.logger.info(`🚀 NutriVeda Server ready at http://localhost:${PORT}`);
            logger_1.logger.info(`🏥 Health check: http://localhost:${PORT}/health`);
            logger_1.logger.info(`🌍 Environment: ${NODE_ENV}`);
            logger_1.logger.info('WebSocket service ready for connections');
        });
        process.on('SIGTERM', async () => {
            logger_1.logger.info('SIGTERM received, shutting down gracefully');
            httpServer.close(() => {
                logger_1.logger.info('Process terminated');
                process.exit(0);
            });
        });
        process.on('SIGINT', async () => {
            logger_1.logger.info('SIGINT received, shutting down gracefully');
            httpServer.close(() => {
                logger_1.logger.info('Process terminated');
                process.exit(0);
            });
        });
    }
    catch (error) {
        logger_1.logger.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}
process.on('unhandledRejection', (reason, promise) => {
    logger_1.logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});
process.on('uncaughtException', (error) => {
    logger_1.logger.error('Uncaught Exception:', error);
    process.exit(1);
});
startServer();
exports.default = startServer;
//# sourceMappingURL=server.js.map