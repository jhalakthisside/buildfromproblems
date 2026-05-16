import mongoose, { Schema } from 'mongoose';
import { IUser, Role } from '../types';

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      lowercase: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500,
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: Object.values(Role),
      default: Role.USER,
    },
    reputationScore: {
      type: Number,
      default: 0,
    },
    githubUrl: { type: String, default: '' },
    websiteUrl: { type: String, default: '' },
    twitterUrl: { type: String, default: '' },
    skills: [{ type: String }],
    followerCount: { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 },
    isBanned: { type: Boolean, default: false },
    refreshToken: { type: String },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ username: 'text', displayName: 'text' });
userSchema.index({ reputationScore: -1 });

// Never return password or refresh token in JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.refreshToken;
  return obj;
};

export const User = mongoose.model<IUser>('User', userSchema);
