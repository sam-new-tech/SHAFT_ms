import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { validate, parseId } from '../middleware/validate.js';
import { createUserRules, updateUserRules } from '../validators/userValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', rbac('manager', 'supervisor', 'driver'), userController.list);
router.post('/', rbac('manager'), createUserRules, validate, userController.create);
router.get('/:id', parseId(), rbac('manager', 'supervisor'), userController.get);
router.put('/:id', rbac('manager'), parseId(), updateUserRules, validate, userController.update);
router.delete('/:id', rbac('manager'), parseId(), userController.remove);

export default router;
