import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { loginSchema, refreshSchema, logoutSchema } from '../validators/auth.validator.js';
import * as authController from '../controllers/authController.js';

const router = Router();

// POST /api/v1/auth/login — strict rate limit
router.post('/login', authLimiter, validate({ body: loginSchema }), authController.login);

// POST /api/v1/auth/refresh — rotates the refresh token
router.post('/refresh', validate({ body: refreshSchema }), authController.refresh);

// POST /api/v1/auth/logout — revokes the refresh token (idempotent)
router.post('/logout', validate({ body: logoutSchema }), authController.logout);

// GET /api/v1/auth/me — requires valid access token
router.get('/me', authenticate, authController.me);

export default router;