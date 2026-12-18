import { Link } from 'react-router-dom';
import LegalPage from '@/components/legal/LegalPage';
import { useConfig } from '@/lib/useConfig';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'digital', label: 'Digital Membership Card' },
  { id: 'physical', label: 'Optional Physical Card' },
  { id: 'charges', label: 'Delivery Charges' },
  { id: 'timelines', label: 'Dispatch & Delivery Timelines' },
  { id: 'areas', label: 'Serviceable Areas' },
  { id: 'issues', label: 'Non-Delivery or Damage' },
  { id: 'contact', label: 'Contact' },
];

export default function ShippingPolicy() {
  const config = useConfig();
  const brand = config.brand || 'Arogya Bachat';
  const entity = config.legalEntity || 'Arogyagati Solutions Pvt. Ltd.';
  const email = config.email || {};
  const phone = config.phone || {};

  return (
    <LegalPage
      title="Shipping & Delivery Policy"
      lastUpdated="24 July 2026"
      sections={SECTIONS}
      intro={`This Shipping & Delivery Policy explains how your ${brand} membership card is delivered — the digital card is issued instantly, and an optional physical card can be posted to you.`}
    >
      <section id="overview">
        <h2>1. Overview</h2>
        <p>
          {brand} is operated by <strong>{entity}</strong>. A {brand} membership is primarily a <strong>digital
          product</strong> — there is no physical shipment required to start using your benefits. An <strong>optional
          physical card</strong> may be purchased for a one-time fee and is delivered by post/courier. Please read this
          Policy together with our <Link to="/terms">Terms of Use</Link> and <Link to="/refund-policy">Refund Policy</Link>.
        </p>
      </section>

      <section id="digital">
        <h2>2. Digital Membership Card</h2>
        <ul>
          <li>Your <strong>digital membership card is issued instantly</strong> in your account once your payment is confirmed and your card is activated after verification.</li>
          <li>It is available under <strong>My Card</strong> in your account, where you can view, download it as a PDF, and show its QR code at partner facilities.</li>
          <li>No physical shipping is required — the digital card is fully valid at all partner hospitals, labs and pharmacies.</li>
        </ul>
      </section>

      <section id="physical">
        <h2>3. Optional Physical Card</h2>
        <p>
          During checkout you may choose to add a printed physical card for a one-time fee of <strong>₹50</strong>. This is
          entirely optional — your digital card works everywhere on its own. If selected, a physical card is printed and
          dispatched to the delivery address associated with your account.
        </p>
      </section>

      <section id="charges">
        <h2>4. Delivery Charges</h2>
        <ul>
          <li>The <strong>₹50 physical-card fee</strong> is inclusive of standard printing and delivery within our serviceable areas.</li>
          <li>No additional shipping charge is levied for standard delivery.</li>
        </ul>
      </section>

      <section id="timelines">
        <h2>5. Dispatch &amp; Delivery Timelines</h2>
        <ul>
          <li>Physical cards are typically <strong>dispatched within 3–5 business days</strong> of your membership being activated.</li>
          <li>Delivery usually takes a further <strong>5–10 business days</strong> depending on your location and the courier/postal service.</li>
          <li>Timelines are estimates and may vary due to factors outside our control (weather, courier delays, incorrect address, public holidays).</li>
        </ul>
      </section>

      <section id="areas">
        <h2>6. Serviceable Areas</h2>
        <p>
          Physical cards are delivered to addresses within India, primarily across our operating regions in Uttar Pradesh
          and nearby areas. If your address falls outside a serviceable area, we will contact you — and your digital card
          remains fully usable in the meantime.
        </p>
      </section>

      <section id="issues">
        <h2>7. Non-Delivery or Damage</h2>
        <p>
          If your physical card has not arrived within the expected timeline, or arrives damaged, please contact our
          support team with your registered details and order reference. We will investigate and, where appropriate,
          re-issue the card. Your membership benefits are never affected by a physical-card delay, since the digital card
          is always active.
        </p>
      </section>

      <section id="contact">
        <h2>8. Contact</h2>
        <p>For any questions about delivery of your card, please contact us:</p>
        <ul>
          <li><strong>{entity}</strong></li>
          <li>Email: <a href={`mailto:${email.support}`}>{email.support}</a></li>
          {phone.support && <li>Phone: <a href={`tel:${phone.support.replace(/\s+/g, '')}`}>{phone.support}</a></li>}
        </ul>
      </section>
    </LegalPage>
  );
}
