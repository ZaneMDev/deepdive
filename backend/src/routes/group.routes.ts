import { Router } from 'express';
import {
    createGroup,
    getGroupByName,
    getGroups,
    getMyGroups,
    joinGroup,
    leaveGroup,
} from '../controllers/group.controller';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.get('/', getGroups);
router.get('/me', requireAuth, getMyGroups);
router.get('/:name', optionalAuth, getGroupByName);
router.post('/', requireAuth, createGroup);
router.post('/:name/join', requireAuth, joinGroup);
router.delete('/:name/leave', requireAuth, leaveGroup);

export default router;
