import { Router } from 'express';
import { createGroup } from '../controllers/group.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.post('/', requireAuth, createGroup);

export default router;
