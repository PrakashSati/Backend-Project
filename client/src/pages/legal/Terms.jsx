import { Link } from 'react-router-dom';
import LegalPage from '@/components/legal/LegalPage';
import { useConfig } from '@/lib/useConfig';

const SECTIONS = [
  { id: 'definitions', label: 'Definitions' },
  { id: 'about', label: 'About the Platform' },
  { id: 'eligibility', label: 'Eligibility & Registration' },
  { id: 'membership', label: 'Membership & Services' },
  { id: 'pricing', label: 'Pricing & Payment' },
  { id: 'card-usage', label: 'Membership Card & Usage' },
  { id: 'obligations', label: 'Member Obligations' },
  { id: 'prohibited', label: 'Prohibited Use' },
  { id: 'ip', label: 'Intellectual Property' },
  { id: 'disclaimers', label: 'Disclaimers' },
  { id: 'liability', label: 'Limitation of Liability' },
  { id: 'indemnity', label: 'Indemnity' },
  { id: 'governing-law', label: 'Governing Law & Jurisdiction' },
  { id: 'disputes', label: 'Dispute Resolution' },
  { id: 'amendments', label: 'Amendments' },
  { id: 'contact', label: 'Contact' },
];

export default function Terms() {
  const config = useConfig();
  const brand = config.brand || 'Arogya Bachat';
  const entity = config.legalEntity || 'Arogyagati Solutions Pvt. Ltd.';
  const gstin = config.gstin || '';
  const email = config.email || {};
  const phone = config.phone || {};
  const jurisdiction = config.jurisdiction || 'Mathura, Uttar Pradesh';
  const notInsurance =
    config.notInsuranceDisclaimer ||
    'Arogya Bachat is a discount membership programme, not an insurance product. It does not provide insurance coverage, reimbursement, or claims.';
  const corporate = config.offices?.corporate;
  const regional = config.offices?.regional;

  return (
    <LegalPage
      title="Terms of Use"
      lastUpdated="16 July 2026"
      sections={SECTIONS}
      intro={`These Terms of Use govern your access to and use of the ${brand} discount healthcare membership programme and website. Please read them carefully before registering for or purchasing a membership.`}
    >
      <section id="definitions">
        <h2>1. Definitions</h2>
        <p>In these Terms, unless the context requires otherwise:</p>
        <ul>
          <li><strong>"Platform"</strong> means the {brand} website, member portal and related services operated by the Company.</li>
          <li><strong>"Company", "we", "us" or "our"</strong> means <strong>{entity}</strong>, the operator of the {brand} programme.</li>
          <li><strong>"Membership"</strong> means the annual discount membership offered under the Silver or Gold plan.</li>
          <li><strong>"Member" or "you"</strong> means an individual who holds a valid Membership, and the family members added to it.</li>
          <li><strong>"Membership Card"</strong> means the digital and/or optional physical card issued as evidence of an active Membership.</li>
          <li><strong>"Partner"</strong> means a hospital, clinic, diagnostic laboratory, pharmacy or other healthcare establishment that has agreed to extend discounts to Members.</li>
          <li><strong>"Partner Network"</strong> means the collective network of Partners listed on the Platform from time to time.</li>
          <li><strong>"Discount"</strong> means the concessional rate or benefit a Partner offers to Members, on the Partner's own terms.</li>
          <li><strong>"Payment Gateway"</strong> means the third-party payment processor (Razorpay) used to collect Membership fees.</li>
        </ul>
      </section>

      <section id="about">
        <h2>2. About the Platform</h2>
        <p>
          {brand} is a healthcare <strong>discount membership programme</strong>. A Membership gives you access to
          pre-negotiated Discounts at establishments in our Partner Network. The Company acts solely as a facilitator
          and aggregator that connects Members with Partners; it does not itself provide any medical or healthcare
          service.
        </p>
        <blockquote>
          <p>{notInsurance}</p>
        </blockquote>
        <p>
          We are not an insurer, a third-party administrator, a hospital, or a medical practitioner. We do not provide
          insurance cover, reimbursement, cashless treatment, claims settlement, or any guarantee of medical outcomes.
          All healthcare services are rendered by the Partner directly to you, on the Partner's own terms and at your own
          discretion and risk. Please also read our <Link to="/disclaimer">Disclaimer</Link>.
        </p>
      </section>

      <section id="eligibility">
        <h2>3. Eligibility &amp; Registration</h2>
        <ul>
          <li>You must be at least 18 years of age and competent to contract under the Indian Contract Act, 1872.</li>
          <li>You may purchase a Membership for yourself and add eligible family members; the person who registers and pays is responsible for the Membership.</li>
          <li>You agree to provide accurate, current and complete information during registration and to keep it updated.</li>
          <li>You are responsible for maintaining the confidentiality of your account and any one-time passwords (OTPs), and for all activity under your account.</li>
          <li>We may refuse, suspend or terminate any registration that contains false information or is used in breach of these Terms.</li>
        </ul>
      </section>

      <section id="membership">
        <h2>4. Membership &amp; Services</h2>
        <ul>
          <li>Two plans are offered — <strong>Silver</strong> and <strong>Gold</strong>. The features, Discount ranges and inclusions of each plan are described on our <Link to="/plans">plans page</Link> and may be updated from time to time.</li>
          <li>A Membership is valid for <strong>one (1) year</strong> from the date of activation, unless cancelled or terminated earlier.</li>
          <li>Your digital Membership Card is issued on the Platform immediately upon successful payment. A physical card can be requested for an additional fee.</li>
          <li>A Membership is personal to you and the family members named on it and is <strong>non-transferable</strong>. It may not be sold, assigned or shared with any person not covered by the Membership.</li>
          <li>Your Membership entitles you to discounts of <strong>up to 50%</strong> on selected services at participating Partner hospitals, diagnostic labs, pharmacies and clinics, together with OPD consultations at any registered MBBS doctor with reimbursement as described on the Platform. &ldquo;Up to 50%&rdquo; denotes the <strong>maximum</strong> available discount; the actual discount varies by Partner, service and location and is not guaranteed on every service. Reimbursement of OPD consultations is subject to the limits, caps and verification requirements published on the Platform.</li>
          <li>We may add, modify or remove Partners and adjust Discount ranges at any time. We do not guarantee that any particular Partner, service or Discount will remain available throughout your Membership term.</li>
        </ul>
      </section>

      <section id="pricing">
        <h2>5. Pricing &amp; Payment</h2>
        <ul>
          <li><strong>Silver plan:</strong> ₹999 per year (inclusive of applicable GST) — covers 1 member.</li>
          <li><strong>Gold plan:</strong> ₹1,499 per year (inclusive of applicable GST) — covers up to 4 family members.</li>
          <li><strong>Optional physical Membership Card:</strong> ₹50 (one-time, in addition to the plan fee).</li>
          <li>All prices are shown in Indian Rupees (INR) and are inclusive of Goods and Services Tax (GST) at the applicable rate. The Company's GSTIN is <strong>{gstin}</strong>.</li>
          <li>Membership fees are charged for a one-year term and are payable in advance.</li>
          <li>Payments are processed securely through our Payment Gateway, <strong>Razorpay</strong>. We do not collect or store your complete card, UPI or bank-account details on our servers.</li>
          <li>We may revise our prices at any time. A revised price applies only to purchases or renewals made after the change; the price you paid governs your current term.</li>
          <li>Refunds are governed by our <Link to="/refund-policy">Refund Policy</Link> and cancellations by our <Link to="/cancellation-policy">Cancellation Policy</Link>.</li>
        </ul>
      </section>

      <section id="card-usage">
        <h2>6. Membership Card &amp; Usage</h2>
        <ul>
          <li>To avail a Discount, present your digital or physical Membership Card together with a valid photo identity document at the Partner <strong>before the bill is generated</strong>.</li>
          <li>The Discount is applied by the Partner at the point of service. You pay the discounted amount directly to the Partner; the Company does not collect payment for any Partner's services.</li>
          <li>The Membership Card is proof of membership only. It is <strong>not</strong> a payment card, credit or debit instrument, health-insurance card, or a government identity document.</li>
          <li>Discounts cannot be exchanged for cash and generally cannot be combined with other offers unless the Partner permits it.</li>
          <li>Report a lost, stolen or compromised card to us promptly. Misuse of a card, or use by anyone other than a covered Member, may result in suspension or termination of the Membership.</li>
        </ul>
      </section>

      <section id="obligations">
        <h2>7. Member Obligations</h2>
        <ul>
          <li>Use your Membership lawfully, honestly and only for your own and your family members' personal benefit.</li>
          <li>Confirm the applicable Discount and its conditions with the Partner before availing any service.</li>
          <li>Settle all bills for services directly with the Partner.</li>
          <li>Keep your contact and delivery details current so that we can issue your card and send you service communications.</li>
        </ul>
      </section>

      <section id="prohibited">
        <h2>8. Prohibited Use</h2>
        <p>You must not:</p>
        <ul>
          <li>Resell, rent or commercially exploit your Membership or the Discounts.</li>
          <li>Provide false information, impersonate another person, or allow a non-member to use your card.</li>
          <li>Attempt to gain unauthorised access to, scrape, disrupt, overload or reverse-engineer the Platform or its security.</li>
          <li>Use the Platform for any unlawful, fraudulent, infringing or harmful purpose, or in violation of any applicable law.</li>
        </ul>
      </section>

      <section id="ip">
        <h2>9. Intellectual Property</h2>
        <p>
          All content on the Platform — including the "{brand}" name and logo, text, graphics, design, software and
          compilations — is owned by or licensed to the Company and is protected under Indian and international
          intellectual-property laws.
        </p>
        <p>
          We grant you a limited, personal, non-exclusive, non-transferable and revocable licence to access and use the
          Platform for the purpose of managing and using your Membership. You may not copy, reproduce, modify, distribute
          or create derivative works from any part of the Platform without our prior written consent.
        </p>
      </section>

      <section id="disclaimers">
        <h2>10. Disclaimers</h2>
        <ul>
          <li>The Platform and all Partner listings are provided on an "as is" and "as available" basis, without warranties of any kind, express or implied.</li>
          <li>We do not warrant that the Platform will be uninterrupted or error-free, or that Partner information (including Discount rates, availability, location or timings) is always accurate or current.</li>
          <li>The Company is not responsible for the quality, safety, legality or outcome of any service provided by a Partner. Your dealings with a Partner are solely between you and that Partner.</li>
          <li>Nothing on the Platform constitutes medical advice; always consult a qualified medical professional. See our <Link to="/disclaimer">Disclaimer</Link> for more.</li>
        </ul>
      </section>

      <section id="liability">
        <h2>11. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by applicable law, the Company's total aggregate liability arising out of or in
          connection with your Membership or use of the Platform shall not exceed the Membership fee actually paid by you
          for the then-current term.
        </p>
        <p>
          We shall not be liable for any indirect, incidental, special, consequential or punitive damages, or for any
          loss of an expected Discount, the withdrawal of a Partner, or any act, omission, deficiency or outcome of a
          service provided by a Partner. Nothing in these Terms excludes or limits any liability that cannot be excluded
          or limited under applicable law.
        </p>
      </section>

      <section id="indemnity">
        <h2>12. Indemnity</h2>
        <p>
          You agree to indemnify and hold harmless the Company, its directors, officers, employees and agents from and
          against any claims, demands, losses, liabilities and expenses (including reasonable legal fees) arising out of
          or related to your breach of these Terms, your misuse of the Membership or Platform, or your violation of any
          law or the rights of any third party.
        </p>
      </section>

      <section id="governing-law">
        <h2>13. Governing Law &amp; Jurisdiction</h2>
        <p>
          These Terms are governed by and construed in accordance with the laws of India. Subject to the Dispute
          Resolution section below, the courts at <strong>{jurisdiction}</strong> shall have exclusive jurisdiction over
          any dispute arising out of or in connection with these Terms or your Membership.
        </p>
      </section>

      <section id="disputes">
        <h2>14. Dispute Resolution</h2>
        <p>
          In the event of any dispute, we encourage you to first contact us so that we can try to resolve the matter
          amicably. Most concerns can be settled quickly through our{' '}
          <Link to="/grievance-redressal">Grievance Redressal</Link> process; we endeavour to resolve complaints within
          30 (thirty) days of receipt.
        </p>
        <p>
          If a dispute cannot be resolved amicably, it shall be subject to the exclusive jurisdiction of the competent
          courts at <strong>{jurisdiction}</strong>, in accordance with the laws of India.
        </p>
      </section>

      <section id="amendments">
        <h2>15. Amendments</h2>
        <p>
          We may update or modify these Terms from time to time to reflect changes in our services, the Partner Network
          or the law. The revised Terms take effect when posted on the Platform, and we will update the "Last updated"
          date accordingly. Where changes are material, we will take reasonable steps to notify you. Your continued use of
          the Platform or Membership after the changes take effect constitutes your acceptance of the revised Terms.
        </p>
      </section>

      <section id="contact">
        <h2>16. Contact</h2>
        <p>If you have any questions about these Terms, please contact us:</p>
        <ul>
          <li><strong>{entity}</strong></li>
          <li>Email: <a href={`mailto:${email.support}`}>{email.support}</a>{email.info ? <> · <a href={`mailto:${email.info}`}>{email.info}</a></> : null}</li>
          {phone.support && <li>Phone: <a href={`tel:${phone.support.replace(/\s+/g, '')}`}>{phone.support}</a></li>}
          {corporate && <li>{corporate.label}: {corporate.lines?.join(', ')}</li>}
          {regional && <li>{regional.label}: {regional.lines?.join(', ')}</li>}
          {gstin && <li>GSTIN: {gstin}</li>}
        </ul>
      </section>
    </LegalPage>
  );
}
