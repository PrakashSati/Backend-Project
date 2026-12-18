import { Link } from 'react-router-dom';
import LegalPage from '@/components/legal/LegalPage';
import { useConfig } from '@/lib/useConfig';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'how-to-cancel', label: 'How to Cancel' },
  { id: 'effect', label: 'Effect of Cancellation' },
  { id: 'no-auto-renewal', label: 'No Automatic Renewal' },
  { id: 'card', label: 'Your Card After Cancellation' },
  { id: 'refunds', label: 'Refunds on Cancellation' },
  { id: 'contact', label: 'Contact' },
];

export default function CancellationPolicy() {
  const config = useConfig();
  const brand = config.brand || 'Arogya Bachat';
  const entity = config.legalEntity || 'Arogyagati Solutions Pvt. Ltd.';
  const email = config.email || {};
  const phone = config.phone || {};

  return (
    <LegalPage
      title="Cancellation Policy"
      lastUpdated="16 July 2026"
      sections={SECTIONS}
      intro={`This Cancellation Policy explains how you can cancel your ${brand} membership, what happens when you do, and how it relates to refunds.`}
    >
      <section id="overview">
        <h2>1. Overview</h2>
        <p>
          {brand} is operated by <strong>{entity}</strong>. A membership is a one-year discount programme. You may cancel
          your membership at any time; the effect of cancellation, and whether a refund is due, are explained below.
          Please read this Policy together with our <Link to="/refund-policy">Refund Policy</Link> and{' '}
          <Link to="/terms">Terms of Use</Link>.
        </p>
      </section>

      <section id="how-to-cancel">
        <h2>2. How to Cancel</h2>
        <p>To cancel your membership, contact our support team with a request to cancel:</p>
        <ul>
          <li>Email <a href={`mailto:${email.support}`}>{email.support}</a> from your registered email address, or</li>
          {phone.support && <li>Call us at <a href={`tel:${phone.support.replace(/\s+/g, '')}`}>{phone.support}</a>.</li>}
          <li>Please include your registered name, mobile number and order/membership reference so we can locate your account.</li>
        </ul>
        <p>We will confirm your cancellation by email once it has been processed.</p>
      </section>

      <section id="effect">
        <h2>3. Effect of Cancellation</h2>
        <ul>
          <li>Once cancelled, your membership is deactivated and the membership card can no longer be used to avail discounts at any Partner from the cancellation date.</li>
          <li>Any family members added under the membership will also lose access at the same time.</li>
          <li>Cancellation is final. To use the benefits again, you would need to purchase a new membership at the prices then in effect.</li>
        </ul>
        <p>
          If you would prefer to keep using your benefits until the end of your term, you do not need to cancel — you can
          simply let the membership lapse at the end of its one-year validity (see below).
        </p>
      </section>

      <section id="no-auto-renewal">
        <h2>4. No Automatic Renewal</h2>
        <p>
          Memberships do <strong>not</strong> auto-renew. Your membership is valid for one (1) year and will simply expire
          at the end of that term unless you choose to renew it. We will never charge you for a renewal without your
          explicit consent and a fresh payment initiated by you. Around the time your membership is due to expire, we may
          send you a reminder so you can decide whether to renew.
        </p>
      </section>

      <section id="card">
        <h2>5. Your Card After Cancellation</h2>
        <ul>
          <li>Your digital membership card is marked inactive and can no longer be verified or used at Partners.</li>
          <li>If you hold a physical card, please treat it as void and destroy it; it must not be used or passed on after cancellation.</li>
          <li>We retain limited transaction records after cancellation only as required for legal, tax and accounting purposes, as described in our <Link to="/privacy">Privacy Policy</Link>.</li>
        </ul>
      </section>

      <section id="refunds">
        <h2>6. Refunds on Cancellation</h2>
        <p>
          Whether a cancellation qualifies for a refund is determined entirely by our{' '}
          <Link to="/refund-policy">Refund Policy</Link>. In summary:
        </p>
        <ul>
          <li>If you cancel within <strong>7 days</strong> of purchase and the card has <strong>not</strong> been used at any Partner, you may be eligible for a refund of the membership fee.</li>
          <li>Once the card has been used, or after the 7-day window, the membership fee is non-refundable — although you may continue to use the membership until it expires if you choose not to cancel.</li>
          <li>The physical-card fee is non-refundable once the card has been printed or dispatched.</li>
        </ul>
      </section>

      <section id="contact">
        <h2>7. Contact</h2>
        <p>For help with cancelling your membership, please contact us:</p>
        <ul>
          <li><strong>{entity}</strong></li>
          <li>Email: <a href={`mailto:${email.support}`}>{email.support}</a></li>
          {phone.support && <li>Phone: <a href={`tel:${phone.support.replace(/\s+/g, '')}`}>{phone.support}</a></li>}
        </ul>
      </section>
    </LegalPage>
  );
}
