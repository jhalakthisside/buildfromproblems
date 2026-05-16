import { Request, Response, NextFunction } from 'express';
import { buildService } from '../services/buildService';
import { AuthRequest } from '../types';

export const createBuild = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const build = await buildService.create(req.userId!, req.body);
    res.status(201).json({ success: true, data: build });
  } catch (err) { next(err); }
};

export const getBuildsByPost = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await buildService.getByPost(req.params.postId, req.query as any);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const getBuildsByUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await buildService.getByUser(req.params.userId, req.query as any);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

export const voteBuild = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await buildService.vote(req.params.id, req.userId!, req.body.voteType);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};

export const deleteBuild = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await buildService.delete(req.params.id, req.userId!, req.userRole!);
    res.json({ success: true, message: 'Build deleted' });
  } catch (err) { next(err); }
};
