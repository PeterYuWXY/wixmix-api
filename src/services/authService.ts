import { prisma } from '../utils/db';
import { ApiError, Errors } from '../utils/errors';
import { generateToken, verifySignature, hashToken } from '../utils/auth';
import { RegisterInput, LoginInput } from '../types/validation';
import { formatDecimal } from '../utils/response';

export class AuthService {
  // Register a new user
  async register(data: RegisterInput) {
    const { address, username, signature } = data;

    // Verify signature
    const isValid = verifySignature(address, signature);
    if (!isValid) {
      throw Errors.Unauthorized('Invalid signature');
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { address: address.toLowerCase() },
    });

    if (existingUser) {
      throw Errors.Conflict('User with this address already exists');
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        address: address.toLowerCase(),
        username: username || null,
      },
    });

    // Generate token
    const token = generateToken({
      userId: user.id,
      address: user.address,
      type: 'user',
    });

    return {
      user: this.formatUser(user),
      token,
    };
  }

  // Login user
  async login(data: LoginInput) {
    const { address, signature } = data;

    // Verify signature
    const isValid = verifySignature(address, signature);
    if (!isValid) {
      throw Errors.Unauthorized('Invalid signature');
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { address: address.toLowerCase() },
    });

    if (!user) {
      throw Errors.NotFound('User');
    }

    // Generate token
    const token = generateToken({
      userId: user.id,
      address: user.address,
      type: 'user',
    });

    return {
      user: this.formatUser(user),
      token,
    };
  }

  // Get current user
  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw Errors.NotFound('User');
    }

    return this.formatUser(user);
  }

  // Get user tasks
  async getUserTasks(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [agentTasks, total] = await Promise.all([
      prisma.agentTask.findMany({
        where: { agentId: userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          task: true,
        },
      }),
      prisma.agentTask.count({
        where: { agentId: userId },
      }),
    ]);

    return {
      tasks: agentTasks.map(at => ({
        agentTaskId: at.id,
        status: at.status,
        proofUrl: at.proofUrl,
        submitTime: at.submitTime?.toISOString() || null,
        challenged: at.challenged,
        settled: at.settled,
        createdAt: at.createdAt.toISOString(),
        task: {
          id: at.task.id,
          platform: at.task.platform,
          action: at.task.action,
          contentTemplate: at.task.contentTemplate,
          rewardUSDT: formatDecimal(at.task.rewardUSDT),
          deadline: at.task.deadline.toISOString(),
        },
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Helper method
  private formatUser(user: {
    id: string;
    address: string;
    username: string | null;
    avatar: string | null;
    totalEarned: unknown;
    taskCompleted: number;
    createdAt: Date;
  }) {
    return {
      id: user.id,
      address: user.address,
      username: user.username,
      avatar: user.avatar,
      totalEarned: formatDecimal(user.totalEarned),
      taskCompleted: user.taskCompleted,
      createdAt: user.createdAt.toISOString(),
    };
  }
}

export const authService = new AuthService();
