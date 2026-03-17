import { Router } from 'express';
import { authController } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [address, signature]
 *             properties:
 *               address:
 *                 type: string
 *                 pattern: ^0x[a-fA-F0-9]{40}$
 *               username:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 30
 *               signature:
 *                 type: string
 *                 minLength: 10
 *     responses:
 *       201:
 *         description: User registered
 */
router.post('/register', authController.register);

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [address, signature]
 *             properties:
 *               address:
 *                 type: string
 *                 pattern: ^0x[a-fA-F0-9]{40}$
 *               signature:
 *                 type: string
 *                 minLength: 10
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', authController.login);

export default router;
