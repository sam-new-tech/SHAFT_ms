import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import branchRoutes from './branchRoutes.js';
import packageRoutes from './packageRoutes.js';
import handoffRoutes from './handoffRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import flagRoutes from './flagRoutes.js';
import reportRoutes from './reportRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/branches', branchRoutes);
router.use('/packages', packageRoutes);
router.use('/handoffs', handoffRoutes);
router.use('/notifications', notificationRoutes);
router.use('/flags', flagRoutes);
router.use('/reports', reportRoutes);

router.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

export default router;
