import { Request, Response, NextFunction } from 'express';
import { commentService } from '../services/commentService';
import { AuthRequest } from '../types';

export const createComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const comment = await commentService.create(req.userId!, { postId: req.params.postId, ...req.body });
    res.status(201).json({ success: true, data: comment });
  } catch (err) { next(err); }
};

export const getComments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await commentService.getByPost(req.params.postId, req.query as any);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const updateComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const comment = await commentService.update(req.params.id, req.userId!, req.body.content);
    res.json({ success: true, data: comment });
  } catch (err) { next(err); }
};

export const deleteComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await commentService.delete(req.params.id, req.userId!, req.userRole!);
    res.json({ success: true, message: 'Comment deleted' });
  } catch (err) { next(err); }
};

export const voteComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await commentService.vote(req.params.id, req.userId!, req.body.voteType);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};
