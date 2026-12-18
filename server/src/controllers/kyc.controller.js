import path from 'node:path';
import fs from 'node:fs';
import { z } from 'zod';
import multer from 'multer';
import Member from '../models/Member.js';
import ApiError, { asyncHandler } from '../utils/ApiError.js';
import { audit } from '../models/AuditLog.js';

// ─────────────────────────────────────────────────────────────────────────────
// KYC — collected before a plan purchase; reviewed by the admin, who then
// activates the card. Deliberately NO Aadhaar (Aadhaar Act / DPDP risk):
// accepted IDs are PAN, Voter ID, Driving Licence and Passport.
// ─────────────────────────────────────────────────────────────────────────────

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'kyc');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const FILE_LIMITS = { fileSize: 5 * 1024 * 1024 }; // 5 MB
const imageFilter = (_req, file, cb) => {
  const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
  cb(ok ? null : new Error('Only JPG, PNG or WEBP images are allowed'), ok);
};

// Logged-in member upload — file is namespaced by the member id.
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `${req.member._id}-${Date.now()}${ext}`);
  },
});

// Guest-checkout upload — no member yet, so name the file with a random token.
const guestStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `guest-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const upload = multer({ storage, limits: FILE_LIMITS, fileFilter: imageFilter }).single('document');
const guestUpload = multer({ storage: guestStorage, limits: FILE_LIMITS, fileFilter: imageFilter }).single('document');

// Multer middleware with its errors normalised into our API error shape.
export const kycUpload = (req, res, next) =>
  upload(req, res, (err) => (err ? next(ApiError.badRequest(err.message, 'UPLOAD_ERROR')) : next()));

// Same, for the public guest-checkout route (no authentication).
export const guestKycUpload = (req, res, next) =>
  guestUpload(req, res, (err) => (err ? next(ApiError.badRequest(err.message, 'UPLOAD_ERROR')) : next()));

const kycSchema = z.object({
  fullName: z.string().min(2).max(100),
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  // Must be a real past date and the account holder must be an adult.
  dob: z.string().refine((v) => {
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return false;
    const age = (Date.now() - d.getTime()) / 31557600000;
    return age >= 18 && age < 120;
  }, 'Enter a valid date of birth (you must be 18 or older)'),
  gender: z.enum(['male', 'female', 'other']),
  address: z.union([z.string().max(240), z.literal('')]).optional(),
  city: z.string().min(2).max(60),
  state: z.string().min(2).max(60),
  pincode: z.string().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code'),
  // ID type / number and the document photo are now optional.
  idType: z.enum(['pan', 'voter_id', 'driving_licence', 'passport', '']).optional(),
  idNumber: z.string().max(30).optional(),
});

// POST /account/kyc  (multipart: fields + `document` image)
export const submitKyc = asyncHandler(async (req, res) => {
  const data = kycSchema.parse(req.body);
  const { mobile, ...kycData } = data;

  const member = await Member.findById(req.member._id);
  if (member.kyc?.status === 'approved') {
    throw ApiError.badRequest('Your KYC is already verified', 'KYC_LOCKED');
  }

  // Save the mobile on the account — this is where the card WhatsApp is sent.
  const clash = await Member.findOne({ mobile, _id: { $ne: member._id } });
  if (clash) throw ApiError.badRequest('This mobile number is already registered to another member', 'MOBILE_TAKEN');
  member.mobile = mobile;

  // The KYC full name is the verified legal name — keep the account name in sync
  // so the membership card shows the person the KYC is for, not a stale name.
  member.name = kycData.fullName;

  // Replacing a previous upload? Remove the old file. (Document is optional now.)
  if (req.file && member.kyc?.docImage) {
    fs.promises.unlink(path.resolve(UPLOAD_DIR, path.basename(member.kyc.docImage))).catch(() => {});
  }

  member.kyc = {
    ...member.kyc,
    ...kycData,
    dob: new Date(kycData.dob),
    idType: kycData.idType || '',
    idNumber: kycData.idNumber ? kycData.idNumber.toUpperCase().replace(/\s+/g, '') : undefined,
    docImage: req.file ? req.file.filename : member.kyc?.docImage,
    status: 'submitted',
    submittedAt: new Date(),
    reviewedAt: undefined,
    rejectReason: undefined,
  };
  await member.save();

  await audit({
    actor: member._id,
    actorLabel: member.name,
    action: 'kyc.submitted',
    targetType: 'Member',
    targetId: String(member._id),
    meta: { idType: data.idType || '' },
  });

  res.json({ success: true, message: 'KYC submitted for verification', data: { member: member.toPublic() } });
});

// GET /admin/members/:id/kyc-document — streams the ID image (admin only).
export const kycDocument = asyncHandler(async (req, res) => {
  const member = await Member.findById(req.params.id);
  if (!member?.kyc?.docImage) throw ApiError.notFound('No KYC document on file');
  const file = path.resolve(UPLOAD_DIR, path.basename(member.kyc.docImage));
  if (!fs.existsSync(file)) throw ApiError.notFound('Document file missing');
  res.sendFile(file);
});
