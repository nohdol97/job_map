import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import path from 'path';
import { TextEncoder, TextDecoder } from 'util';

// Polyfill for Node.js < 11
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as any;

// Load test environment variables
dotenv.config({ path: path.join(__dirname, '../.env.test') });

// Mock Prisma Client for tests
jest.mock('@prisma/client', () => {
  return {
    PrismaClient: jest.fn().mockImplementation(() => {
      return {
        $connect: jest.fn(),
        $disconnect: jest.fn(),
        $transaction: jest.fn(),
        user: {
          create: jest.fn(),
          findUnique: jest.fn(),
          findMany: jest.fn(),
          update: jest.fn(),
          delete: jest.fn(),
        },
        job: {
          create: jest.fn(),
          findUnique: jest.fn(),
          findMany: jest.fn(),
          update: jest.fn(),
          delete: jest.fn(),
          count: jest.fn(),
        },
        company: {
          create: jest.fn(),
          findUnique: jest.fn(),
          findMany: jest.fn(),
          update: jest.fn(),
          delete: jest.fn(),
        },
        application: {
          create: jest.fn(),
          findUnique: jest.fn(),
          findMany: jest.fn(),
          update: jest.fn(),
          delete: jest.fn(),
        },
        bookmark: {
          create: jest.fn(),
          findUnique: jest.fn(),
          findMany: jest.fn(),
          delete: jest.fn(),
        },
        notification: {
          create: jest.fn(),
          findMany: jest.fn(),
          update: jest.fn(),
          delete: jest.fn(),
        }
      };
    })
  };
});

// Global test utilities
global.testPrisma = new PrismaClient();

// Clean up after all tests
afterAll(async () => {
  await global.testPrisma.$disconnect();
});

// Suppress console logs during tests
if (process.env.NODE_ENV === 'test') {
  global.console = {
    ...console,
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
    debug: jest.fn(),
  };
}