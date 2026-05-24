import { Router } from 'express';
import * as flagController from '../controllers/flagController.js';
import { authenticate } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { parseId } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get('/', rbac('supervisor', 'manager'), flagController.list);
router.put('/:id/resolve', parseId(), rbac('supervisor', 'manager'), flagController.resolve);

export default router;
