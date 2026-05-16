import { User } from '../models/User';
import { ProblemPost } from '../models/ProblemPost';
import { BuildProject } from '../models/BuildProject';
import { Follow } from '../models/Follow';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { getPaginationParams, createPaginatedResponse } from '../utils/helpers';
import { notificationService } from './notificationService';
import { reputationService } from './reputationService';
import { NotificationType, PaginationQuery } from '../types';
import { REPUTATION_POINTS } from '../utils/trending';

export class UserService {
  async getProfile(username: string) {
    const user = await User.findOne({ username });
    if (!user) throw new NotFoundError('User');
    return user;
  }

  async updateProfile(userId: string, data: { displayName?: string; bio?: string; avatarUrl?: string; githubUrl?: string; websiteUrl?: string; twitterUrl?: string; skills?: string[] }) {
    const user = await User.findByIdAndUpdate(userId, { $set: data }, { new: true, runValidators: true });
    if (!user) throw new NotFoundError('User');
    return user;
  }

  async getUserPosts(userId: string, query: PaginationQuery) {
    const { page, limit, skip } = getPaginationParams(query);
    const [posts, total] = await Promise.all([
      ProblemPost.find({ author: userId, isDeleted: false }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('category', 'name slug icon').populate('tags', 'name'),
      ProblemPost.countDocuments({ author: userId, isDeleted: false }),
    ]);
    return createPaginatedResponse(posts, total, page, limit);
  }

  async followUser(followerId: string, followingId: string) {
    if (followerId === followingId) throw new ForbiddenError('Cannot follow yourself');
    const targetUser = await User.findById(followingId);
    if (!targetUser) throw new NotFoundError('User');

    const existing = await Follow.findOne({ follower: followerId, following: followingId });
    if (existing) {
      await existing.deleteOne();
      await User.findByIdAndUpdate(followerId, { $inc: { followingCount: -1 } });
      await User.findByIdAndUpdate(followingId, { $inc: { followerCount: -1 } });
      await reputationService.addPoints(followingId, -REPUTATION_POINTS.RECEIVED_FOLLOW);
      return { following: false };
    }

    await Follow.create({ follower: followerId, following: followingId });
    await User.findByIdAndUpdate(followerId, { $inc: { followingCount: 1 } });
    await User.findByIdAndUpdate(followingId, { $inc: { followerCount: 1 } });
    await reputationService.addPoints(followingId, REPUTATION_POINTS.RECEIVED_FOLLOW);
    await notificationService.create({ recipientId: followingId, actorId: followerId, type: NotificationType.FOLLOW, referenceId: followerId, referenceModel: 'User', message: 'started following you' });
    return { following: true };
  }

  async isFollowing(followerId: string, followingId: string) {
    const existing = await Follow.findOne({ follower: followerId, following: followingId });
    return !!existing;
  }

  async getFollowers(userId: string, query: PaginationQuery) {
    const { page, limit, skip } = getPaginationParams(query);
    const [follows, total] = await Promise.all([
      Follow.find({ following: userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('follower', 'username displayName avatarUrl reputationScore'),
      Follow.countDocuments({ following: userId }),
    ]);
    const users = follows.map((f) => (f as any).follower);
    return createPaginatedResponse(users, total, page, limit);
  }

  async getFollowing(userId: string, query: PaginationQuery) {
    const { page, limit, skip } = getPaginationParams(query);
    const [follows, total] = await Promise.all([
      Follow.find({ follower: userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('following', 'username displayName avatarUrl reputationScore'),
      Follow.countDocuments({ follower: userId }),
    ]);
    const users = follows.map((f) => (f as any).following);
    return createPaginatedResponse(users, total, page, limit);
  }
}

export const userService = new UserService();
