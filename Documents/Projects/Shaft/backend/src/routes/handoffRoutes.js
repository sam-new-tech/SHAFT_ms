import { Router } from 'express';
import * as handoffController from '../controllers/handoffController.js';
import { authenticate } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { createHandoffRules } from '../validators/handoffValidators.js';

const router = Router();

router.use(authenticate);

router.post('/', rbac('driver'), createHandoffRules, validate, handoffController.create);
router.get(
  '/package/:package_id',
  rbac('manager', 'supervisor'),
  handoffController.listByPackage
);

export default router;
