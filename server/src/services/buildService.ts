import { BuildProject } from '../models/BuildProject';
import { ProblemPost } from '../models/ProblemPost';
import { Vote } from '../models/Vote';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { getPaginationParams, createPaginatedResponse } from '../utils/helpers';
import { notificationService } from './notificationService';
import { reputationService } from './reputationService';
import { VoteType, NotificationType, PaginationQuery } from '../types';
import { REPUTATION_POINTS } from '../utils/trending';

export class BuildService {
  async create(userId: string, data: { problemPostId: string; title: string; description: string; githubUrl?: string; liveDemoUrl?: string; screenshots?: string[]; techStack?: string[] }) {
    const post = await ProblemPost.findById(data.problemPostId);
    if (!post || post.isDeleted) throw new NotFoundError('Problem post');
    const build = await BuildProject.create({ builder: userId, problemPost: data.problemPostId, title: data.title, description: data.description, githubUrl: data.githubUrl || '', liveDemoUrl: data.liveDemoUrl || '', screenshots: data.screenshots || [], techStack: data.techStack || [] });
    await ProblemPost.findByIdAndUpdate(data.problemPostId, { $inc: { buildCount: 1 } });
    await reputationService.addPoints(userId, REPUTATION_POINTS.BUILD_SUBMITTED);
    if (post.author.toString() !== userId) {
      await notificationService.create({ recipientId: post.author.toString(), actorId: userId, type: NotificationType.BUILD, referenceId: data.problemPostId, referenceModel: 'ProblemPost', message: 'submitted a build for your problem post' });
    }
    return BuildProject.findById(build._id).populate('builder', 'username displayName avatarUrl reputationScore').populate('problemPost', 'title');
  }

  async getByPost(postId: string, query: PaginationQuery) {
    const { page, limit, skip } = getPaginationParams(query);
    const [builds, total] = await Promise.all([
      BuildProject.find({ problemPost: postId }).sort({ upvoteCount: -1, createdAt: -1 }).skip(skip).limit(limit).populate('builder', 'username displayName avatarUrl reputationScore'),
      BuildProject.countDocuments({ problemPost: postId }),
    ]);
    return createPaginatedResponse(builds, total, page, limit);
  }

  async getByUser(userId: string, query: PaginationQuery) {
    const { page, limit, skip } = getPaginationParams(query);
    const [builds, total] = await Promise.all([
      BuildProject.find({ builder: userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('problemPost', 'title'),
      BuildProject.countDocuments({ builder: userId }),
    ]);
    return createPaginatedResponse(builds, total, page, limit);
  }

  async vote(buildId: string, userId: string, voteType: VoteType) {
    const build = await BuildProject.findById(buildId);
    if (!build) throw new NotFoundError('Build project');
    const existingVote = await Vote.findOne({ user: userId, build: buildId });
    if (existingVote) {
      if (existingVote.voteType === voteType) {
        await existingVote.deleteOne();
        if (voteType === VoteType.UPVOTE) {
          await BuildProject.findByIdAndUpdate(buildId, { $inc: { upvoteCount: -1 } });
          await reputationService.addPoints(build.builder.toString(), -REPUTATION_POINTS.BUILD_UPVOTED);
        }
        return { action: 'removed' };
      }
      existingVote.voteType = voteType;
      await existingVote.save();
      return { action: 'switched' };
    }
    await Vote.create({ user: userId, build: buildId, voteType });
    if (voteType === VoteType.UPVOTE) {
      await BuildProject.findByIdAndUpdate(buildId, { $inc: { upvoteCount: 1 } });
      if (build.builder.toString() !== userId) await reputationService.addPoints(build.builder.toString(), REPUTATION_POINTS.BUILD_UPVOTED);
    }
    return { action: 'voted' };
  }

  async delete(buildId: string, userId: string, userRole: string) {
    const build = await BuildProject.findById(buildId);
    if (!build) throw new NotFoundError('Build project');
    if (build.builder.toString() !== userId && userRole !== 'admin') throw new ForbiddenError('You can only delete your own builds');
    await ProblemPost.findByIdAndUpdate(build.problemPost, { $inc: { buildCount: -1 } });
    await build.deleteOne();
  }
}

export const buildService = new BuildService();
