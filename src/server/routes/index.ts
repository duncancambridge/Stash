import { Router } from 'express';
import linksRouter from './links';
import authRouter from './auth';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public Routes
router.use('/auth', authRouter);

// Protected Routes
router.use('/links', authenticate, linksRouter);

export default router;
