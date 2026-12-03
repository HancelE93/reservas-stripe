import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as bookingsController from './bookings.controller';

const router = Router();

router.get('/mobile-callback', bookingsController.mobileCallback);

router.use(authenticate);

router.post('/checkout', bookingsController.createCheckout);
router.get('/me', bookingsController.myBookings);
router.get('/session/:sessionId', bookingsController.getBySession);
router.patch('/:id/cancel', bookingsController.cancel);

export default router;
