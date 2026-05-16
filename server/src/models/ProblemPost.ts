import mongoose, { Schema } from 'mongoose';
import { IProblemPost, DifficultyLevel } from '../types';

const problemPostSchema = new Schema<IProblemPost>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: true,
      maxlength: 10000,
    },
    difficultyLevel: {
      type: String,
      enum: Object.values(DifficultyLevel),
      default: DifficultyLevel.INTERMEDIATE,
    },
    techStackSuggestions: [{ type: String }],
    bounty: {
      type: String,
      default: '',
    },
    tags: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Tag',
      },
    ],
    upvoteCount: { type: Number, default: 0 },
    downvoteCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    buildCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    trendingScore: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

problemPostSchema.index({ title: 'text', description: 'text' });
problemPostSchema.index({ trendingScore: -1 });
problemPostSchema.index({ createdAt: -1 });
problemPostSchema.index({ upvoteCount: -1 });

export const ProblemPost = mongoose.model<IProblemPost>('ProblemPost', problemPostSchema);
