import { Router } from 'express';
import courtController from '../controllers/courtController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', courtController.getAll);
router.get('/:id', courtController.getById);

router.post('/', requireAuth, courtController.create);
router.put('/:id', requireAuth, courtController.update);
router.delete('/:id', requireAuth, courtController.remove);

export default router;