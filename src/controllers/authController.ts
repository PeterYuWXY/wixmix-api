import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { success } from '../utils/response';
import { registerSchema, loginSchema } from '../types/validation';
import { z } from 'zod';

const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).default('20'),
});

export class AuthController {
  // POST /api/v1/auth/register
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = registerSchema.parse(req.body);
      const result = await authService.register(data);
      res.status(201).json(success(result));
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/auth/login
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = loginSchema.parse(req.body);
      const result = await authService.login(data);
      res.json(success(result));
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/users/me
  async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new Error('User not authenticated');
      }
      const user = await authService.getMe(userId);
      res.json(success(user));
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/users/me/tasks
  async getMyTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new Error('User not authenticated');
      }
      const { page, limit } = paginationSchema.parse(req.query);
      const result = await authService.getUserTasks(userId, page, limit);
      res.json(success(result.tasks, result.pagination));
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
