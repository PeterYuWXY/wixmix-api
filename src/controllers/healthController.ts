import { Request, Response, NextFunction } from 'express';
import { success } from '../utils/response';

export class HealthController {
  // GET /api/v1/health
  async check(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const healthcheck = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
      };
      res.json(success(healthcheck));
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/health/detailed
  async detailedCheck(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const healthcheck = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        memory: process.memoryUsage(),
        cpu: process.cpuUsage(),
        pid: process.pid,
        platform: process.platform,
        nodeVersion: process.version,
      };
      res.json(success(healthcheck));
    } catch (error) {
      next(error);
    }
  }
}

export const healthController = new HealthController();
