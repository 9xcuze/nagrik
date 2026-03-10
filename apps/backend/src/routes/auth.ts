import { Router } from 'express';
import { registerOrLogin, getMe } from '../controllers/auth';

const router = Router();

router.post('/verify', registerOrLogin);
router.post('/me', getMe);

export default router;