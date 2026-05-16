import { User } from '../models/User';

export class ReputationService {
  async addPoints(userId: string, points: number) {
    await User.findByIdAndUpdate(userId, { $inc: { reputationScore: points } });
  }

  getBadge(score: number): { name: string; color: string; icon: string } {
    if (score >= 10000) return { name: 'Legend', color: '#FFD700', icon: '👑' };
    if (score >= 5000) return { name: 'Master', color: '#E040FB', icon: '💎' };
    if (score >= 2000) return { name: 'Expert', color: '#FF6D00', icon: '🔥' };
    if (score >= 1000) return { name: 'Pro', color: '#00E676', icon: '⭐' };
    if (score >= 500) return { name: 'Builder', color: '#448AFF', icon: '🔨' };
    if (score >= 100) return { name: 'Contributor', color: '#78909C', icon: '🌱' };
    return { name: 'Newcomer', color: '#9E9E9E', icon: '👋' };
  }
}

export const reputationService = new ReputationService();
