import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginRateLimit } from '../middleware/rateLimit.js';
import { loginRules } from '../validators/authValidators.js';

const router = Router();

router.post('/login', loginRateLimit, loginRules, validate, authController.login);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.me);

export default router;
