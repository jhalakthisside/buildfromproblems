import mongoose, { Schema } from 'mongoose';
import { IBuildProject } from '../types';

const buildProjectSchema = new Schema<IBuildProject>(
  {
    builder: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    problemPost: {
      type: Schema.Types.ObjectId,
      ref: 'ProblemPost',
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
      maxlength: 5000,
    },
    githubUrl: {
      type: String,
      default: '',
    },
    liveDemoUrl: {
      type: String,
      default: '',
    },
    screenshots: [{ type: String }],
    techStack: [{ type: String }],
    upvoteCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

buildProjectSchema.index({ problemPost: 1, createdAt: -1 });

export const BuildProject = mongoose.model<IBuildProject>('BuildProject', buildProjectSchema);
