import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';
import * as spacesController from './spaces.controller';

const router = Router();

router.get('/', spacesController.list);
router.get('/:id', spacesController.getById);
router.get('/:id/availability', spacesController.availability);
router.post('/', authenticate, requireAdmin, spacesController.create);

export default router;
