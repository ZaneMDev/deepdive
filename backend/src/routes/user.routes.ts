import { Router } from 'express';
import {
    getMe,
    getUser,
    loginUser,
    logoutUser,
    registerUser,
} from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/me', requireAuth, getMe);
router.get('/:username', getUser);

export default router;
