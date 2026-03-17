import { Router } from 'express';
import { taskController } from '../controllers/taskController';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     summary: Get tasks with filters
 *     tags: [Tasks]
 *     parameters:
 *       - in: query
 *         name: platform
 *         schema:
 *           type: string
 *           enum: [twitter, telegram, reddit, community_agent]
 *       - in: query
 *         name: min_reward
 *         schema:
 *           type: number
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, active, completed, cancelled]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List of tasks
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [platform, action, contentTemplate, rewardUSDT, maxAgents, deadline]
 *             properties:
 *               platform:
 *                 type: string
 *                 enum: [twitter, telegram, reddit, community_agent]
 *               action:
 *                 type: string
 *               contentTemplate:
 *                 type: string
 *               rewardUSDT:
 *                 type: string
 *               tokenAddress:
 *                 type: string
 *               tokenAmount:
 *                 type: string
 *               maxAgents:
 *                 type: integer
 *               deadline:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Task created
 */
router.get('/', taskController.getTasks);
router.post('/', authenticate, taskController.createTask);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   get:
 *     summary: Get task by ID
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Task details
 */
router.get('/:id', taskController.getTaskById);

/**
 * @swagger
 * /api/v1/tasks/{id}/accept:
 *   post:
 *     summary: Accept a task
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [agentId]
 *             properties:
 *               agentId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200:
 *         description: Task accepted
 */
router.post('/:id/accept', taskController.acceptTask);

/**
 * @swagger
 * /api/v1/tasks/{id}/submit:
 *   post:
 *     summary: Submit task completion
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [proofUrl]
 *             properties:
 *               proofUrl:
 *                 type: string
 *                 format: uri
 *     responses:
 *       200:
 *         description: Task submitted
 */
router.post('/:id/submit', authenticate, taskController.submitTask);

/**
 * @swagger
 * /api/v1/tasks/{id}/challenge:
 *   post:
 *     summary: Challenge a task submission
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reason]
 *             properties:
 *               reason:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 1000
 *     responses:
 *       200:
 *         description: Challenge submitted
 */
router.post('/:id/challenge', authenticate, taskController.challengeTask);

export default router;
