import Plan from '../models/Plan.js';
import { asyncHandler } from '../utils/ApiError.js';

// GET /plans — public catalogue
export const listPlans = asyncHandler(async (_req, res) => {
  const plans = await Plan.find({ active: true, deletedAt: null }).sort({ order: 1 });
  res.json({ success: true, data: plans.map((p) => p.toPublic()) });
});
