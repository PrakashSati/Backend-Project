import mongoose from 'mongoose';

// A leadership / team member shown on the About page. Fully admin-managed
// (name, role, short card blurb, full profile bio, photo, order).
const leaderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, trim: true },      // e.g. "Director"
    blurb: { type: String, trim: true },     // short line on the card
    bio: { type: String, trim: true },       // full profile (modal)
    image: { type: String },                 // uploaded photo filename
    order: { type: Number, default: 0, index: true },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

leaderSchema.methods.toPublic = function () {
  return {
    id: this._id,
    name: this.name,
    role: this.role,
    blurb: this.blurb,
    bio: this.bio,
    image: this.image ? `/api/v1/leaders/images/${this.image}` : null,
    order: this.order,
    active: this.active,
  };
};

export default mongoose.model('Leader', leaderSchema);
