import { useEffect, useState } from 'react';
import { apiGet } from './api.js';

// Lowest current plan price (₹), fetched once and cached. Keeps marketing copy
// like "Plans from ₹X/year" in sync with the real catalogue instead of a
// hardcoded number.
let cache = null;
export function useMinPlanPrice(fallback = 999) {
  const [price, setPrice] = useState(cache ?? fallback);
  useEffect(() => {
    if (cache != null) return;
    apiGet('/plans')
      .then((plans) => {
        const list = Array.isArray(plans) ? plans : plans?.plans || [];
        const prices = list
          .map((p) => (p.priceRupees != null ? p.priceRupees : p.pricePaise != null ? p.pricePaise / 100 : null))
          .filter((n) => typeof n === 'number' && n > 0);
        if (prices.length) { cache = Math.min(...prices); setPrice(cache); }
      })
      .catch(() => {});
  }, []);
  return price;
}
