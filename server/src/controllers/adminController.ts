import { Request, Response, NextFunction } from 'express';
import { Report } from '../models/Report';
import { User } from '../models/User';
import { ProblemPost } from '../models/ProblemPost';
import { AuthRequest, ReportStatus } from '../types';
import { getPaginationParams, createPaginatedResponse } from '../utils/helpers';

export const createReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const report = await Report.create({ reporter: req.userId, ...req.body });
    res.status(201).json({ success: true, data: report });
  } catch (err) { next(err); }
};

export const getReports = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query as any);
    const filter: any = {};
    if (req.query.status) filter.status = req.query.status;
    const [reports, total] = await Promise.all([
      Report.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('reporter', 'username displayName').populate('post', 'title').populate('comment', 'content'),
      Report.countDocuments(filter),
    ]);
    res.json({ success: true, ...createPaginatedResponse(reports, total, page, limit) });
  } catch (err) { next(err); }
};

export const resolveReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, { status: req.body.status, resolvedBy: req.userId, resolvedAt: new Date() }, { new: true });
    res.json({ success: true, data: report });
  } catch (err) { next(err); }
};

export const getAdminStats = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [totalUsers, totalPosts, totalReports, pendingReports] = await Promise.all([
      User.countDocuments(), ProblemPost.countDocuments({ isDeleted: false }), Report.countDocuments(), Report.countDocuments({ status: ReportStatus.PENDING }),
    ]);
    res.json({ success: true, data: { totalUsers, totalPosts, totalReports, pendingReports } });
  } catch (err) { next(err); }
};

export const banUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await User.findByIdAndUpdate(req.params.userId, { isBanned: true });
    res.json({ success: true, message: 'User banned' });
  } catch (err) { next(err); }
};

export const unbanUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await User.findByIdAndUpdate(req.params.userId, { isBanned: false });
    res.json({ success: true, message: 'User unbanned' });
  } catch (err) { next(err); }
};
