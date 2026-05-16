import { Router } from 'express';
import { createBuild, getBuildsByPost, getBuildsByUser, voteBuild, deleteBuild } from '../controllers/buildController';
import { authenticate } from '../middleware/auth';

const router = Router();
router.get('/post/:postId', getBuildsByPost);
router.get('/user/:userId', getBuildsByUser);
router.post('/', authenticate, createBuild);
router.post('/:id/vote', authenticate, voteBuild);
router.delete('/:id', authenticate, deleteBuild);

export default router;
