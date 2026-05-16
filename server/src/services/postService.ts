import { ProblemPost } from '../models/ProblemPost';
import { Tag } from '../models/Tag';
import { Category } from '../models/Category';
import { Vote } from '../models/Vote';
import { Bookmark } from '../models/Bookmark';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { getPaginationParams, createPaginatedResponse } from '../utils/helpers';
import { calculateTrendingScore, REPUTATION_POINTS } from '../utils/trending';
import { notificationService } from './notificationService';
import { reputationService } from './reputationService';
import { VoteType, NotificationType, PaginationQuery } from '../types';

export class PostService {
  async create(
    userId: string,
    data: {
      title: string;
      description: string;
      categoryId: string;
      difficultyLevel?: string;
      techStackSuggestions?: string[];
      bounty?: string;
      tags?: string[];
    }
  ) {
    // Resolve or create tags
    const tagIds = [];
    if (data.tags && data.tags.length > 0) {
      for (const tagName of data.tags) {
        let tag = await Tag.findOne({ name: tagName.toLowerCase() });
        if (!tag) {
          tag = await Tag.create({ name: tagName.toLowerCase() });
        }
        tagIds.push(tag._id);
      }
    }

    const post = await ProblemPost.create({
      author: userId,
      category: data.categoryId,
      title: data.title,
      description: data.description,
      difficultyLevel: data.difficultyLevel || 'intermediate',
      techStackSuggestions: data.techStackSuggestions || [],
      bounty: data.bounty || '',
      tags: tagIds,
    });

    // Update category post count
    await Category.findByIdAndUpdate(data.categoryId, { $inc: { postCount: 1 } });

    // Give reputation
    await reputationService.addPoints(userId, REPUTATION_POINTS.POST_CREATED);

    return this.getById(post._id.toString(), userId);
  }

  async getById(postId: string, currentUserId?: string) {
    const post = await ProblemPost.findById(postId)
      .populate('author', 'username displayName avatarUrl reputationScore')
      .populate('category', 'name slug icon')
      .populate('tags', 'name');

    if (!post || post.isDeleted) {
      throw new NotFoundError('Post');
    }

    // Increment view count
    await ProblemPost.findByIdAndUpdate(postId, { $inc: { viewCount: 1 } });

    // Check if current user voted/bookmarked
    let userVote = null;
    let isBookmarked = false;
    if (currentUserId) {
      const vote = await Vote.findOne({ user: currentUserId, post: postId });
      userVote = vote?.voteType || null;
      const bookmark = await Bookmark.findOne({ user: currentUserId, post: postId });
      isBookmarked = !!bookmark;
    }

    return {
      ...post.toJSON(),
      userVote,
      isBookmarked,
    };
  }

  async getFeed(query: PaginationQuery & { category?: string; search?: string; feed?: string }, currentUserId?: string) {
    const { page, limit, skip } = getPaginationParams(query);

    const filter: any = { isDeleted: false };

    if (query.category) {
      const category = await Category.findOne({ slug: query.category });
      if (category) filter.category = category._id;
    }

    if (query.search) {
      filter.$text = { $search: query.search };
    }

    // Sort
    let sortObj: any = { createdAt: -1 }; // default: latest
    if (query.feed === 'trending') {
      sortObj = { trendingScore: -1 };
    } else if (query.feed === 'top') {
      sortObj = { upvoteCount: -1 };
    }

    const [posts, total] = await Promise.all([
      ProblemPost.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .populate('author', 'username displayName avatarUrl reputationScore')
        .populate('category', 'name slug icon')
        .populate('tags', 'name'),
      ProblemPost.countDocuments(filter),
    ]);

    // Enrich with user vote data
    let enrichedPosts = posts.map((p) => p.toJSON());
    if (currentUserId) {
      const postIds = posts.map((p) => p._id);
      const [votes, bookmarks] = await Promise.all([
        Vote.find({ user: currentUserId, post: { $in: postIds } }),
        Bookmark.find({ user: currentUserId, post: { $in: postIds } }),
      ]);

      const voteMap = new Map(votes.map((v) => [v.post!.toString(), v.voteType]));
      const bookmarkSet = new Set(bookmarks.map((b) => b.post.toString()));

      enrichedPosts = enrichedPosts.map((p: any) => ({
        ...p,
        userVote: voteMap.get(p._id.toString()) || null,
        isBookmarked: bookmarkSet.has(p._id.toString()),
      }));
    }

    return createPaginatedResponse(enrichedPosts, total, page, limit);
  }

  async update(
    postId: string,
    userId: string,
    data: {
      title?: string;
      description?: string;
      categoryId?: string;
      difficultyLevel?: string;
      techStackSuggestions?: string[];
      bounty?: string;
      tags?: string[];
    }
  ) {
    const post = await ProblemPost.findById(postId);
    if (!post || post.isDeleted) throw new NotFoundError('Post');
    if (post.author.toString() !== userId) throw new ForbiddenError('You can only edit your own posts');

    if (data.tags) {
      const tagIds = [];
      for (const tagName of data.tags) {
        let tag = await Tag.findOne({ name: tagName.toLowerCase() });
        if (!tag) tag = await Tag.create({ name: tagName.toLowerCase() });
        tagIds.push(tag._id);
      }
      (post as any).tags = tagIds;
    }

    if (data.title) post.title = data.title;
    if (data.description) post.description = data.description;
    if (data.categoryId) post.category = data.categoryId as any;
    if (data.difficultyLevel) post.difficultyLevel = data.difficultyLevel as any;
    if (data.techStackSuggestions) post.techStackSuggestions = data.techStackSuggestions;
    if (data.bounty !== undefined) post.bounty = data.bounty;

    await post.save();
    return this.getById(postId, userId);
  }

  async delete(postId: string, userId: string, userRole: string) {
    const post = await ProblemPost.findById(postId);
    if (!post) throw new NotFoundError('Post');
    if (post.author.toString() !== userId && userRole !== 'admin') {
      throw new ForbiddenError('You can only delete your own posts');
    }

    post.isDeleted = true;
    await post.save();
    await Category.findByIdAndUpdate(post.category, { $inc: { postCount: -1 } });
  }

  async vote(postId: string, userId: string, voteType: VoteType) {
    const post = await ProblemPost.findById(postId);
    if (!post || post.isDeleted) throw new NotFoundError('Post');

    const existingVote = await Vote.findOne({ user: userId, post: postId });

    if (existingVote) {
      if (existingVote.voteType === voteType) {
        // Remove vote
        await existingVote.deleteOne();
        const inc = voteType === VoteType.UPVOTE ? { upvoteCount: -1 } : { downvoteCount: -1 };
        await ProblemPost.findByIdAndUpdate(postId, { $inc: inc });

        if (voteType === VoteType.UPVOTE) {
          await reputationService.addPoints(post.author.toString(), -REPUTATION_POINTS.POST_UPVOTED);
        }
        return { action: 'removed' };
      } else {
        // Switch vote
        existingVote.voteType = voteType;
        await existingVote.save();
        const inc =
          voteType === VoteType.UPVOTE
            ? { upvoteCount: 1, downvoteCount: -1 }
            : { upvoteCount: -1, downvoteCount: 1 };
        await ProblemPost.findByIdAndUpdate(postId, { $inc: inc });
        return { action: 'switched' };
      }
    }

    // New vote
    await Vote.create({ user: userId, post: postId, voteType });
    const inc = voteType === VoteType.UPVOTE ? { upvoteCount: 1 } : { downvoteCount: 1 };
    await ProblemPost.findByIdAndUpdate(postId, { $inc: inc });

    // Notification + reputation for upvote
    if (voteType === VoteType.UPVOTE && post.author.toString() !== userId) {
      await reputationService.addPoints(post.author.toString(), REPUTATION_POINTS.POST_UPVOTED);
      await notificationService.create({
        recipientId: post.author.toString(),
        actorId: userId,
        type: NotificationType.UPVOTE,
        referenceId: postId,
        referenceModel: 'ProblemPost',
        message: 'upvoted your problem post',
      });
    }

    return { action: 'voted' };
  }

  async bookmark(postId: string, userId: string) {
    const post = await ProblemPost.findById(postId);
    if (!post || post.isDeleted) throw new NotFoundError('Post');

    const existing = await Bookmark.findOne({ user: userId, post: postId });
    if (existing) {
      await existing.deleteOne();
      return { bookmarked: false };
    }

    await Bookmark.create({ user: userId, post: postId });
    return { bookmarked: true };
  }

  async getBookmarked(userId: string, query: PaginationQuery) {
    const { page, limit, skip } = getPaginationParams(query);

    const [bookmarks, total] = await Promise.all([
      Bookmark.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'post',
          populate: [
            { path: 'author', select: 'username displayName avatarUrl reputationScore' },
            { path: 'category', select: 'name slug icon' },
            { path: 'tags', select: 'name' },
          ],
        }),
      Bookmark.countDocuments({ user: userId }),
    ]);

    const posts = bookmarks.map((b) => ({ ...(b.post as any).toJSON(), isBookmarked: true }));
    return createPaginatedResponse(posts, total, page, limit);
  }

  async updateTrendingScores() {
    const posts = await ProblemPost.find({ isDeleted: false });
    for (const post of posts) {
      const score = calculateTrendingScore(
        post.upvoteCount,
        post.commentCount,
        post.buildCount,
        post.viewCount,
        post.createdAt
      );
      post.trendingScore = score;
      await post.save();
    }
  }
}

export const postService = new PostService();
