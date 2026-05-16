import mongoose, { Schema } from 'mongoose';
import { ITag } from '../types';

const tagSchema = new Schema<ITag>({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
});

export const Tag = mongoose.model<ITag>('Tag', tagSchema);
