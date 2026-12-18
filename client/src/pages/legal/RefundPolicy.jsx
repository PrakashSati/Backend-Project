import { Link } from 'react-router-dom';
import LegalPage from '@/components/legal/LegalPage';
import { useConfig } from '@/lib/useConfig';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'fees', label: 'Membership Fees' },
  { id: 'eligibility', label: 'Refund Eligibility & Cooling-Off Window' },
  { id: 'non-refundable', label: 'Non-Refundable Charges' },
  { id: 'failed-payments', label: 'Failed or Duplicate Payments' },
  { id: 'how-to-request', label: 'How to Request a Refund' },
  { id: 'processing', label: 'Processing & Timelines' },
  { id: 'not-insurance', label: 'Not an Insurance Product' },
  { id: 'contact', label: 'Contact' },
];

export default function RefundPolicy() {
  const config = useConfig();
  const brand = config.brand || 'Arogya Bachat';
  const entity = config.legalEntity || 'Arogyagati Solutions Pvt. Ltd.';
  const email = config.email || {};
  const phone = config.phone || {};
  const notInsurance =
    config.notInsuranceDisclaimer ||
    'Arogya Bachat is a discount membership programme, not an insurance product. It does not provide insurance coverage, reimbursement, or claims.';

  return (
    <LegalPage
      title="Refund Policy"
      lastUpdated="16 July 2026"
      sections={SECTIONS}
      intro={`This Refund Policy explains when and how you can request a refund of the fees you pay for a ${brand} membership. It forms part of our Terms of Use.`}
    >
      <section id="overview">
        <h2>1. Overview</h2>
        <p>
          {brand} is operated by <strong>{entity}</strong>. Membership fees are collected online through our payment
          gateway, <strong>Razorpay</strong>. Because a membership unlocks discounts as soon as it is active, refunds are
          governed by the specific conditions set out below. Please read this Policy together with our{' '}
          <Link to="/cancellation-policy">Cancellation Policy</Link> and <Link to="/terms">Terms of Use</Link>.
        </p>
      </section>

      <section id="fees">
        <h2>2. Membership Fees</h2>
        <ul>
          <li><strong>Silver plan:</strong> ₹999 per year (inclusive of applicable GST) — 1 member.</li>
          <li><strong>Gold plan:</strong> ₹1,499 per year (inclusive of applicable GST) — up to 4 members.</li>
          <li><strong>Optional physical card:</strong> ₹50 (one-time).</li>
        </ul>
        <p>Each membership is valid for one (1) year from the date of activation.</p>
      </section>

      <section id="eligibility">
        <h2>3. Refund Eligibility &amp; Cooling-Off Window</h2>
        <p>
          As a goodwill cooling-off measure, you may request a refund of your membership fee within{' '}
          <strong>seven (7) days</strong> of purchase, <strong>provided that</strong> the membership and card have{' '}
          <strong>not been used</strong> to avail any discount or benefit at any Partner during that period.
        </p>
        <ul>
          <li>If your request is made within 7 days and the card is unused, we will refund the membership plan fee in full.</li>
          <li>Once the card has been used at least once at any Partner, the benefit has been consumed and the membership fee becomes <strong>non-refundable</strong>, even within the 7-day window.</li>
          <li>After the 7-day window, memberships are generally non-refundable, except where a refund is required by law or where one of the situations in the "Failed or Duplicate Payments" section applies.</li>
        </ul>
      </section>

      <section id="non-refundable">
        <h2>4. Non-Refundable Charges</h2>
        <ul>
          <li>The <strong>physical-card fee of ₹50</strong> is non-refundable once the card has been printed or dispatched, as it covers production and delivery costs.</li>
          <li>Membership fees are non-refundable once the card has been used at a Partner, or after the 7-day cooling-off window has passed.</li>
          <li>Discounts already availed cannot be reversed, reclaimed or converted to cash.</li>
        </ul>
      </section>

      <section id="failed-payments">
        <h2>5. Failed or Duplicate Payments</h2>
        <p>
          If your account or card was charged but your membership was not activated, or if you were charged more than once
          for the same membership due to a technical error, we will refund the affected amount in full once the
          transaction is verified. Please report such issues promptly so we can resolve them quickly.
        </p>
      </section>

      <section id="how-to-request">
        <h2>6. How to Request a Refund</h2>
        <p>
          To request a refund, email our support team at <a href={`mailto:${email.support}`}>{email.support}</a> with the
          following details:
        </p>
        <ul>
          <li>Your registered name, mobile number and email address.</li>
          <li>The order or transaction reference ID from your payment confirmation.</li>
          <li>The reason for your refund request.</li>
        </ul>
        <p>
          We will review your request, confirm whether the card has been used, and notify you of the outcome. We may
          request additional information to verify your identity and the transaction.
        </p>
      </section>

      <section id="processing">
        <h2>7. Processing &amp; Timelines</h2>
        <ul>
          <li>Approved refunds are processed through Razorpay to your <strong>original payment method</strong>. We do not issue cash refunds or transfers to a different account.</li>
          <li>Once approved, refunds are typically processed within <strong>7–10 business days</strong>. The time for the amount to reflect in your account depends on your bank or card issuer and may take a few additional days.</li>
          <li>Where GST was charged on a refunded amount, it will be adjusted in accordance with applicable tax rules.</li>
        </ul>
      </section>

      <section id="not-insurance">
        <h2>8. Not an Insurance Product</h2>
        <blockquote>
          <p>{notInsurance}</p>
        </blockquote>
        <p>
          Membership fees are charged for access to a discount programme, not for any insurance cover or claim. No refund
          arises from any medical event, hospitalisation or expense, as the membership never promised reimbursement of
          such costs.
        </p>
      </section>

      <section id="contact">
        <h2>9. Contact</h2>
        <p>For any questions about refunds, please contact us:</p>
        <ul>
          <li><strong>{entity}</strong></li>
          <li>Email: <a href={`mailto:${email.support}`}>{email.support}</a></li>
          {phone.support && <li>Phone: <a href={`tel:${phone.support.replace(/\s+/g, '')}`}>{phone.support}</a></li>}
        </ul>
      </section>
    </LegalPage>
  );
}
