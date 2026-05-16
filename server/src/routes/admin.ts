import { Router } from 'express';
import { createReport, getReports, resolveReport, getAdminStats, banUser, unbanUser } from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';
import { Role } from '../types';

const router = Router();
router.post('/reports', authenticate, createReport);
router.get('/reports', authenticate, authorize(Role.ADMIN, Role.MODERATOR), getReports);
router.patch('/reports/:id', authenticate, authorize(Role.ADMIN, Role.MODERATOR), resolveReport);
router.get('/stats', authenticate, authorize(Role.ADMIN), getAdminStats);
router.post('/users/:userId/ban', authenticate, authorize(Role.ADMIN), banUser);
router.post('/users/:userId/unban', authenticate, authorize(Role.ADMIN), unbanUser);

export default router;
