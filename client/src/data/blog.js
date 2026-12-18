// India-relevant, hotlinkable stock (Pexels, free licence) — South-Asian
// doctors, patients and clinics, since our audience is Indian families.
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1000`;

// India-focused blog content for Arogya Bachat. Written for Indian families
// weighing everyday healthcare costs, OPD gaps and discount memberships.
// Blocks: { type: 'p' | 'h2' | 'ul', text | items }.
export const BLOG_POSTS = [
  {
    slug: 'why-indian-families-need-a-health-discount-card',
    title: 'Why Every Indian Family Needs a Health Discount Card in 2026',
    excerpt:
      'Health insurance covers hospital bills — but not the doctor visits, tests and medicines your family pays for every month. Here’s how a discount card fills that gap.',
    date: '2026-07-28',
    author: 'Team Arogya Bachat',
    readMins: 5,
    tag: 'Family Health',
    image: px(7579830),
    content: [
      { type: 'p', text: 'For most Indian families, the biggest health expense isn’t a single hospital stay — it’s the steady drip of everyday costs. A ₹500 doctor consultation here, a ₹800 blood test there, ₹1,200 of monthly medicines for a parent. Over a year, these “small” bills quietly add up to far more than an insurance premium.' },
      { type: 'p', text: 'And here’s the catch: regular health insurance almost never pays for any of it. Insurance is built for hospitalisation (IPD). The OPD side — consultations, diagnostics, pharmacy, dental — comes straight out of your pocket.' },
      { type: 'h2', text: 'The OPD gap most families don’t notice' },
      { type: 'p', text: 'Ask any family in a Tier-2 or Tier-3 city and you’ll hear the same story: the insurance card sits unused for years, while real money goes out every month on visits and tests that “aren’t covered.” That gap is exactly where a health discount membership helps.' },
      { type: 'ul', items: [
        'Up to 50% off at partner hospitals, labs and pharmacies',
        'OPD consultations at any MBBS doctor — with instant reimbursement',
        'Discounts that apply the moment you show your card — no claims, no waiting',
      ] },
      { type: 'h2', text: 'Discount card ≠ insurance — and that’s the point' },
      { type: 'p', text: 'A discount membership isn’t trying to replace your insurance; it covers what insurance ignores. Keep your policy for the big, rare hospital bills. Use a card like Arogya Bachat for the frequent, everyday spending that actually drains a household budget.' },
      { type: 'p', text: 'For a fixed annual fee starting at ₹999, a family gets predictable savings on the healthcare they already use — no paperwork, no reimbursement delays, no fine print about “sum insured.” In a year where every rupee counts, that’s the kind of simple, honest saving Indian families are looking for.' },
    ],
  },
  {
    slug: 'opd-vs-ipd-what-insurance-doesnt-cover',
    title: 'OPD vs IPD: What Your Health Insurance Quietly Leaves Out',
    excerpt:
      'Two small letters decide whether your bill is paid or not. Understanding OPD and IPD is the fastest way to stop overpaying for routine care.',
    date: '2026-07-20',
    author: 'Team Arogya Bachat',
    readMins: 4,
    tag: 'Insurance 101',
    image: px(7578797),
    content: [
      { type: 'p', text: 'If you’ve ever been told “sorry, this isn’t covered,” at a clinic, you’ve met the OPD–IPD divide. It’s one of the most misunderstood things in Indian healthcare — and understanding it can save your family thousands every year.' },
      { type: 'h2', text: 'IPD — In-Patient Department' },
      { type: 'p', text: 'IPD is what happens when you’re admitted to a hospital for 24 hours or more: surgery, a serious illness, an accident. This is what standard health insurance is designed for, and rightly so — these bills can run into lakhs.' },
      { type: 'h2', text: 'OPD — Out-Patient Department' },
      { type: 'p', text: 'OPD is everything you do without being admitted: doctor consultations, blood tests and scans, medicines from the pharmacy, dental check-ups, physiotherapy. It’s the healthcare families use most often — and the part most policies don’t pay for, or pay for only through expensive add-on riders.' },
      { type: 'ul', items: [
        'A single family of four can easily spend ₹15,000–₹30,000 a year on OPD',
        'Most of that is invisible — spread across many small bills',
        'Insurance typically reimburses little to none of it',
      ] },
      { type: 'h2', text: 'How to plug the OPD gap' },
      { type: 'p', text: 'The smart move is to pair two things: keep insurance for IPD emergencies, and add a low-cost discount membership for OPD. With Arogya Bachat, you get up to 50% off consultations, diagnostics and pharmacy at partner facilities, plus OPD at any MBBS doctor with instant reimbursement — the exact spending your policy leaves out.' },
    ],
  },
  {
    slug: '5-ways-indian-families-overpay-on-healthcare',
    title: '5 Ways Indian Families Overpay on Healthcare — And How to Fix Each',
    excerpt:
      'From branded medicines to skipped preventive checks, here are five common money leaks in the average Indian household — and simple fixes for each.',
    date: '2026-07-12',
    author: 'Team Arogya Bachat',
    readMins: 6,
    tag: 'Money & Savings',
    image: px(15277947),
    content: [
      { type: 'p', text: 'Healthcare in India isn’t always expensive because it has to be — often it’s expensive because of small habits. Fix these five and a typical family can save meaningfully every year.' },
      { type: 'h2', text: '1. Paying full price for diagnostics' },
      { type: 'p', text: 'The same blood test can cost very differently across labs. Partner-network pricing and membership discounts routinely cut 30–50% off pathology and imaging — money most families simply never ask for.' },
      { type: 'h2', text: '2. Branded medicines when generics exist' },
      { type: 'p', text: 'Generic medicines contain the same active ingredients as branded ones at a fraction of the price. Ask your doctor or pharmacist for the generic equivalent, and use pharmacy discounts on top.' },
      { type: 'h2', text: '3. Skipping preventive check-ups' },
      { type: 'p', text: 'An annual health screening feels like an expense until it catches something early. Preventive care is almost always cheaper than treatment — and many memberships include discounted or free screenings.' },
      { type: 'h2', text: '4. Not knowing OPD discounts exist' },
      { type: 'p', text: 'Because insurance rarely covers OPD, families assume there’s no way to save on it. There is — discount memberships apply savings at the counter on the visits and tests you already pay for.' },
      { type: 'h2', text: '5. Paying, then chasing reimbursements' },
      { type: 'p', text: 'Claims and reimbursements cost time and stress. A discount that applies instantly — no forms, no follow-ups — is simpler and, over a year, kinder to your wallet.' },
      { type: 'p', text: 'A single Arogya Bachat membership tackles all five at once: up to 50% off across partner labs, pharmacies and clinics, instant savings with no paperwork, and OPD reimbursement at any MBBS doctor.' },
    ],
  },
  {
    slug: 'discount-membership-vs-health-insurance',
    title: 'Discount Membership vs Health Insurance: What Does Your Family Actually Need?',
    excerpt:
      'They’re not rivals — they’re teammates. Here’s a clear, no-jargon guide to when each one helps, so you don’t overpay or under-protect your family.',
    date: '2026-07-04',
    author: 'Team Arogya Bachat',
    readMins: 5,
    tag: 'Buyer’s Guide',
    image: px(6129444),
    content: [
      { type: 'p', text: 'One of the most common questions we hear from Indian families is: “If I already have insurance, do I need a discount card too?” The honest answer: they solve different problems, and most families are best served by both.' },
      { type: 'h2', text: 'What insurance is great at' },
      { type: 'p', text: 'Health insurance is built for the rare, expensive, unpredictable event — a surgery, a long hospital stay, an accident. When a bill could be ₹2–₹10 lakh, insurance is exactly what you want. Keep it.' },
      { type: 'h2', text: 'What a discount membership is great at' },
      { type: 'p', text: 'A discount membership is built for the frequent, predictable, everyday spending — consultations, tests, medicines, dental, screenings. These bills are smaller individually but add up fast, and insurance usually won’t touch them.' },
      { type: 'ul', items: [
        'Insurance → big, rare hospital bills (IPD)',
        'Discount membership → everyday OPD spending',
        'Together → your family is covered end-to-end',
      ] },
      { type: 'h2', text: 'The bottom line for Indian families' },
      { type: 'p', text: 'Think of insurance as protection against disaster, and a discount card as savings on daily life. At ₹999–₹1,499 a year, an Arogya Bachat membership pays for itself within a few visits — and unlike insurance, there’s no claim to file, no waiting period, and no “not covered.” You just show your card and save.' },
    ],
  },
];

export const getPost = (slug) => BLOG_POSTS.find((p) => p.slug === slug);
