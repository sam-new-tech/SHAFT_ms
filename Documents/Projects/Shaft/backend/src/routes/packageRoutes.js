import { Router } from 'express';
import * as packageController from '../controllers/packageController.js';
import { authenticate } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { validate, parseId } from '../middleware/validate.js';
import { createPackageRules, updateStatusRules } from '../validators/packageValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', rbac('manager', 'supervisor', 'driver'), packageController.list);
router.post('/', rbac('driver', 'manager'), createPackageRules, validate, packageController.create);
router.get('/:id', parseId(), rbac('manager', 'supervisor', 'driver'), packageController.get);
router.put('/:id/status', parseId(), rbac('driver'), updateStatusRules, validate, packageController.updateStatus);
router.get('/:id/logs', parseId(), rbac('manager', 'supervisor', 'driver'), packageController.logs);

export default router;
