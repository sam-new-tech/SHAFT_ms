import { Router } from 'express';
import * as branchController from '../controllers/branchController.js';
import { authenticate } from '../middleware/auth.js';
import { rbac } from '../middleware/rbac.js';
import { validate, parseId } from '../middleware/validate.js';
import { createBranchRules, updateBranchRules } from '../validators/branchValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', rbac('manager'), branchController.list);
router.post('/', rbac('manager'), createBranchRules, validate, branchController.create);
router.get('/:id', parseId(), rbac('manager', 'supervisor'), branchController.get);
router.put('/:id', rbac('manager'), parseId(), updateBranchRules, validate, branchController.update);

export default router;
