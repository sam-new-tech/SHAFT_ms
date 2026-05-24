import { body } from 'express-validator';

export const createBranchRules = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name is required'),
  body('location').trim().isLength({ min: 2, max: 255 }).withMessage('Location is required'),
];

export const updateBranchRules = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('location').optional().trim().isLength({ min: 2, max: 255 }),
];
