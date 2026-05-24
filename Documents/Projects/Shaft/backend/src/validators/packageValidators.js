import { body } from 'express-validator';

export const createPackageRules = [
  body('sender_name').trim().isLength({ min: 2 }).withMessage('Sender name is required'),
  body('sender_location').trim().notEmpty().withMessage('Sender location is required'),
  body('sender_contact').optional().trim().isLength({ max: 30 }),
  body('recipient_name').trim().isLength({ min: 2 }).withMessage('Recipient name is required'),
  body('delivery_address').trim().isLength({ min: 10 }).withMessage('Delivery address is required'),
  body('payment_status').isIn(['paid', 'unpaid', 'cod']).withMessage('Invalid payment status'),
  body('code').optional().trim().isLength({ min: 3, max: 50 }),
  body('branch_id').optional().isInt({ min: 1 }),
];

export const updateStatusRules = [
  body('status').isIn(['registered', 'in_transit', 'delivered', 'issue']).withMessage('Invalid status'),
  body('notes').optional().trim().isLength({ max: 1000 }),
];
