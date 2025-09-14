import { Request, Response, NextFunction } from 'express';

interface LogEntry {
  timestamp: string;
  method: string;
  url: string;
  status?: number;
  responseTime?: number;
  ip?: string;
  userAgent?: string;
  userId?: string;
}

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();

  // Log request
  const logEntry: LogEntry = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl || req.url,
    ip: req.ip || req.socket.remoteAddress,
    userAgent: req.get('user-agent'),
    userId: (req as any).user?.id
  };

  // Capture response details
  const originalSend = res.send;
  res.send = function(data) {
    res.send = originalSend;
    res.send(data);

    // Log response
    logEntry.status = res.statusCode;
    logEntry.responseTime = Date.now() - startTime;

    // Color code based on status
    const statusColor = 
      res.statusCode >= 500 ? '\x1b[31m' : // Red for 5xx
      res.statusCode >= 400 ? '\x1b[33m' : // Yellow for 4xx
      res.statusCode >= 300 ? '\x1b[36m' : // Cyan for 3xx
      res.statusCode >= 200 ? '\x1b[32m' : // Green for 2xx
      '\x1b[0m'; // Default

    console.log(
      `${statusColor}[${logEntry.timestamp}] ${logEntry.method} ${logEntry.url} ${logEntry.status} - ${logEntry.responseTime}ms\x1b[0m`
    );

    return res;
  };

  next();
};