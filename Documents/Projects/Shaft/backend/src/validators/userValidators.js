import { body } from 'express-validator';

export const createUserRules = [
  body('full_name').trim().isLength({ min: 2 }).withMessage('Full name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').isIn(['driver', 'supervisor', 'manager']).withMessage('Invalid role'),
  body('branch_id').isInt({ min: 1 }).withMessage('Valid branch_id is required'),
];

export const updateUserRules = [
  body('full_name').optional().trim().isLength({ min: 2 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('password').optional().isLength({ min: 8 }),
  body('role').optional().isIn(['driver', 'supervisor', 'manager']),
  body('branch_id').optional().isInt({ min: 1 }),
  body('is_active').optional().isBoolean(),
];
