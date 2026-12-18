import mongoose from 'mongoose';

// A single purchase attempt — the financial source of truth. The amount is
// computed on the SERVER and snapshotted here; the client never sends a price.
const familyMemberSnapshot = new mongoose.Schema(
  {
    name: String,
    relation: String,
    dob: Date,
    gender: String,
  },
  { _id: false }
);

// Guest-checkout snapshot: contact + KYC captured BEFORE login/account creation.
// On successful payment this is promoted into a real Member (see order.controller
// promoteGuestToMember). Nothing here is trusted for pricing.
const guestSnapshot = new mongoose.Schema(
  {
    name: String,
    email: { type: String, lowercase: true, trim: true },
    mobile: String,
    kyc: {
      fullName: String,
      dob: Date,
      gender: String,
      address: String,
      city: String,
      state: String,
      pincode: String,
      aadhaar: String,
      // Legacy (older orders may still carry these) — no longer collected.
      idType: String,
      idNumber: String,
      docImage: String,
    },
    // How the guest heard about us (+ agent reference code when referred).
    source: {
      heardFrom: String,
      agentCode: String,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    // Optional: a guest order has no member until the payment succeeds, at which
    // point the `guest` snapshot below is promoted into a real Member.
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', index: true },
    guest: { type: guestSnapshot, default: undefined },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },

    // Snapshot at purchase time — a later admin price edit never rewrites history.
    planKey: String,
    planName: String,
    planValidityDays: { type: Number, default: 365 },
    memberCap: Number,
    basePaise: Number, // GST-exclusive component
    taxPaise: Number, // GST component
    physicalCardFeePaise: { type: Number, default: 0 },
    totalPaise: { type: Number, required: true },

    physicalCard: { type: Boolean, default: false },
    familyMembers: [familyMemberSnapshot],

    status: {
      type: String,
      enum: ['created', 'pending', 'paid', 'failed', 'refunded'],
      default: 'created',
      index: true,
    },

    gateway: { type: String, enum: ['razorpay', 'mock', 'cash'], default: 'mock' },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String, index: true },
    razorpaySignature: String,

    paidAt: Date,
    failedAt: Date,
    refundedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
