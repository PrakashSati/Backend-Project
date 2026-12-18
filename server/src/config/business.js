// ─────────────────────────────────────────────────────────────────────────────
// BUSINESS CONFIG — the single source of truth for entity/legal/contact details.
//
// Entity/legal fields below are VERIFIED from official documents (Certificate of
// Incorporation, DPIIT recognition, Udyam/MSME registration). The only pending
// item is the 15-digit GSTIN (needs the GST REG-06 certificate).
// ─────────────────────────────────────────────────────────────────────────────

export const business = {
 brand: 'Arogya Bachat',
 tagline: "India's smart healthcare membership",

 // Confirmed from official documents: Certificate of Incorporation (MCA),
 // DPIIT/Startup India recognition (DIPPXXXXXX) and Udyam/MSME registration.
 legalEntity: 'Example Health Solutions Private Limited',
 dpiit: 'DIPPXXXXXX', // Startup India recognition No. (Healthcare & Lifesciences)
 incorporated: '01 Jan 2025',
 cin: 'U00000XX0000PTC000000', // Certificate of Incorporation (MCA)
 pan: 'AAAAA0000A',
 udyam: 'UDYAM-XX-00-0000000', // MSME (Micro) registration
 // ⚠️ The company IS GST-registered (per Udyam cert) but the actual 15-digit
 // GSTIN is not printed on the CoI/Udyam docs. Left blank until the GST
 // registration certificate (GST REG-06) is provided. Do NOT guess it.
 gstin: '',

 email: {
 support: 'support@arogyabachat.com',
 info: 'info@arogyabachat.com',
 },

 // Client-confirmed contact numbers. `support` is the primary line (also the
 // WhatsApp number); `sales` is the secondary line.
 phone: {
 support: '+91 90000 00001',
 sales: '+91 90000 00002',
 },

 // Single WhatsApp number used everywhere (floating button, contact page, card help).
 whatsapp: '+91 90000 00001',

 // Registered office — verified from the Certificate of Incorporation.
 offices: {
 corporate: {
 label: 'Registered Office',
 lines: ['123 Example Street, Suite 100', 'Mathura, Uttar Pradesh 281004'],
 },
 },

 // Jurisdiction per the development contract (Clause 16). The live site's own
 // pages contradict this (Noida / New Delhi) — reconcile before launch.
 jurisdiction: 'Mathura, Uttar Pradesh',

 socials: {
 youtube: 'https://youtube.com/@examplehealth',
 facebook: 'https://facebook.com/examplehealth',
 instagram: 'https://instagram.com/examplehealth',
 linkedin: 'https://linkedin.com/company/examplehealth',
 },

 // Discount card — NOT insurance. This disclaimer is legally required.
 notInsuranceDisclaimer:
 'Arogya Bachat is a discount membership programme, not an insurance product. ' +
 'It does not provide insurance coverage, reimbursement, or claims.',
};

// GST treatment — prices are stored GST-INCLUSIVE (matches the pricing table the
// customer sees and the ₹17,700 all-inclusive figure in the dev contract).
export const gst = {
 ratePercent: 18,
 inclusive: true,
 // Split a GST-inclusive amount (in paise) into base + tax components.
 splitInclusive(totalPaise) {
 const base = Math.round(totalPaise / (1 + this.ratePercent / 100));
 return { basePaise: base, taxPaise: totalPaise - base };
 },
};

export const PHYSICAL_CARD_FEE_PAISE = 5000; // ₹50, per the live pricing note

export default business;
