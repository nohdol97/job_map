import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

interface Environment {
  NODE_ENV: string;
  PORT: number;
  API_VERSION: string;
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_EXPIRE: string;
  BCRYPT_SALT_ROUNDS: number;
  CORS_ORIGIN: string;
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;
  KAKAO_MAP_API_KEY: string;
  GEOCODING_API_URL: string;
  CRAWLER_INTERVAL_MINUTES: number;
  CRAWLER_MAX_PAGES: number;
  CRAWLER_TIMEOUT_MS: number;
  LOG_LEVEL: string;
  LOG_FILE_PATH: string;
}

const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Environment variable ${key} is not defined`);
  }
  return value;
};

export const env: Environment = {
  NODE_ENV: getEnvVar('NODE_ENV', 'development'),
  PORT: parseInt(getEnvVar('PORT', '5000'), 10),
  API_VERSION: getEnvVar('API_VERSION', 'v1'),
  DATABASE_URL: getEnvVar('DATABASE_URL'),
  JWT_SECRET: getEnvVar('JWT_SECRET'),
  JWT_EXPIRE: getEnvVar('JWT_EXPIRE', '30d'),
  BCRYPT_SALT_ROUNDS: parseInt(getEnvVar('BCRYPT_SALT_ROUNDS', '10'), 10),
  CORS_ORIGIN: getEnvVar('CORS_ORIGIN', 'http://localhost:3000'),
  RATE_LIMIT_WINDOW_MS: parseInt(getEnvVar('RATE_LIMIT_WINDOW_MS', '900000'), 10),
  RATE_LIMIT_MAX_REQUESTS: parseInt(getEnvVar('RATE_LIMIT_MAX_REQUESTS', '100'), 10),
  KAKAO_MAP_API_KEY: getEnvVar('KAKAO_MAP_API_KEY', ''),
  GEOCODING_API_URL: getEnvVar('GEOCODING_API_URL', 'https://dapi.kakao.com/v2/local/search/address'),
  CRAWLER_INTERVAL_MINUTES: parseInt(getEnvVar('CRAWLER_INTERVAL_MINUTES', '60'), 10),
  CRAWLER_MAX_PAGES: parseInt(getEnvVar('CRAWLER_MAX_PAGES', '10'), 10),
  CRAWLER_TIMEOUT_MS: parseInt(getEnvVar('CRAWLER_TIMEOUT_MS', '30000'), 10),
  LOG_LEVEL: getEnvVar('LOG_LEVEL', 'info'),
  LOG_FILE_PATH: getEnvVar('LOG_FILE_PATH', './logs'),
};

export const isDevelopment = env.NODE_ENV === 'development';
export const isProduction = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';