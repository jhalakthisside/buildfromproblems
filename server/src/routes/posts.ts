import { Router } from 'express';
import { createPost, getPost, getFeed, updatePost, deletePost, votePost, bookmarkPost, getBookmarked } from '../controllers/postController';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();
router.get('/feed', optionalAuth, getFeed);
router.get('/bookmarks', authenticate, getBookmarked);
router.get('/:id', optionalAuth, getPost);
router.post('/', authenticate, createPost);
router.put('/:id', authenticate, updatePost);
router.delete('/:id', authenticate, deletePost);
router.post('/:id/vote', authenticate, votePost);
router.post('/:id/bookmark', authenticate, bookmarkPost);

export default router;
