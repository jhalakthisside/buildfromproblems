import { Request, Response, NextFunction } from 'express';
import { Category } from '../models/Category';

export const getCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await Category.find().sort({ postCount: -1 });
    res.json({ success: true, data: categories });
  } catch (err) { next(err); }
};

export const getCategoryBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) { res.status(404).json({ success: false, message: 'Category not found' }); return; }
    res.json({ success: true, data: category });
  } catch (err) { next(err); }
};
