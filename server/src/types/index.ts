import { Request } from 'express';
import { Document, Types } from 'mongoose';

// ─── Enums ───────────────────────────────────────────────
export enum Role {
  USER = 'user',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
}

export enum DifficultyLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert',
}

export enum NotificationType {
  COMMENT = 'comment',
  UPVOTE = 'upvote',
  BUILD = 'build',
  REPLY = 'reply',
  MENTION = 'mention',
  FOLLOW = 'follow',
}

export enum ReportStatus {
  PENDING = 'pending',
  REVIEWED = 'reviewed',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed',
}

export enum VoteType {
  UPVOTE = 'upvote',
  DOWNVOTE = 'downvote',
}

// ─── Interfaces ──────────────────────────────────────────
export interface IUser extends Document {
  _id: Types.ObjectId;
  username: string;
  email: string;
  passwordHash: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  role: Role;
  reputationScore: number;
  githubUrl: string;
  websiteUrl: string;
  twitterUrl: string;
  skills: string[];
  followerCount: number;
  followingCount: number;
  isBanned: boolean;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategory extends Document {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  icon: string;
  postCount: number;
}

export interface IProblemPost extends Document {
  _id: Types.ObjectId;
  author: Types.ObjectId;
  category: Types.ObjectId;
  title: string;
  description: string;
  difficultyLevel: DifficultyLevel;
  techStackSuggestions: string[];
  bounty: string;
  tags: Types.ObjectId[];
  upvoteCount: number;
  downvoteCount: number;
  commentCount: number;
  buildCount: number;
  viewCount: number;
  trendingScore: number;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITag extends Document {
  _id: Types.ObjectId;
  name: string;
}

export interface IComment extends Document {
  _id: Types.ObjectId;
  author: Types.ObjectId;
  post: Types.ObjectId;
  parent: Types.ObjectId | null;
  content: string;
  upvoteCount: number;
  depth: number;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IVote extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  post?: Types.ObjectId;
  comment?: Types.ObjectId;
  build?: Types.ObjectId;
  voteType: VoteType;
  createdAt: Date;
}

export interface IBuildProject extends Document {
  _id: Types.ObjectId;
  builder: Types.ObjectId;
  problemPost: Types.ObjectId;
  title: string;
  description: string;
  githubUrl: string;
  liveDemoUrl: string;
  screenshots: string[];
  techStack: string[];
  upvoteCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IBookmark extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  post: Types.ObjectId;
  createdAt: Date;
}

export interface INotification extends Document {
  _id: Types.ObjectId;
  recipient: Types.ObjectId;
  actor: Types.ObjectId;
  type: NotificationType;
  referenceId: Types.ObjectId;
  referenceModel: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export interface IFollow extends Document {
  _id: Types.ObjectId;
  follower: Types.ObjectId;
  following: Types.ObjectId;
  createdAt: Date;
}

export interface IReport extends Document {
  _id: Types.ObjectId;
  reporter: Types.ObjectId;
  post?: Types.ObjectId;
  comment?: Types.ObjectId;
  reason: string;
  description: string;
  status: ReportStatus;
  resolvedBy?: Types.ObjectId;
  createdAt: Date;
  resolvedAt?: Date;
}

// ─── Request Types ───────────────────────────────────────
export interface AuthRequest extends Request {
  userId?: string;
  userRole?: Role;
}

// ─── Pagination ──────────────────────────────────────────
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
