import { PrismaClient } from "../generated/prisma/client.js";
// PrismaClient is expensive to create; keep a singleton for dev.
const globalForPrisma = global;
export const prisma = globalForPrisma.prisma ?? new PrismaClient({});
if (process.env.NODE_ENV !== "production")
    globalForPrisma.prisma = prisma;
