import mongoose from 'mongoose';

// Each specialty a partner offers, with its OWN discount — full transparency so
// members can see exactly what they get for every service.
const partnerServiceSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },      // e.g. "Cardiology (OPD)"
    discount: { type: String, trim: true },  // e.g. "35% off", "Free consultation"
  },
  { _id: false }
);

// Healthcare partner in the discount network. The old site hardcoded 169 of
// these in HTML with no address or discount %; here they are real, searchable data.
const partnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true },
    owner: { type: String, trim: true },
    city: { type: String, required: true, trim: true, index: true },
    state: { type: String, trim: true, default: '' },
    address: { type: String, trim: true },
    // Per-specialty discounts (source of truth). `specialties` (names only) is
    // kept in sync for the text index + card chips + backward compatibility.
    services: { type: [partnerServiceSchema], default: [] },
    specialties: [{ type: String, trim: true }],
    images: { type: [String], default: [] }, // uploaded photo filenames
    contact: { type: String, trim: true },
    discountText: { type: String, trim: true }, // optional headline badge for the card
    addOns: { type: String, trim: true },
    active: { type: Boolean, default: true, index: true },
    // Pre-added partners a deal is in progress with — shown with a "Coming soon"
    // badge until the tie-up is live (admin then unticks this).
    comingSoon: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Text index powers /network search across name + specialties + city.
partnerSchema.index({ name: 'text', specialties: 'text', city: 'text' });

partnerSchema.methods.toPublic = function () {
  return {
    id: this._id,
    name: this.name,
    slug: this.slug,
    owner: this.owner,
    city: this.city,
    state: this.state,
    address: this.address,
    specialties: this.specialties,
    services: (this.services || []).map((s) => ({ name: s.name, discount: s.discount })),
    images: (this.images || []).map((f) => `/api/v1/partners/images/${f}`),
    contact: this.contact,
    discountText: this.discountText,
    addOns: this.addOns,
    active: this.active,
    comingSoon: this.comingSoon,
  };
};

export default mongoose.model('Partner', partnerSchema);
