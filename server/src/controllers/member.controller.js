import { z } from 'zod';
import Membership from '../models/Membership.js';
import Order from '../models/Order.js';
import ApiError, { asyncHandler } from '../utils/ApiError.js';

const profileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  dob: z.string().optional(),
  gender: z.enum(['male', 'female', 'other', '']).optional(),
  city: z.string().max(60).optional(),
  address: z.string().max(200).optional(),
});

// GET /account/overview — dashboard payload (membership + latest order summary)
export const overview = asyncHandler(async (req, res) => {
  const membership = await Membership.findOne({ member: req.member._id }).sort({ createdAt: -1 });
  const orders = await Order.find({ member: req.member._id }).sort({ createdAt: -1 }).limit(5);

  res.json({
    success: true,
    data: {
      member: req.member.toPublic(),
      membership: membership
        ? {
            id: membership._id,
            planName: membership.planName,
            status: membership.effectiveStatus(),
            validThru: membership.validThru,
            memberCap: membership.memberCap,
            coveredCount: 1 + (membership.familyMembers?.length || 0),
            familyMembers: membership.familyMembers,
          }
        : null,
      recentOrders: orders.map((o) => ({
        id: o._id,
        planName: o.planName,
        totalRupees: o.totalPaise / 100,
        status: o.status,
        createdAt: o.createdAt,
      })),
    },
  });
});

// PATCH /account/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const data = profileSchema.parse(req.body);
  Object.assign(req.member, { ...data, dob: data.dob ? new Date(data.dob) : req.member.dob });
  await req.member.save();
  res.json({ success: true, message: 'Profile updated', data: { member: req.member.toPublic() } });
});

// GET /account/family
export const getFamily = asyncHandler(async (req, res) => {
  const membership = await Membership.findOne({ member: req.member._id }).sort({ createdAt: -1 });
  res.json({
    success: true,
    data: {
      memberCap: membership?.memberCap || 0,
      familyMembers: membership?.familyMembers || [],
    },
  });
});

const familyItemSchema = z.object({
  name: z.string().min(1).max(80),
  relation: z.string().min(1).max(30),
  dob: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
});

// POST /account/family — add a covered member (enforces the plan cap)
export const addFamily = asyncHandler(async (req, res) => {
  const item = familyItemSchema.parse(req.body);
  const membership = await Membership.findOne({ member: req.member._id }).sort({ createdAt: -1 });
  if (!membership) throw ApiError.badRequest('You need an active membership first', 'NO_MEMBERSHIP');

  const covered = 1 + membership.familyMembers.length;
  if (covered >= membership.memberCap) {
    throw ApiError.badRequest(
      `Your ${membership.planName} covers up to ${membership.memberCap} members. Upgrade to add more.`,
      'CAP_EXCEEDED'
    );
  }

  membership.familyMembers.push({ ...item, dob: item.dob ? new Date(item.dob) : undefined });
  await membership.save();
  res.status(201).json({ success: true, message: 'Family member added', data: { familyMembers: membership.familyMembers } });
});

// DELETE /account/family/:memberId
export const removeFamily = asyncHandler(async (req, res) => {
  const membership = await Membership.findOne({ member: req.member._id }).sort({ createdAt: -1 });
  if (!membership) throw ApiError.notFound('No membership');
  const before = membership.familyMembers.length;
  membership.familyMembers = membership.familyMembers.filter((f) => String(f._id) !== req.params.memberId);
  if (membership.familyMembers.length === before) throw ApiError.notFound('Family member not found');
  await membership.save();
  res.json({ success: true, message: 'Removed', data: { familyMembers: membership.familyMembers } });
});

// GET /account/orders
export const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ member: req.member._id }).sort({ createdAt: -1 });
  res.json({
    success: true,
    data: orders.map((o) => ({
      id: o._id,
      planName: o.planName,
      basePaise: o.basePaise,
      taxPaise: o.taxPaise,
      physicalCardFeePaise: o.physicalCardFeePaise,
      totalRupees: o.totalPaise / 100,
      status: o.status,
      physicalCard: o.physicalCard,
      createdAt: o.createdAt,
      paidAt: o.paidAt,
    })),
  });
});
