import { useEffect, useState } from 'react';
import { apiGet } from './api.js';

// Business config (footer, contact, disclaimer) fetched once and cached.
let cache = null;
const fallback = {
  brand: 'Arogya Bachat',
  tagline: "India's smart healthcare membership",
  legalEntity: 'Example Health Solutions Private Limited',
  dpiit: 'DIPPXXXXXX',
  gstin: '',
  email: { support: 'support@arogyabachat.com', info: 'info@arogyabachat.com' },
  phone: { support: '+91 90000 00001', sales: '+91 90000 00002' },
  whatsapp: '+91 90000 00001',
  offices: {
    corporate: {
      label: 'Registered Office',
      lines: ['S-13, 3rd Floor, Example Tower', 'Near New Bus Stand, Mathura, Uttar Pradesh 281001'],
    },
  },
  socials: {},
  notInsuranceDisclaimer:
    'Arogya Bachat is a discount membership programme, not an insurance product. It does not provide insurance coverage, reimbursement, or claims.',
  paymentGateway: 'mock',
};

export function useConfig() {
  const [config, setConfig] = useState(cache || fallback);
  useEffect(() => {
    if (cache) return;
    apiGet('/config')
      .then((d) => { cache = d; setConfig(d); })
      .catch(() => {});
  }, []);
  return config;
}
