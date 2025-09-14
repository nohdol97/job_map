import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

// General API rate limit
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limit for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true,
});

// Rate limit for geocoding endpoints (to respect external API limits)
export const rateLimitGeocode = rateLimit({
  windowMs: 1000, // 1 second
  max: 10, // 10 requests per second
  message: 'Geocoding rate limit exceeded, please slow down.',
});

// Rate limit for crawler endpoints
export const crawlerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 crawler triggers per hour
  message: 'Crawler rate limit exceeded.',
});

// Dynamic rate limiting based on user tier
export const dynamicRateLimit = (
  req: Request,
  res: Response
): number => {
  // Check if user is authenticated and their tier
  const user = (req as any).user;

  if (!user) return 50; // Non-authenticated users

  switch (user.tier) {
    case 'premium':
      return 1000;
    case 'pro':
      return 500;
    case 'basic':
      return 200;
    default:
      return 100;
  }
};

// Create dynamic rate limiter
export const createDynamicLimiter = () => {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: dynamicRateLimit,
    message: 'Rate limit exceeded for your tier.',
    standardHeaders: true,
    legacyHeaders: false,
  });
};