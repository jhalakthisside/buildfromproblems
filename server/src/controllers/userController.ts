import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/userService';
import { AuthRequest } from '../types';

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userService.getProfile(req.params.username);
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await userService.updateProfile(req.userId!, req.body);
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

export const getUserPosts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userService.getProfile(req.params.username);
    const result = await userService.getUserPosts(user._id.toString(), req.query as any);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const followUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await userService.followUser(req.userId!, req.params.userId);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const getFollowers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await userService.getFollowers(req.params.userId, req.query as any);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const getFollowing = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await userService.getFollowing(req.params.userId, req.query as any);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};
