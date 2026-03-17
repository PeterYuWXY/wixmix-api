import { prisma } from '../utils/db';
import { ApiError, Errors } from '../utils/errors';
import { verifySignature, hashToken, generateToken } from '../utils/auth';
import { RegisterCommunityInput, WithdrawInput } from '../types/validation';
import { formatDecimal } from '../utils/response';

export class CommunityService {
  // Register a new community owner
  async registerCommunity(data: RegisterCommunityInput) {
    const { ownerAddress, groupId, botToken, signature } = data;

    // Verify signature
    const isValid = verifySignature(ownerAddress, signature);
    if (!isValid) {
      throw Errors.Unauthorized('Invalid signature');
    }

    // Check if owner already registered
    const existingOwner = await prisma.communityOwner.findFirst({
      where: {
        OR: [
          { ownerAddress: ownerAddress.toLowerCase() },
          { groupId },
        ],
      },
    });

    if (existingOwner) {
      if (existingOwner.ownerAddress === ownerAddress.toLowerCase()) {
        throw Errors.Conflict('Owner address already registered');
      }
      if (existingOwner.groupId === groupId) {
        throw Errors.Conflict('Group ID already registered');
      }
    }

    // Hash the bot token for storage
    const botTokenHash = hashToken(botToken);

    // Create community owner
    const owner = await prisma.communityOwner.create({
      data: {
        ownerAddress: ownerAddress.toLowerCase(),
        groupId,
        botTokenHash,
      },
    });

    // Generate token
    const token = generateToken({
      userId: owner.id,
      address: owner.ownerAddress,
      type: 'community',
    });

    return {
      community: this.formatCommunityOwner(owner),
      token,
    };
  }

  // Get community owner info
  async getCommunityOwner(ownerId: string) {
    const owner = await prisma.communityOwner.findUnique({
      where: { id: ownerId },
    });

    if (!owner) {
      throw Errors.NotFound('Community owner');
    }

    return this.formatCommunityOwner(owner);
  }

  // Get earnings statistics
  async getEarnings(ownerId: string) {
    const owner = await prisma.communityOwner.findUnique({
      where: { id: ownerId },
    });

    if (!owner) {
      throw Errors.NotFound('Community owner');
    }

    // Get earnings breakdown by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // For now, return summary data
    // In production, you would have a separate earnings/transaction table
    return {
      summary: {
        totalEarned: formatDecimal(owner.totalEarned),
        available: formatDecimal(owner.available),
        withdrawn: formatDecimal(owner.withdrawn),
        pending: '0.00', // Would come from pending tasks
      },
      recentActivity: [], // Would be populated from transaction history
      monthlyBreakdown: [], // Would be aggregated from transaction history
    };
  }

  // Process withdrawal
  async withdraw(ownerId: string, data: WithdrawInput) {
    const { amount, toAddress } = data;

    const owner = await prisma.communityOwner.findUnique({
      where: { id: ownerId },
    });

    if (!owner) {
      throw Errors.NotFound('Community owner');
    }

    if (!owner.active) {
      throw Errors.Forbidden('Account is not active');
    }

    // Check available balance
    const availableBalance = parseFloat(owner.available.toString());
    if (availableBalance < amount) {
      throw Errors.BadRequest('Insufficient balance', {
        requested: amount,
        available: availableBalance,
      });
    }

    // In production, this would:
    // 1. Create a blockchain transaction
    // 2. Update balances after transaction confirmation
    // 3. Record the transaction in a transactions table

    // For now, simulate the withdrawal
    const newAvailable = availableBalance - amount;
    const newWithdrawn = parseFloat(owner.withdrawn.toString()) + amount;

    const updatedOwner = await prisma.communityOwner.update({
      where: { id: ownerId },
      data: {
        available: newAvailable,
        withdrawn: newWithdrawn,
      },
    });

    return {
      withdrawal: {
        amount: amount.toFixed(8),
        toAddress: toAddress.toLowerCase(),
        status: 'pending', // In production, track blockchain confirmation
        timestamp: new Date().toISOString(),
      },
      updatedBalance: {
        available: formatDecimal(updatedOwner.available),
        withdrawn: formatDecimal(updatedOwner.withdrawn),
        totalEarned: formatDecimal(updatedOwner.totalEarned),
      },
    };
  }

  // Update community owner (for admin or owner)
  async updateCommunity(ownerId: string, data: { active?: boolean }) {
    const owner = await prisma.communityOwner.findUnique({
      where: { id: ownerId },
    });

    if (!owner) {
      throw Errors.NotFound('Community owner');
    }

    const updatedOwner = await prisma.communityOwner.update({
      where: { id: ownerId },
      data: {
        active: data.active !== undefined ? data.active : owner.active,
      },
    });

    return this.formatCommunityOwner(updatedOwner);
  }

  // Helper method
  private formatCommunityOwner(owner: {
    id: string;
    ownerAddress: string;
    groupId: string;
    totalEarned: unknown;
    available: unknown;
    withdrawn: unknown;
    active: boolean;
    createdAt: Date;
  }) {
    return {
      id: owner.id,
      ownerAddress: owner.ownerAddress,
      groupId: owner.groupId,
      earnings: {
        totalEarned: formatDecimal(owner.totalEarned),
        available: formatDecimal(owner.available),
        withdrawn: formatDecimal(owner.withdrawn),
      },
      active: owner.active,
      createdAt: owner.createdAt.toISOString(),
    };
  }
}

export const communityService = new CommunityService();
