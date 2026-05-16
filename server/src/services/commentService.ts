import { Comment } from '../models/Comment';
import { ProblemPost } from '../models/ProblemPost';
import { Vote } from '../models/Vote';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/errors';
import { getPaginationParams, createPaginatedResponse } from '../utils/helpers';
import { notificationService } from './notificationService';
import { reputationService } from './reputationService';
import { VoteType, NotificationType, PaginationQuery, PaginatedResponse } from '../types';
import { REPUTATION_POINTS } from '../utils/trending';

export class CommentService {
  async create(userId: string, data: { postId: string; content: string; parentId?: string }) {
    const post = await ProblemPost.findById(data.postId);
    if (!post || post.isDeleted) throw new NotFoundError('Post');

    let depth = 0;
    if (data.parentId) {
      const parent = await Comment.findById(data.parentId);
      if (!parent || parent.isDeleted) throw new NotFoundError('Parent comment');
      if (parent.depth >= 5) throw new BadRequestError('Maximum nesting depth reached');
      depth = parent.depth + 1;
    }

    const comment = await Comment.create({
      author: userId,
      post: data.postId,
      parent: data.parentId || null,
      content: data.content,
      depth,
    });

    // Update post comment count
    await ProblemPost.findByIdAndUpdate(data.postId, { $inc: { commentCount: 1 } });

    // Reputation
    await reputationService.addPoints(userId, REPUTATION_POINTS.COMMENT_CREATED);

    // Notification to post author
    if (post.author.toString() !== userId) {
      await notificationService.create({
        recipientId: post.author.toString(),
        actorId: userId,
        type: NotificationType.COMMENT,
        referenceId: data.postId,
        referenceModel: 'ProblemPost',
        message: 'commented on your problem post',
      });
    }

    // Notification to parent comment author (reply)
    if (data.parentId) {
      const parent = await Comment.findById(data.parentId);
      if (parent && parent.author.toString() !== userId) {
        await notificationService.create({
          recipientId: parent.author.toString(),
          actorId: userId,
          type: NotificationType.REPLY,
          referenceId: data.postId,
          referenceModel: 'ProblemPost',
          message: 'replied to your comment',
        });
      }
    }

    return Comment.findById(comment._id).populate('author', 'username displayName avatarUrl reputationScore');
  }

  async getByPost(postId: string, query: PaginationQuery): Promise<PaginatedResponse<any>> {
    const { page, limit, skip } = getPaginationParams(query);

    let sortObj: any = { createdAt: -1 };
    if (query.sort === 'top') sortObj = { upvoteCount: -1 };

    // Get top-level comments
    const filter = { post: postId, parent: null, isDeleted: false };
    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .populate('author', 'username displayName avatarUrl reputationScore'),
      Comment.countDocuments(filter),
    ]);

    // Recursively fetch replies
    const enrichedComments = await Promise.all(
      comments.map(async (comment) => {
        const replies = await this.getReplies(comment._id.toString());
        return { ...comment.toJSON(), replies };
      })
    );

    return createPaginatedResponse(enrichedComments, total, page, limit);
  }

  private async getReplies(commentId: string): Promise<any[]> {
    const replies = await Comment.find({ parent: commentId, isDeleted: false })
      .sort({ createdAt: 1 })
      .populate('author', 'username displayName avatarUrl reputationScore');

    return Promise.all(
      replies.map(async (reply) => {
        const childReplies = await this.getReplies(reply._id.toString());
        return { ...reply.toJSON(), replies: childReplies };
      })
    );
  }

  async update(commentId: string, userId: string, content: string) {
    const comment = await Comment.findById(commentId);
    if (!comment || comment.isDeleted) throw new NotFoundError('Comment');
    if (comment.author.toString() !== userId) throw new ForbiddenError('You can only edit your own comments');

    comment.content = content;
    await comment.save();

    return Comment.findById(commentId).populate('author', 'username displayName avatarUrl reputationScore');
  }

  async delete(commentId: string, userId: string, userRole: string) {
    const comment = await Comment.findById(commentId);
    if (!comment) throw new NotFoundError('Comment');
    if (comment.author.toString() !== userId && userRole !== 'admin') {
      throw new ForbiddenError('You can only delete your own comments');
    }

    comment.isDeleted = true;
    comment.content = '[deleted]';
    await comment.save();

    await ProblemPost.findByIdAndUpdate(comment.post, { $inc: { commentCount: -1 } });
  }

  async vote(commentId: string, userId: string, voteType: VoteType) {
    const comment = await Comment.findById(commentId);
    if (!comment || comment.isDeleted) throw new NotFoundError('Comment');

    const existingVote = await Vote.findOne({ user: userId, comment: commentId });

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        await existingVote.deleteOne();
        if (voteType === VoteType.UPVOTE) {
          await Comment.findByIdAndUpdate(commentId, { $inc: { upvoteCount: -1 } });
          await reputationService.addPoints(comment.author.toString(), -REPUTATION_POINTS.COMMENT_UPVOTED);
        }
        return { action: 'removed' };
      }
      existingVote.voteType = voteType;
      await existingVote.save();
      const inc = voteType === VoteType.UPVOTE ? 2 : -2;
      await Comment.findByIdAndUpdate(commentId, { $inc: { upvoteCount: inc } });
      return { action: 'switched' };
    }

    await Vote.create({ user: userId, comment: commentId, voteType });
    if (voteType === VoteType.UPVOTE) {
      await Comment.findByIdAndUpdate(commentId, { $inc: { upvoteCount: 1 } });
      if (comment.author.toString() !== userId) {
        await reputationService.addPoints(comment.author.toString(), REPUTATION_POINTS.COMMENT_UPVOTED);
      }
    }

    return { action: 'voted' };
  }
}

export const commentService = new CommentService();
