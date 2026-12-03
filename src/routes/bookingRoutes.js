import { Router } from 'express';
import bookingController from '../controllers/bookingController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/availability', requireAuth, bookingController.availability);
router.get('/', requireAuth, bookingController.getAll);
router.get('/:id', requireAuth, bookingController.getById);
router.post('/', requireAuth, bookingController.create);
router.patch('/:id/cancel', requireAuth, bookingController.cancel);

export default router;