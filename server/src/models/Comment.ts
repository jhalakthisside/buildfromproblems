import mongoose, { Schema } from 'mongoose';
import { IComment } from '../types';

const commentSchema = new Schema<IComment>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: 'ProblemPost',
      required: true,
      index: true,
    },
    parent: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
    },
    content: {
      type: String,
      required: true,
      maxlength: 5000,
    },
    upvoteCount: { type: Number, default: 0 },
    depth: { type: Number, default: 0, max: 5 },
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

commentSchema.index({ post: 1, createdAt: -1 });
commentSchema.index({ parent: 1 });

export const Comment = mongoose.model<IComment>('Comment', commentSchema);
