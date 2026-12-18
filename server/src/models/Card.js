import mongoose from 'mongoose';

// The issued membership card (1:1 with Membership). Carries NO sensitive PII —
// name, plan, validity, and an OPAQUE verification token only. A screenshot of
// the card leaks nothing.
const cardSchema = new mongoose.Schema(
 {
 membership: { type: mongoose.Schema.Types.ObjectId, ref: 'Membership', required: true, unique: true },
 member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true, index: true },

 // Human-readable, non-sequential, non-guessable, e.g. AB-2026-7K9QXY
 cardId: { type: String, required: true, unique: true, index: true },

 // Opaque token backing the public /verify/{token} page. NOT derivable from
 // cardId or member id; rate-limited; rotates on suspension.
 verifyToken: { type: String, required: true, unique: true, index: true },

 holderName: String,
 planName: String,
 validThru: Date,
 coveredCount: Number,

 // Chosen visual theme (see client/src/data/cardDesigns.js).
 design: { type: String, default: 'emerald' },

 issuedAt: { type: Date, default: Date.now },
 },
 { timestamps: true }
);

export default mongoose.model('Card', cardSchema);
