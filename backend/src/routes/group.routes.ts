import { Router } from 'express';
import {
    createGroup,
    getGroupByName,
    getGroups,
} from '../controllers/group.controller';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getGroups);
router.get('/:name', optionalAuth, getGroupByName);
router.post('/', requireAuth, createGroup);

export default router;
