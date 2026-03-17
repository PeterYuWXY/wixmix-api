import { prisma } from '../utils/db';
import { ApiError, Errors } from '../utils/errors';
import { CreateTaskInput, UpdateTaskInput, GetTasksQuery, SubmitTaskInput, ChallengeTaskInput } from '../types/validation';
import { formatDecimal } from '../utils/response';

export class TaskService {
  // Create a new task
  async createTask(advertiserId: string, data: CreateTaskInput) {
    const task = await prisma.task.create({
      data: {
        advertiserId,
        platform: data.platform,
        action: data.action,
        contentTemplate: data.contentTemplate,
        rewardUSDT: data.rewardUSDT,
        tokenAddress: data.tokenAddress,
        tokenAmount: data.tokenAmount || null,
        maxAgents: data.maxAgents,
        deadline: new Date(data.deadline),
        status: 'active',
      },
    });

    return this.formatTask(task);
  }

  // Get tasks with filters and pagination
  async getTasks(query: GetTasksQuery) {
    const { platform, min_reward, status, page = 1, limit = 20 } = query;

    const where: {
      platform?: string;
      status?: string;
      rewardUSDT?: { gte: number };
    } = {};

    if (platform) {
      where.platform = platform;
    }

    if (status) {
      where.status = status;
    } else {
      // Default to active tasks
      where.status = 'active';
    }

    if (min_reward !== undefined) {
      where.rewardUSDT = { gte: min_reward };
    }

    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { agentTasks: true },
          },
        },
      }),
      prisma.task.count({ where }),
    ]);

    return {
      tasks: tasks.map(task => this.formatTask(task)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get task by ID
  async getTaskById(id: string) {
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        agentTasks: {
          select: {
            id: true,
            agentId: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    if (!task) {
      throw Errors.NotFound('Task');
    }

    return this.formatTask(task);
  }

  // Accept a task
  async acceptTask(taskId: string, agentId: string) {
    // Check if task exists and is active
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        _count: {
          select: { agentTasks: true },
        },
      },
    });

    if (!task) {
      throw Errors.NotFound('Task');
    }

    if (task.status !== 'active') {
      throw Errors.BadRequest('Task is not active');
    }

    if (task.deadline < new Date()) {
      throw Errors.BadRequest('Task deadline has passed');
    }

    if (task._count.agentTasks >= task.maxAgents) {
      throw Errors.BadRequest('Task has reached maximum number of agents');
    }

    // Check if agent already accepted this task
    const existingAgentTask = await prisma.agentTask.findUnique({
      where: {
        taskId_agentId: {
          taskId,
          agentId,
        },
      },
    });

    if (existingAgentTask) {
      throw Errors.Conflict('You have already accepted this task');
    }

    // Create agent task
    const agentTask = await prisma.agentTask.create({
      data: {
        taskId,
        agentId,
        status: 'accepted',
      },
      include: {
        task: true,
      },
    });

    return {
      agentTask: this.formatAgentTask(agentTask),
      task: this.formatTask(agentTask.task),
    };
  }

  // Submit task completion
  async submitTask(taskId: string, agentId: string, data: SubmitTaskInput) {
    // Find the agent task
    const agentTask = await prisma.agentTask.findUnique({
      where: {
        taskId_agentId: {
          taskId,
          agentId,
        },
      },
      include: {
        task: true,
      },
    });

    if (!agentTask) {
      throw Errors.NotFound('Agent task');
    }

    if (agentTask.status !== 'accepted') {
      throw Errors.BadRequest(`Task is in ${agentTask.status} status and cannot be submitted`);
    }

    if (agentTask.task.deadline < new Date()) {
      throw Errors.BadRequest('Task deadline has passed');
    }

    // Update agent task
    const updatedAgentTask = await prisma.agentTask.update({
      where: { id: agentTask.id },
      data: {
        status: 'submitted',
        proofUrl: data.proofUrl,
        submitTime: new Date(),
      },
      include: {
        task: true,
      },
    });

    return {
      agentTask: this.formatAgentTask(updatedAgentTask),
      task: this.formatTask(updatedAgentTask.task),
    };
  }

  // Challenge a task submission
  async challengeTask(taskId: string, advertiserId: string, data: ChallengeTaskInput) {
    // Find the task
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        agentTasks: {
          where: {
            status: 'submitted',
          },
        },
      },
    });

    if (!task) {
      throw Errors.NotFound('Task');
    }

    if (task.advertiserId !== advertiserId) {
      throw Errors.Forbidden('Only the task creator can challenge submissions');
    }

    // Find submitted agent tasks
    const submittedTasks = task.agentTasks;

    if (submittedTasks.length === 0) {
      throw Errors.BadRequest('No submissions to challenge');
    }

    // Update all submitted tasks to disputed
    const updatedTasks = await Promise.all(
      submittedTasks.map(async (at) => {
        return prisma.agentTask.update({
          where: { id: at.id },
          data: {
            status: 'disputed',
            challenged: true,
          },
        });
      })
    );

    return {
      message: 'Challenge submitted successfully',
      challengedTasks: updatedTasks.map(at => this.formatAgentTask(at)),
      reason: data.reason,
    };
  }

  // Update task
  async updateTask(id: string, advertiserId: string, data: UpdateTaskInput) {
    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw Errors.NotFound('Task');
    }

    if (task.advertiserId !== advertiserId) {
      throw Errors.Forbidden('Only the task creator can update this task');
    }

    const updateData: {
      status?: string;
      contentTemplate?: string;
      rewardUSDT?: number;
      deadline?: Date;
    } = {};

    if (data.status) updateData.status = data.status;
    if (data.contentTemplate) updateData.contentTemplate = data.contentTemplate;
    if (data.rewardUSDT) updateData.rewardUSDT = data.rewardUSDT;
    if (data.deadline) updateData.deadline = new Date(data.deadline);

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData,
    });

    return this.formatTask(updatedTask);
  }

  // Helper methods
  private formatTask(task: {
    id: string;
    advertiserId: string;
    platform: string;
    action: string;
    contentTemplate: string;
    rewardUSDT: unknown;
    tokenAddress: string | null;
    tokenAmount: unknown | null;
    maxAgents: number;
    deadline: Date;
    status: string;
    createdAt: Date;
    _count?: { agentTasks: number };
  }) {
    return {
      id: task.id,
      advertiserId: task.advertiserId,
      platform: task.platform,
      action: task.action,
      contentTemplate: task.contentTemplate,
      rewardUSDT: formatDecimal(task.rewardUSDT),
      tokenAddress: task.tokenAddress,
      tokenAmount: formatDecimal(task.tokenAmount),
      maxAgents: task.maxAgents,
      currentAgents: task._count?.agentTasks || 0,
      deadline: task.deadline.toISOString(),
      status: task.status,
      createdAt: task.createdAt.toISOString(),
    };
  }

  private formatAgentTask(agentTask: {
    id: string;
    taskId: string;
    agentId: string;
    status: string;
    proofUrl: string | null;
    submitTime: Date | null;
    challenged: boolean;
    settled: boolean;
    createdAt: Date;
  }) {
    return {
      id: agentTask.id,
      taskId: agentTask.taskId,
      agentId: agentTask.agentId,
      status: agentTask.status,
      proofUrl: agentTask.proofUrl,
      submitTime: agentTask.submitTime?.toISOString() || null,
      challenged: agentTask.challenged,
      settled: agentTask.settled,
      createdAt: agentTask.createdAt.toISOString(),
    };
  }
}

export const taskService = new TaskService();
