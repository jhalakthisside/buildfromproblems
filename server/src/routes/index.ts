import { Router } from 'express';
import authRoutes from './auth';
import postRoutes from './posts';
import commentRoutes from './comments';
import buildRoutes from './builds';
import userRoutes from './users';
import notificationRoutes from './notifications';
import categoryRoutes from './categories';
import adminRoutes from './admin';

const router = Router();

router.use('/auth', authRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);
router.use('/builds', buildRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/categories', categoryRoutes);
router.use('/admin', adminRoutes);

export default router;
