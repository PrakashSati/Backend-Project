import path from 'node:path';
import fs from 'node:fs';
import multer from 'multer';
import { z } from 'zod';
import Leader from '../models/Leader.js';
import ApiError, { asyncHandler } from '../utils/ApiError.js';

// ── Leader photos (server disk, served publicly) ─────────────────────────────
export const LEADER_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'leaders');
fs.mkdirSync(LEADER_UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, LEADER_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `l-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Only JPG, PNG or WEBP images are allowed'), ok);
  },
}).single('image');

export const leaderImageUpload = (req, res, next) =>
  upload(req, res, (err) => (err ? next(ApiError.badRequest(err.message, 'UPLOAD_ERROR')) : next()));

const removeFile = (f) =>
  f && fs.promises.unlink(path.resolve(LEADER_UPLOAD_DIR, path.basename(f))).catch(() => {});

// GET /leaders/images/:filename — public.
export const serveLeaderImage = asyncHandler(async (req, res) => {
  const file = path.resolve(LEADER_UPLOAD_DIR, path.basename(req.params.filename));
  if (!fs.existsSync(file)) throw ApiError.notFound('Image not found');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(file);
});

// GET /leaders — public list of active leaders (for the About page).
export const listLeaders = asyncHandler(async (_req, res) => {
  const leaders = await Leader.find({ active: true }).sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: { leaders: leaders.map((l) => l.toPublic()) } });
});

// ── Admin ────────────────────────────────────────────────────────────────────
export const listAllLeaders = asyncHandler(async (_req, res) => {
  const leaders = await Leader.find().sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: { leaders: leaders.map((l) => l.toPublic()) } });
});

const leaderInput = z.object({
  name: z.string().min(1).max(80),
  role: z.string().max(80).optional().or(z.literal('')),
  blurb: z.string().max(300).optional().or(z.literal('')),
  bio: z.string().max(3000).optional().or(z.literal('')),
  order: z.union([z.string(), z.number()]).optional(),
  active: z.union([z.boolean(), z.string()]).optional(),
  removeImage: z.union([z.boolean(), z.string()]).optional(),
});
const toBool = (v) => v === true || v === 'true';

export const createLeader = asyncHandler(async (req, res) => {
  const data = leaderInput.parse(req.body);
  const leader = await Leader.create({
    name: data.name,
    role: data.role || '',
    blurb: data.blurb || '',
    bio: data.bio || '',
    order: Number(data.order) || 0,
    active: data.active === undefined ? true : toBool(data.active),
    image: req.file ? req.file.filename : undefined,
  });
  res.status(201).json({ success: true, data: { leader: leader.toPublic() } });
});

export const updateLeader = asyncHandler(async (req, res) => {
  const data = leaderInput.partial().parse(req.body);
  const leader = await Leader.findById(req.params.id);
  if (!leader) throw ApiError.notFound('Leader not found');

  if (data.name !== undefined) leader.name = data.name;
  if (data.role !== undefined) leader.role = data.role;
  if (data.blurb !== undefined) leader.blurb = data.blurb;
  if (data.bio !== undefined) leader.bio = data.bio;
  if (data.order !== undefined) leader.order = Number(data.order) || 0;
  if (data.active !== undefined) leader.active = toBool(data.active);
  if (req.file) {
    removeFile(leader.image); // replace old photo
    leader.image = req.file.filename;
  } else if (toBool(data.removeImage)) {
    removeFile(leader.image); // clear photo → initials badge shows instead
    leader.image = '';
  }
  await leader.save();
  res.json({ success: true, data: { leader: leader.toPublic() } });
});

export const deleteLeader = asyncHandler(async (req, res) => {
  const leader = await Leader.findByIdAndDelete(req.params.id);
  if (!leader) throw ApiError.notFound('Leader not found');
  removeFile(leader.image);
  res.json({ success: true, message: 'Leader deleted' });
});
