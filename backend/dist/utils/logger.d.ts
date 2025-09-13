import winston from 'winston';
export declare const logger: winston.Logger;
export declare const auditLog: winston.Logger;
export declare const securityLog: winston.Logger;
export declare const performanceLog: winston.Logger;
export declare const loggers: {
    info: (message: string, meta?: any) => winston.Logger;
    warn: (message: string, meta?: any) => winston.Logger;
    error: (message: string, meta?: any) => winston.Logger;
    debug: (message: string, meta?: any) => winston.Logger;
    audit: (action: string, userId?: string, details?: any) => void;
    security: (event: string, severity: "low" | "medium" | "high" | "critical", details?: any) => void;
    performance: (operation: string, duration: number, details?: any) => void;
};
export default logger;
//# sourceMappingURL=logger.d.ts.map