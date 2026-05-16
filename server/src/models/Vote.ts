import mongoose, { Schema } from 'mongoose';
import { IVote, VoteType } from '../types';

const voteSchema = new Schema<IVote>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: 'ProblemPost',
    },
    comment: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
    },
    build: {
      type: Schema.Types.ObjectId,
      ref: 'BuildProject',
    },
    voteType: {
      type: String,
      enum: Object.values(VoteType),
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure one vote per user per target
voteSchema.index({ user: 1, post: 1 }, { unique: true, sparse: true });
voteSchema.index({ user: 1, comment: 1 }, { unique: true, sparse: true });
voteSchema.index({ user: 1, build: 1 }, { unique: true, sparse: true });

export const Vote = mongoose.model<IVote>('Vote', voteSchema);
