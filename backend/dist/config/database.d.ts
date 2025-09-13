import { PrismaClient } from '@prisma/client';
import mongoose from 'mongoose';
export declare const prisma: PrismaClient<{
    log: ("info" | "error" | "warn" | "query")[];
    errorFormat: "pretty";
}, never, import("@prisma/client/runtime/library").DefaultArgs>;
export declare const connectDatabases: () => Promise<void>;
export declare const disconnectDatabases: () => Promise<void>;
export declare const checkDatabaseHealth: () => Promise<{
    postgresql: boolean;
    mongodb: boolean;
    details: {
        postgresql?: string;
        mongodb?: string;
    };
}>;
export declare const gracefulShutdown: () => Promise<void>;
export { mongoose };
export default prisma;
//# sourceMappingURL=database.d.ts.map