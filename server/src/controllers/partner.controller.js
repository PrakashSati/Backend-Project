import path from 'node:path';
import fs from 'node:fs';
import multer from 'multer';
import Partner from '../models/Partner.js';
import ApiError, { asyncHandler } from '../utils/ApiError.js';

// ── Partner photos ───────────────────────────────────────────────────────────
// Stored on the server's disk (uploads/partners) and served publicly. Structured
// so it can be swapped to S3 later by changing only this block.
export const PARTNER_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'partners');
fs.mkdirSync(PARTNER_UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, PARTNER_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `p-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 6 * 1024 * 1024 }, // 6 MB each
  fileFilter: (_req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Only JPG, PNG or WEBP images are allowed'), ok);
  },
}).array('images', 8);

// Multipart middleware for the admin partner create/update routes.
export const partnerImagesUpload = (req, res, next) =>
  upload(req, res, (err) => (err ? next(ApiError.badRequest(err.message, 'UPLOAD_ERROR')) : next()));

// Deletes image files that are no longer referenced (called on update/remove).
export function removePartnerImageFiles(filenames = []) {
  filenames.forEach((f) =>
    fs.promises.unlink(path.resolve(PARTNER_UPLOAD_DIR, path.basename(f))).catch(() => {})
  );
}

// GET /partners/images/:filename — public image stream.
export const servePartnerImage = asyncHandler(async (req, res) => {
  const file = path.resolve(PARTNER_UPLOAD_DIR, path.basename(req.params.filename));
  if (!fs.existsSync(file)) throw ApiError.notFound('Image not found');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(file);
});

// GET /partners — public, searchable & filterable network directory
export const listPartners = asyncHandler(async (req, res) => {
  const { q, city, specialty, page = 1, limit = 12 } = req.query;
  const filter = { active: true };

  if (city) filter.city = new RegExp(`^${escapeRegex(city)}$`, 'i');
  if (specialty) filter.specialties = new RegExp(escapeRegex(specialty), 'i');
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { specialties: rx }, { city: rx }, { owner: rx }];
  }

  const perPage = Math.min(Number(limit) || 12, 48);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * perPage;

  const [items, total] = await Promise.all([
    Partner.find(filter).sort({ name: 1 }).skip(skip).limit(perPage),
    Partner.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      partners: items.map((p) => p.toPublic()),
      total,
      page: Number(page),
      pages: Math.ceil(total / perPage),
    },
  });
});

// GET /partners/facets — city list + counts for the filter UI
export const partnerFacets = asyncHandler(async (_req, res) => {
  const [cities, total] = await Promise.all([
    Partner.aggregate([
      { $match: { active: true } },
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Partner.countDocuments({ active: true }),
  ]);
  res.json({
    success: true,
    data: { total, cities: cities.map((c) => ({ city: c._id, count: c.count })) },
  });
});

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
