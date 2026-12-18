import { Wallet, Users, MapPin, HeartPulse, ShieldCheck, Clock, Sparkles, Building2 } from 'lucide-react';

// Trust stats. Labels are translated in the UI via t('stats.*'); the numbers
// are shared. In production these are wired to live counts.
export const STATS = [
  { icon: Users, text: 'Thousands', suffix: '+', label: 'Families protected' },
  { icon: Building2, value: 2000, suffix: '+', label: 'Healthcare partners' },
  { icon: MapPin, value: 100, suffix: '+', label: 'Cities & towns' },
  { icon: Wallet, value: 50, suffix: '%', label: 'Average savings' },
];

// ── Steps ─────────────────────────────────────────────────────────────────
const STEP_ICONS = [Wallet, HeartPulse, Sparkles];
const STEPS_EN = [
  { title: 'Buy a plan', body: 'Pick a family plan and pay securely online. Your digital card is issued instantly.' },
  { title: 'Show your card', body: 'Present your card at any of our 2,000+ partner hospitals, labs and pharmacies.' },
  { title: 'Save up to 50%', body: 'Get instant discounts on consultations, tests, medicines and hospital bills.' },
];
const STEPS_HI = [
  { title: 'योजना खरीदें', body: 'एक फैमिली प्लान चुनें और ऑनलाइन सुरक्षित भुगतान करें। आपका डिजिटल कार्ड तुरंत जारी होता है।' },
  { title: 'अपना कार्ड दिखाएँ', body: 'हमारे 2,000+ पार्टनर अस्पतालों, लैब और फार्मेसियों में कहीं भी अपना कार्ड दिखाएँ।' },
  { title: '50% तक बचाएँ', body: 'परामर्श, जाँच, दवाइयों और अस्पताल के बिलों पर तुरंत छूट पाएँ।' },
];
const withIcons = (arr, icons) => arr.map((s, i) => ({ icon: icons[i], ...s }));
export const STEPS = withIcons(STEPS_EN, STEP_ICONS);
export const getSteps = (lang) => withIcons(lang === 'hi' ? STEPS_HI : STEPS_EN, STEP_ICONS);

// ── Pillars ───────────────────────────────────────────────────────────────
const PILLAR_ICONS = [Wallet, ShieldCheck, HeartPulse, Clock];
const PILLARS_EN = [
  { title: 'Genuinely affordable', body: 'Plans from {price}/year for the whole family. No claims, no paperwork, no waiting to be reimbursed.' },
  { title: 'No fine print', body: 'Covers pre-existing conditions at partners, all ages, OPD and IPD. Discounts apply on the spot.' },
  { title: 'Whole-family care', body: 'One card covers up to 4 members across doctors, diagnostics, dental, pharmacy and wellness.' },
  { title: 'Instant activation', body: 'Your digital membership card is issued the moment your payment succeeds — start saving today.' },
];
const PILLARS_HI = [
  { title: 'सचमुच किफ़ायती', body: 'पूरे परिवार के लिए {price}/वर्ष से योजनाएँ। कोई क्लेम नहीं, कोई कागज़ी कार्रवाई नहीं, रीइम्बर्समेंट का इंतज़ार नहीं।' },
  { title: 'कोई छिपी शर्त नहीं', body: 'पार्टनर पर पुरानी बीमारियाँ, हर उम्र, ओपीडी और आईपीडी — सब कवर। छूट मौके पर ही लागू।' },
  { title: 'पूरे परिवार की देखभाल', body: 'एक कार्ड में डॉक्टर, जाँच, डेंटल, फार्मेसी और वेलनेस तक अधिकतम 4 सदस्य कवर।' },
  { title: 'तुरंत सक्रियण', body: 'भुगतान सफल होते ही आपका डिजिटल मेम्बरशिप कार्ड जारी — आज ही बचत शुरू करें।' },
];
export const PILLARS = withIcons(PILLARS_EN, PILLAR_ICONS);
export const getPillars = (lang) => withIcons(lang === 'hi' ? PILLARS_HI : PILLARS_EN, PILLAR_ICONS);

// ── Comparison table ──────────────────────────────────────────────────────
export const COMPARISON = {
  columns: ['Arogya Bachat', 'Private Insurance', 'Govt. Scheme'],
  rows: [
    { label: 'Annual cost (family)', values: ['From ₹999', '₹8,000–₹25,000+', 'Eligibility-based'] },
    { label: 'Doctor consultations (OPD)', values: [true, 'Rarely', false] },
    { label: 'Hospital admissions (IPD)', values: [true, true, true] },
    { label: 'Pathology & diagnostic tests', values: [true, false, false] },
    { label: 'Pharmacy & medicines', values: [true, false, false] },
    { label: 'Dental, screening & preventive care', values: [true, false, false] },
    { label: 'Ambulance assistance', values: [true, false, 'Varies'] },
    { label: 'Pre-existing conditions', values: [true, 'Waiting period', 'Varies'] },
    { label: 'Usage / claim limit', values: ['No usage limit', 'Up to sum insured', 'Up to ₹5 lakh'] },
    { label: 'Instant activation, no paperwork', values: [true, false, false] },
  ],
};
const COMPARISON_HI = {
  columns: ['आरोग्य बचत', 'प्राइवेट बीमा', 'सरकारी योजना'],
  rows: [
    { label: 'वार्षिक खर्च (परिवार)', values: ['₹999 से', '₹8,000–₹25,000+', 'पात्रता आधारित'] },
    { label: 'डॉक्टर परामर्श (ओपीडी)', values: [true, 'कभी-कभार', false] },
    { label: 'अस्पताल में भर्ती (आईपीडी)', values: [true, true, true] },
    { label: 'पैथोलॉजी व जाँच', values: [true, false, false] },
    { label: 'फार्मेसी व दवाइयाँ', values: [true, false, false] },
    { label: 'डेंटल, स्क्रीनिंग व बचाव देखभाल', values: [true, false, false] },
    { label: 'एम्बुलेंस सहायता', values: [true, false, 'भिन्न'] },
    { label: 'पुरानी बीमारियाँ', values: [true, 'प्रतीक्षा अवधि', 'भिन्न'] },
    { label: 'उपयोग / क्लेम सीमा', values: ['कोई सीमा नहीं', 'बीमा राशि तक', '₹5 लाख तक'] },
    { label: 'तुरंत सक्रियण, कोई कागज़ी कार्रवाई नहीं', values: [true, false, false] },
  ],
};
export const getComparison = (lang) => (lang === 'hi' ? COMPARISON_HI : COMPARISON);
