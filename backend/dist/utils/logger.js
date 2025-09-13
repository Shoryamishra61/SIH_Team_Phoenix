"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loggers = exports.performanceLog = exports.securityLog = exports.auditLog = exports.logger = void 0;
const winston_1 = __importDefault(require("winston"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const logsDir = path_1.default.join(process.cwd(), 'logs');
if (!fs_1.default.existsSync(logsDir)) {
    fs_1.default.mkdirSync(logsDir, { recursive: true });
}
const logFormat = winston_1.default.format.combine(winston_1.default.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
}), winston_1.default.format.errors({ stack: true }), winston_1.default.format.json(), winston_1.default.format.prettyPrint());
const consoleFormat = winston_1.default.format.combine(winston_1.default.format.colorize(), winston_1.default.format.timestamp({
    format: 'HH:mm:ss'
}), winston_1.default.format.printf(({ timestamp, level, message, ...meta }) => {
    let log = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
        log += ` ${JSON.stringify(meta, null, 2)}`;
    }
    return log;
}));
exports.logger = winston_1.default.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: logFormat,
    defaultMeta: {
        service: 'nutriveda-backend',
        environment: process.env.NODE_ENV || 'development'
    },
    transports: [
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'error.log'),
            level: 'error',
            maxsize: 5242880,
            maxFiles: 5,
            format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json())
        }),
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'combined.log'),
            maxsize: 5242880,
            maxFiles: 5,
            format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json())
        }),
        new winston_1.default.transports.Console({
            format: process.env.NODE_ENV === 'production' ? logFormat : consoleFormat
        })
    ],
    exceptionHandlers: [
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'exceptions.log'),
            maxsize: 5242880,
            maxFiles: 5
        })
    ],
    rejectionHandlers: [
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'rejections.log'),
            maxsize: 5242880,
            maxFiles: 5
        })
    ]
});
exports.auditLog = winston_1.default.createLogger({
    level: 'info',
    format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json()),
    defaultMeta: {
        service: 'nutriveda-audit',
        environment: process.env.NODE_ENV || 'development'
    },
    transports: [
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'audit.log'),
            maxsize: 10485760,
            maxFiles: 10
        })
    ]
});
exports.securityLog = winston_1.default.createLogger({
    level: 'warn',
    format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json()),
    defaultMeta: {
        service: 'nutriveda-security',
        environment: process.env.NODE_ENV || 'development'
    },
    transports: [
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'security.log'),
            maxsize: 10485760,
            maxFiles: 10
        }),
        new winston_1.default.transports.Console({
            format: winston_1.default.format.combine(winston_1.default.format.colorize(), winston_1.default.format.simple())
        })
    ]
});
exports.performanceLog = winston_1.default.createLogger({
    level: 'info',
    format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json()),
    defaultMeta: {
        service: 'nutriveda-performance',
        environment: process.env.NODE_ENV || 'development'
    },
    transports: [
        new winston_1.default.transports.File({
            filename: path_1.default.join(logsDir, 'performance.log'),
            maxsize: 5242880,
            maxFiles: 5
        })
    ]
});
exports.loggers = {
    info: (message, meta) => exports.logger.info(message, meta),
    warn: (message, meta) => exports.logger.warn(message, meta),
    error: (message, meta) => exports.logger.error(message, meta),
    debug: (message, meta) => exports.logger.debug(message, meta),
    audit: (action, userId, details) => {
        exports.auditLog.info('User action', {
            action,
            userId,
            details,
            timestamp: new Date().toISOString()
        });
    },
    security: (event, severity, details) => {
        exports.securityLog.warn('Security event', {
            event,
            severity,
            details,
            timestamp: new Date().toISOString()
        });
    },
    performance: (operation, duration, details) => {
        exports.performanceLog.info('Performance metric', {
            operation,
            duration,
            details,
            timestamp: new Date().toISOString()
        });
    }
};
exports.default = exports.logger;
//# sourceMappingURL=logger.js.map