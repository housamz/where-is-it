import { PrismaClient } from '@prisma/client';

const prisma = globalThis.inventoryPrisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalThis.inventoryPrisma = prisma;
}

export { prisma };
