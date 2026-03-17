import { Router } from 'express';
import { communityController } from '../controllers/communityController';
import { authenticate, requireUserType } from '../middleware/auth';

const router = Router();

/**
 * @swagger
 * /api/v1/communities/register:
 *   post:
 *     summary: Register as community owner
 *     tags: [Communities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [ownerAddress, groupId, botToken, signature]
 *             properties:
 *               ownerAddress:
 *                 type: string
 *                 pattern: ^0x[a-fA-F0-9]{40}$
 *               groupId:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *               botToken:
 *                 type: string
 *                 minLength: 10
 *               signature:
 *                 type: string
 *                 minLength: 10
 *     responses:
 *       201:
 *         description: Community registered
 */
router.post('/register', communityController.register);

/**
 * @swagger
 * /api/v1/communities/me:
 *   get:
 *     summary: Get my community info
 *     tags: [Communities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Community details
 */
router.get('/me', authenticate, requireUserType('community'), communityController.getMyCommunity);

/**
 * @swagger
 * /api/v1/communities/earnings:
 *   get:
 *     summary: Get earnings statistics
 *     tags: [Communities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Earnings statistics
 */
router.get('/earnings', authenticate, requireUserType('community'), communityController.getEarnings);

/**
 * @swagger
 * /api/v1/communities/withdraw:
 *   post:
 *     summary: Withdraw earnings
 *     tags: [Communities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, toAddress]
 *             properties:
 *               amount:
 *                 type: string
 *                 pattern: ^\d+\.?\d*$
 *               toAddress:
 *                 type: string
 *                 pattern: ^0x[a-fA-F0-9]{40}$
 *     responses:
 *       200:
 *         description: Withdrawal initiated
 */
router.post('/withdraw', authenticate, requireUserType('community'), communityController.withdraw);

export default router;
