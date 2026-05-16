export interface User {
  _id: string;
  username: string;
  email: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  role: 'user' | 'admin' | 'moderator';
  reputationScore: number;
  githubUrl: string;
  websiteUrl: string;
  twitterUrl: string;
  skills: string[];
  followerCount: number;
  followingCount: number;
  isBanned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  postCount: number;
}

export interface Tag {
  _id: string;
  name: string;
}

export interface ProblemPost {
  _id: string;
  author: User;
  category: Category;
  title: string;
  description: string;
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  techStackSuggestions: string[];
  bounty: string;
  tags: Tag[];
  upvoteCount: number;
  downvoteCount: number;
  commentCount: number;
  buildCount: number;
  viewCount: number;
  trendingScore: number;
  userVote?: 'upvote' | 'downvote' | null;
  isBookmarked?: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  author: User;
  post: string;
  parent: string | null;
  content: string;
  upvoteCount: number;
  depth: number;
  isDeleted: boolean;
  replies?: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface BuildProject {
  _id: string;
  builder: User;
  problemPost: { _id: string; title: string } | string;
  title: string;
  description: string;
  githubUrl: string;
  liveDemoUrl: string;
  screenshots: string[];
  techStack: string[];
  upvoteCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  recipient: string;
  actor: User;
  type: 'comment' | 'upvote' | 'build' | 'reply' | 'mention' | 'follow';
  referenceId: string;
  referenceModel: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: Pagination;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
}
