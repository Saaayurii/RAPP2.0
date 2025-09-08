import { PrismaClient } from '@prisma/client';

var globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

var createPrismaClient = () => {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL
      }
    }
  });
};

export var prisma = globalForPrisma.prisma ?? createPrismaClient();

process.env.NODE_ENV !== 'production' ? (globalForPrisma.prisma = prisma) : null;

var withRetry = async <T>(
  operation: () => Promise<T>,
  retries = 3,
  delay = 1000
): Promise<T> => {
  try {
    return await operation();
  } catch (error: any) {
    return retries > 0 && 
           (error?.code === 'P1001' || 
            error?.message?.includes('connection') ||
            error?.message?.includes('timeout'))
      ? new Promise(resolve => 
          setTimeout(() => resolve(withRetry(operation, retries - 1, delay * 2)), delay)
        )
      : Promise.reject(error);
  }
};

export var safeQuery = <T>(operation: () => Promise<T>): Promise<T> => {
  return withRetry(operation);
};