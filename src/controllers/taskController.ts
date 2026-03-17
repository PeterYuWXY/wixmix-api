import { Request, Response, NextFunction } from 'express';
import { taskService } from '../services/taskService';
import { success, paginatedSuccess } from '../utils/response';
import {
  createTaskSchema,
  updateTaskSchema,
  acceptTaskSchema,
  submitTaskSchema,
  challengeTaskSchema,
  getTasksQuerySchema,
  CreateTaskInput,
  UpdateTaskInput,
  SubmitTaskInput,
  ChallengeTaskInput,
  GetTasksQuery,
} from '../types/validation';
import { z } from 'zod';

const taskIdSchema = z.object({
  id: z.string().uuid(),
});

export class TaskController {
  // GET /api/v1/tasks
  async getTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = getTasksQuerySchema.parse(req.query);
      const result = await taskService.getTasks(query as GetTasksQuery);
      res.json(paginatedSuccess(
        result.tasks,
        result.pagination.page,
        result.pagination.limit,
        result.pagination.total
      ));
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/tasks
  async createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = createTaskSchema.parse(req.body);
      // In production, get advertiserId from authenticated user
      const advertiserId = req.user?.userId || 'temp-advertiser-id';
      const task = await taskService.createTask(advertiserId, data as CreateTaskInput);
      res.status(201).json(success(task));
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/tasks/:id
  async getTaskById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = taskIdSchema.parse(req.params);
      const task = await taskService.getTaskById(id);
      res.json(success(task));
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/tasks/:id/accept
  async acceptTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = taskIdSchema.parse(req.params);
      const { agentId } = acceptTaskSchema.parse(req.body);
      const result = await taskService.acceptTask(id, agentId);
      res.json(success(result));
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/tasks/:id/submit
  async submitTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = taskIdSchema.parse(req.params);
      const { proofUrl } = submitTaskSchema.parse(req.body);
      // In production, get agentId from authenticated user
      const agentId = req.user?.userId || 'temp-agent-id';
      const result = await taskService.submitTask(id, agentId, { proofUrl } as SubmitTaskInput);
      res.json(success(result));
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/tasks/:id/challenge
  async challengeTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = taskIdSchema.parse(req.params);
      const { reason } = challengeTaskSchema.parse(req.body);
      // In production, get advertiserId from authenticated user
      const advertiserId = req.user?.userId || 'temp-advertiser-id';
      const result = await taskService.challengeTask(id, advertiserId, { reason } as ChallengeTaskInput);
      res.json(success(result));
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/tasks/:id (optional - for updating tasks)
  async updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = taskIdSchema.parse(req.params);
      const data = updateTaskSchema.parse(req.body);
      const advertiserId = req.user?.userId || 'temp-advertiser-id';
      const task = await taskService.updateTask(id, advertiserId, data as UpdateTaskInput);
      res.json(success(task));
    } catch (error) {
      next(error);
    }
  }
}

export const taskController = new TaskController();
