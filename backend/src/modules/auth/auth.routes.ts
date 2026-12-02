import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as authController from './auth.controller';

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/demo', authController.demoLogin);
router.get('/me', authenticate, authController.me);

export default router;
