import { z } from 'zod';

// Task validation schemas
export const createTaskSchema = z.object({
  platform: z.enum(['twitter', 'telegram', 'reddit', 'community_agent']),
  action: z.string().min(1).max(100),
  contentTemplate: z.string().min(1).max(5000),
  rewardUSDT: z.string().regex(/^\d+\.?\d*$/).transform(val => parseFloat(val)),
  tokenAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional().nullable(),
  tokenAmount: z.string().regex(/^\d+\.?\d*$/).transform(val => parseFloat(val)).optional().nullable(),
  maxAgents: z.number().int().min(1).max(10000),
  deadline: z.string().datetime(),
});

export const updateTaskSchema = z.object({
  status: z.enum(['pending', 'active', 'completed', 'cancelled']).optional(),
  contentTemplate: z.string().min(1).max(5000).optional(),
  rewardUSDT: z.string().regex(/^\d+\.?\d*$/).transform(val => parseFloat(val)).optional(),
  deadline: z.string().datetime().optional(),
});

export const acceptTaskSchema = z.object({
  agentId: z.string().uuid(),
});

export const submitTaskSchema = z.object({
  proofUrl: z.string().url(),
});

export const challengeTaskSchema = z.object({
  reason: z.string().min(10).max(1000),
});

export const getTasksQuerySchema = z.object({
  platform: z.enum(['twitter', 'telegram', 'reddit', 'community_agent']).optional(),
  min_reward: z.string().regex(/^\d+\.?\d*$/).transform(val => parseFloat(val)).optional(),
  status: z.enum(['pending', 'active', 'completed', 'cancelled']).optional(),
  page: z.string().regex(/^\d+$/).transform(val => parseInt(val)).default('1'),
  limit: z.string().regex(/^\d+$/).transform(val => parseInt(val)).default('20'),
});

// Auth validation schemas
export const registerSchema = z.object({
  address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  username: z.string().min(3).max(30).optional(),
  signature: z.string().min(10),
});

export const loginSchema = z.object({
  address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  signature: z.string().min(10),
});

// Community validation schemas
export const registerCommunitySchema = z.object({
  ownerAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  groupId: z.string().min(1).max(100),
  botToken: z.string().min(10),
  signature: z.string().min(10),
});

export const withdrawSchema = z.object({
  amount: z.string().regex(/^\d+\.?\d*$/).transform(val => parseFloat(val)),
  toAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
});

// Types derived from schemas
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type AcceptTaskInput = z.infer<typeof acceptTaskSchema>;
export type SubmitTaskInput = z.infer<typeof submitTaskSchema>;
export type ChallengeTaskInput = z.infer<typeof challengeTaskSchema>;
export type GetTasksQuery = z.infer<typeof getTasksQuerySchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterCommunityInput = z.infer<typeof registerCommunitySchema>;
export type WithdrawInput = z.infer<typeof withdrawSchema>;
