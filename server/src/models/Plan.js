import mongoose from 'mongoose';

// Membership plan catalogue — admin-managed (A1), never hardcoded.
// Prices are stored in PAISE, GST-inclusive.
const planSchema = new mongoose.Schema(
 {
 key: { type: String, required: true, unique: true, lowercase: true }, // bronze/silver/gold/platinum
 name: { type: String, required: true, trim: true },
 tagline: { type: String, trim: true },

 pricePaise: { type: Number, required: true, min: 0 }, // GST-inclusive
 validityDays: { type: Number, default: 365 },
 memberCap: { type: Number, required: true, min: 1 }, // total covered incl. primary

 features: [{ type: String }],
 highlight: { type: Boolean, default: false }, // "Most popular"
 order: { type: Number, default: 0 },
 active: { type: Boolean, default: true, index: true },
 deletedAt: { type: Date, default: null },
 },
 { timestamps: true }
);

planSchema.methods.toPublic = function () {
 return {
 id: this._id,
 key: this.key,
 name: this.name,
 tagline: this.tagline,
 pricePaise: this.pricePaise,
 priceRupees: this.pricePaise / 100,
 validityDays: this.validityDays,
 memberCap: this.memberCap,
 features: this.features,
 highlight: this.highlight,
 order: this.order,
 active: this.active,
 };
};

export default mongoose.model('Plan', planSchema);
