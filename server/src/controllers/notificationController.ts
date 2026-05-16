import { Response, NextFunction } from 'express';
import { notificationService } from '../services/notificationService';
import { AuthRequest } from '../types';

export const getNotifications = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await notificationService.getForUser(req.userId!, req.query as any);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const getUnreadCount = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const count = await notificationService.getUnreadCount(req.userId!);
    res.json({ success: true, data: { count } });
  } catch (err) { next(err); }
};

export const markAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await notificationService.markAsRead(req.params.id, req.userId!);
    res.json({ success: true, message: 'Marked as read' });
  } catch (err) { next(err); }
};

export const markAllAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await notificationService.markAllAsRead(req.userId!);
    res.json({ success: true, message: 'All marked as read' });
  } catch (err) { next(err); }
};
