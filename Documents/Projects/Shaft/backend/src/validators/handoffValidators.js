import { body } from 'express-validator';

export const createHandoffRules = [
  body('package_id').isInt({ min: 1 }).withMessage('Valid package_id is required'),
  body('to_driver_id').isInt({ min: 1 }).withMessage('Valid to_driver_id is required'),
  body('location').optional().trim().isLength({ max: 255 }),
];
