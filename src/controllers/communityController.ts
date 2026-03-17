import { Request, Response, NextFunction } from 'express';
import { communityService } from '../services/communityService';
import { success } from '../utils/response';
import { registerCommunitySchema, withdrawSchema } from '../types/validation';

export class CommunityController {
  // POST /api/v1/communities/register
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = registerCommunitySchema.parse(req.body);
      const result = await communityService.registerCommunity(data);
      res.status(201).json(success(result));
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/communities/me
  async getMyCommunity(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ownerId = req.user?.userId;
      if (!ownerId) {
        throw new Error('User not authenticated');
      }
      const community = await communityService.getCommunityOwner(ownerId);
      res.json(success(community));
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/communities/earnings
  async getEarnings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ownerId = req.user?.userId;
      if (!ownerId) {
        throw new Error('User not authenticated');
      }
      const earnings = await communityService.getEarnings(ownerId);
      res.json(success(earnings));
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/communities/withdraw
  async withdraw(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const ownerId = req.user?.userId;
      if (!ownerId) {
        throw new Error('User not authenticated');
      }
      const data = withdrawSchema.parse(req.body);
      const result = await communityService.withdraw(ownerId, data);
      res.json(success(result));
    } catch (error) {
      next(error);
    }
  }
}

export const communityController = new CommunityController();
