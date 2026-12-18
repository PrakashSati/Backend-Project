import mongoose from 'mongoose';

// An active entitlement, created when an Order is paid. Owns exactly one Card.
const familyMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    relation: { type: String, required: true },
    dob: Date,
    gender: String,
  },
  { _id: true }
);

const membershipSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
    planKey: String,
    planName: String,
    memberCap: Number,

    startDate: { type: Date, default: Date.now },
    validThru: { type: Date, required: true, index: true },

    status: {
      type: String,
      enum: ['pending_activation', 'active', 'expired', 'suspended', 'cancelled'],
      default: 'active',
      index: true,
    },

    familyMembers: [familyMemberSchema],
  },
  { timestamps: true }
);

// Effective status accounts for expiry without a cron job: a membership past its
// validThru verifies EXPIRED even if the stored status still says 'active'.
// New memberships start as pending_activation until the admin verifies the
// member's KYC and activates the card.
membershipSchema.methods.effectiveStatus = function () {
  if (this.status === 'suspended' || this.status === 'cancelled') return this.status;
  if (this.status === 'pending_activation') return 'pending';
  if (this.validThru && this.validThru.getTime() < Date.now()) return 'expired';
  return this.status;
};

export default mongoose.model('Membership', membershipSchema);
