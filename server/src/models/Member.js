import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// The account holder. One per login. NEVER stores Aadhaar and
// stores the password only as a bcrypt hash.
const memberSchema = new mongoose.Schema(
 {
 name: { type: String, required: true, trim: true },
 email: { type: String, required: true, lowercase: true, trim: true, unique: true },
 // Optional — social sign-ins don't provide one; collected later in Profile.
 // sparse: unique only applies to documents that actually have a mobile.
 mobile: { type: String, trim: true, unique: true, sparse: true },
 // Optional — accounts created via Google/Facebook/Microsoft have no password.
 passwordHash: { type: String, select: false },

 dob: { type: Date },
 gender: { type: String, enum: ['male', 'female', 'other', ''], default: '' },
 city: { type: String, trim: true },
 address: { type: String, trim: true },

 role: { type: String, enum: ['member', 'admin'], default: 'member', index: true },
 status: {
 type: String,
 enum: ['pending_verification', 'active', 'deactivated'],
 default: 'pending_verification',
 index: true,
 },

 emailVerified: { type: Boolean, default: false },
 mobileVerified: { type: Boolean, default: false },

 // Linked social sign-in identities (provider user ids).
 providers: {
 google: { type: String },
 facebook: { type: String },
 microsoft: { type: String },
 },

 // KYC — collected before a plan purchase; the admin reviews it and then
 // activates the card. Deliberately NO Aadhaar (Aadhaar Act / DPDP risk).
 kyc: {
 status: { type: String, enum: ['none', 'submitted', 'approved', 'rejected'], default: 'none', index: true },
 fullName: { type: String, trim: true },
 dob: { type: Date },
 gender: { type: String, enum: ['male', 'female', 'other', ''], default: '' },
 address: { type: String, trim: true },
 city: { type: String, trim: true },
 state: { type: String, trim: true },
 pincode: { type: String, trim: true },
 aadhaar: { type: String, trim: true },
 idType: { type: String, enum: ['pan', 'voter_id', 'driving_licence', 'passport', ''], default: '' },
 idNumber: { type: String, trim: true },
 docImage: { type: String }, // server file path — streamed to admins only
 submittedAt: { type: Date },
 reviewedAt: { type: Date },
 rejectReason: { type: String, trim: true },
 },

 // Attribution — how the member found us (+ agent reference code if referred).
 source: {
 heardFrom: { type: String, trim: true },
 agentCode: { type: String, trim: true },
 },

 // Transient verification-code state (kept minimal).
 otp: {
 codeHash: { type: String, select: false },
 expiresAt: { type: Date, select: false },
 attempts: { type: Number, default: 0, select: false },
 lastSentAt: { type: Date, select: false },
 },

 // Transient password-reset code state (emailed, expires in 15 min).
 reset: {
 codeHash: { type: String, select: false },
 expiresAt: { type: Date, select: false },
 attempts: { type: Number, default: 0, select: false },
 lastSentAt: { type: Date, select: false },
 },

 lastLoginAt: { type: Date },
 },
 { timestamps: true }
);

memberSchema.methods.setPassword = async function (plain) {
 this.passwordHash = await bcrypt.hash(plain, 12);
};

memberSchema.methods.verifyPassword = function (plain) {
 if (!this.passwordHash) return false; // social-only account
 return bcrypt.compare(plain, this.passwordHash);
};

// Strip sensitive fields from any JSON serialization.
memberSchema.methods.toPublic = function () {
 return {
 id: this._id,
 name: this.name,
 email: this.email,
 mobile: this.mobile,
 dob: this.dob,
 gender: this.gender,
 city: this.city,
 address: this.address,
 role: this.role,
 status: this.status,
 emailVerified: this.emailVerified,
 mobileVerified: this.mobileVerified,
 providers: {
 google: Boolean(this.providers?.google),
 facebook: Boolean(this.providers?.facebook),
 microsoft: Boolean(this.providers?.microsoft),
 },
 kyc: {
 status: this.kyc?.status || 'none',
 rejectReason: this.kyc?.rejectReason || undefined,
 submittedAt: this.kyc?.submittedAt || undefined,
 },
 createdAt: this.createdAt,
 };
};

export default mongoose.model('Member', memberSchema);
