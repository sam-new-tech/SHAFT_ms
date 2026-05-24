import { Router } from 'express';
import * as notificationController from '../controllers/notificationController.js';
import { authenticate } from '../middleware/auth.js';
import { parseId } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get('/', notificationController.list);
router.put('/:id/read', parseId(), notificationController.markRead);
router.put('/read-all', notificationController.markAllRead);

export default router;
