import { Request, Response, NextFunction } from 'express';
import { postService } from '../services/postService';
import { AuthRequest } from '../types';

export const createPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const post = await postService.create(req.userId!, req.body);
    res.status(201).json({ success: true, data: post });
  } catch (err) { next(err); }
};

export const getPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const post = await postService.getById(req.params.id, req.userId);
    res.json({ success: true, data: post });
  } catch (err) { next(err); }
};

export const getFeed = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await postService.getFeed(req.query as any, req.userId);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const updatePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const post = await postService.update(req.params.id, req.userId!, req.body);
    res.json({ success: true, data: post });
  } catch (err) { next(err); }
};

export const deletePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await postService.delete(req.params.id, req.userId!, req.userRole!);
    res.json({ success: true, message: 'Post deleted' });
  } catch (err) { next(err); }
};

export const votePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await postService.vote(req.params.id, req.userId!, req.body.voteType);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const bookmarkPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await postService.bookmark(req.params.id, req.userId!);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const getBookmarked = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await postService.getBookmarked(req.userId!, req.query as any);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};
