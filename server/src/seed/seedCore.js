// Idempotent seed logic, assuming the DB is already connected. Used by both the
// CLI seed (npm run seed) and the server's auto-seed-on-empty at boot.
import Plan from '../models/Plan.js';
import Member from '../models/Member.js';
import Partner from '../models/Partner.js';
import Leader from '../models/Leader.js';
import env from '../config/env.js';
import { PLANS } from './plans.seed.js';
import { PARTNERS } from './partners.seed.js';
import { slugify } from '../utils/ids.js';

export async function seedPlans() {
  const keys = PLANS.map((p) => p.key);
  for (const p of PLANS) {
    await Plan.findOneAndUpdate(
      { key: p.key },
      {
        key: p.key,
        name: p.name,
        tagline: p.tagline,
        pricePaise: Math.round(p.priceRupees * 100),
        memberCap: p.memberCap,
        validityDays: p.validityDays,
        features: p.features,
        highlight: p.highlight,
        order: p.order,
        active: true,
        deletedAt: null,
      },
      { upsert: true, new: true }
    );
  }
  // Retire any plan no longer in the catalogue (soft-delete — keeps historical
  // orders/invoices intact per the data-model rules).
  await Plan.updateMany(
    { key: { $nin: keys }, deletedAt: null },
    { active: false, deletedAt: new Date() }
  );
  return PLANS.length;
}

export async function seedAdmin() {
  let admin = await Member.findOne({ email: env.seedAdmin.email });
  if (!admin) {
    admin = new Member({
      name: env.seedAdmin.name,
      email: env.seedAdmin.email,
      mobile: '9999999999',
      role: 'admin',
      status: 'active',
      mobileVerified: true,
    });
    await admin.setPassword(env.seedAdmin.password);
    await admin.save();
    return { created: true };
  }
  return { created: false };
}

export async function seedPartners() {
  for (const p of PARTNERS) {
    const slug = `${slugify(p.name)}-${slugify(p.city)}`;
    await Partner.findOneAndUpdate({ slug }, { ...p, slug, active: true }, { upsert: true, new: true });
  }
  return PARTNERS.length;
}

export async function seedAll({ log = false } = {}) {
  const plans = await seedPlans();
  const admin = await seedAdmin();
  const partners = await seedPartners();
  if (log) {
    console.log(`✓ ${plans} plans, ${partners} partners seeded`);
    console.log(admin.created ? `✓ admin created → ${env.seedAdmin.email} / ${env.seedAdmin.password}` : `✓ admin exists → ${env.seedAdmin.email}`);
  }
  return { plans, partners, admin };
}

// Default leadership shown on About — seeded ONCE so the admin can edit them
// (add photos etc.). Never overwrites once the collection has entries.
const DEFAULT_LEADERS = [
  {
    name: 'Rahul Verma', role: 'Director', order: 0,
    blurb: 'Drives partnerships and the growth of our healthcare network.',
    bio: 'Rahul Verma leads partnerships and network expansion at Arogya Bachat, bringing hospitals, diagnostic labs, pharmacies and clinics across India onto one transparent membership. He is driven by a simple belief — that quality healthcare should be affordable for every Indian family through genuine, honest discounts rather than complicated insurance claims.',
  },
  {
    name: 'Anjali Gupta', role: 'Director', order: 1,
    blurb: 'Leads operations, member experience and service quality.',
    bio: 'Anjali Gupta oversees day-to-day operations and member experience at Arogya Bachat, making sure every member gets instant card activation, clear support and real savings at the counter. She champions transparency and service quality across the partner network, so families always know exactly what they are getting.',
  },
];

export async function seedLeaders() {
  if ((await Leader.countDocuments()) > 0) return 0;
  await Leader.insertMany(DEFAULT_LEADERS.map((l) => ({ ...l, active: true })));
  return DEFAULT_LEADERS.length;
}

// Runs the seed only if the DB looks empty (used at server boot).
export async function seedIfEmpty() {
  const planCount = await Plan.countDocuments();
  if (planCount === 0) {
    console.log('🌱 Empty database — seeding plans, admin, and partners…');
    await seedAll({ log: true });
  }
  // Leaders seed independently (the live DB already has plans, so the block
  // above won't run there — but leadership still needs its one-time seed).
  const n = await seedLeaders();
  if (n) console.log(`🌱 Seeded ${n} default leaders`);
}
