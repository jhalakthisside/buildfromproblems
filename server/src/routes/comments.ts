import { Router } from 'express';
import { createComment, getComments, updateComment, deleteComment, voteComment } from '../controllers/commentController';
import { authenticate } from '../middleware/auth';

const router = Router();
router.get('/:postId', getComments);
router.post('/:postId', authenticate, createComment);
router.put('/:id', authenticate, updateComment);
router.delete('/:id', authenticate, deleteComment);
router.post('/:id/vote', authenticate, voteComment);

export default router;
