// Two-tier plan catalogue (client decision: Silver & Gold only). This aligns
// with the old site's own FAQ, which described a two-card product. Gold is the
// premium "everything" tier; Silver is the entry family plan.
//
// Prices are GST-INCLUSIVE, in rupees (converted to paise on seed).

export const PLANS = [
  {
    key: 'silver',
    name: 'Silver Family',
    tagline: 'Essential cover for a small family',
    priceRupees: 649,
    memberCap: 4,
    validityDays: 365,
    order: 1,
    highlight: false,
    features: [
      'OPD & IPD discounts up to 50%',
      'Covers up to 4 family members',
      'Pathology, diagnostics & pharmacy',
      'Free ambulance assistance',
      'Dental & physiotherapy',
      'Preventive health screenings',
    ],
  },
  {
    key: 'gold',
    name: 'Gold Family',
    tagline: 'Complete wellness for the whole family',
    priceRupees: 999,
    memberCap: 8,
    validityDays: 365,
    order: 2,
    highlight: true, // best value / most popular
    features: [
      'Everything in Silver',
      'Covers up to 8 family members',
      'Skin & hair treatments',
      'Dedicated priority helpline',
    ],
  },
];
