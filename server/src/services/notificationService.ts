import { Notification } from '../models/Notification';
import { getPaginationParams, createPaginatedResponse } from '../utils/helpers';
import { NotificationType, PaginationQuery } from '../types';

export class NotificationService {
  async create(data: { recipientId: string; actorId: string; type: NotificationType; referenceId: string; referenceModel: string; message: string }) {
    // Don't notify yourself
    if (data.recipientId === data.actorId) return null;
    return Notification.create({ recipient: data.recipientId, actor: data.actorId, type: data.type, referenceId: data.referenceId, referenceModel: data.referenceModel, message: data.message });
  }

  async getForUser(userId: string, query: PaginationQuery) {
    const { page, limit, skip } = getPaginationParams(query);
    const [notifications, total] = await Promise.all([
      Notification.find({ recipient: userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('actor', 'username displayName avatarUrl'),
      Notification.countDocuments({ recipient: userId }),
    ]);
    return createPaginatedResponse(notifications, total, page, limit);
  }

  async getUnreadCount(userId: string) {
    return Notification.countDocuments({ recipient: userId, isRead: false });
  }

  async markAsRead(notificationId: string, userId: string) {
    await Notification.findOneAndUpdate({ _id: notificationId, recipient: userId }, { isRead: true });
  }

  async markAllAsRead(userId: string) {
    await Notification.updateMany({ recipient: userId, isRead: false }, { isRead: true });
  }
}

export const notificationService = new NotificationService();
