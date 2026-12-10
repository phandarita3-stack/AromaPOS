import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

if (!process.env.DATABASE_URL && isProduction) {
  throw new Error('DATABASE_URL environment variable is required in production.');
}

if (!process.env.JWT_SECRET && isProduction) {
  throw new Error('JWT_SECRET environment variable is required in production.');
}

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@localhost:5432/live_delivery_tracking',
  jwtSecret:
    process.env.JWT_SECRET ||
    'dev-only-insecure-secret-change-before-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  osrmApiUrl: (process.env.OSRM_API_URL || 'https://router.project-osrm.org').replace(/\/+$/, ''),
  driverAvgSpeedKmh: Number(process.env.DRIVER_AVG_SPEED_KMH || 28)
};
