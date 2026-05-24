import { Router } from 'express';
import * as reportController from '../controllers/reportController.js';
import { authenticate } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';

const router = Router();

router.use(authenticate);

router.get('/daily', rbac('manager'), reportController.daily);
router.get('/weekly', rbac('manager'), reportController.weekly);

export default router;
