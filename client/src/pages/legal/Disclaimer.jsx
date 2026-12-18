import { Link } from 'react-router-dom';
import LegalPage from '@/components/legal/LegalPage';
import { useConfig } from '@/lib/useConfig';

const SECTIONS = [
  { id: 'general', label: 'General' },
  { id: 'not-insurance', label: 'Not an Insurance Product' },
  { id: 'not-provider', label: 'Not a Healthcare Provider' },
  { id: 'no-medical-advice', label: 'No Medical Advice' },
  { id: 'partner-terms', label: 'Discounts Subject to Partner Terms' },
  { id: 'availability', label: 'No Guarantee of Availability' },
  { id: 'third-party', label: 'Third-Party Partners & Links' },
  { id: 'liability', label: 'Limitation of Liability' },
  { id: 'governing-law', label: 'Governing Law' },
  { id: 'contact', label: 'Contact' },
];

export default function Disclaimer() {
  const config = useConfig();
  const brand = config.brand || 'Arogya Bachat';
  const entity = config.legalEntity || 'Arogyagati Solutions Pvt. Ltd.';
  const email = config.email || {};
  const phone = config.phone || {};
  const jurisdiction = config.jurisdiction || 'Mathura, Uttar Pradesh';
  const notInsurance =
    config.notInsuranceDisclaimer ||
    'Arogya Bachat is a discount membership programme, not an insurance product. It does not provide insurance coverage, reimbursement, or claims.';

  return (
    <LegalPage
      title="Disclaimer"
      lastUpdated="16 July 2026"
      sections={SECTIONS}
      intro={`This Disclaimer sets out the basis on which ${brand} provides its discount membership and the information on its website. By using the Platform, you accept this Disclaimer.`}
    >
      <section id="general">
        <h2>1. General</h2>
        <p>
          {brand}, operated by <strong>{entity}</strong>, is an <strong>aggregator and facilitator</strong> of
          pre-negotiated discounts offered by independent healthcare establishments in its Partner Network. Our role is to
          connect Members with Partners and to make discounts available; we do not ourselves deliver any medical or
          healthcare service.
        </p>
      </section>

      <section id="not-insurance">
        <h2>2. Not an Insurance Product</h2>
        <blockquote>
          <p>{notInsurance}</p>
        </blockquote>
        <p>
          A membership does not provide insurance cover, reimbursement, cashless hospitalisation, indemnity or claims of
          any kind. It offers only the ability to obtain discounts at Partner establishments, on the Partner's terms.
        </p>
      </section>

      <section id="not-provider">
        <h2>3. Not a Healthcare Provider</h2>
        <p>
          {brand} is not a hospital, clinic, laboratory, pharmacy or medical practitioner, and it does not practise
          medicine. No doctor–patient or provider–patient relationship is created between you and {brand}. All diagnosis,
          treatment, advice, medicines and services are provided solely by the relevant Partner, who is independently
          responsible for them.
        </p>
      </section>

      <section id="no-medical-advice">
        <h2>4. No Medical Advice</h2>
        <p>
          Any health-related information on the Platform is provided for general informational purposes only and is not
          medical advice. It is not a substitute for consultation with a qualified healthcare professional. Always seek
          the advice of a registered medical practitioner regarding any health concern, and never disregard or delay
          seeking such advice because of anything you have read on the Platform. In a medical emergency, contact your
          local emergency services immediately.
        </p>
      </section>

      <section id="partner-terms">
        <h2>5. Discounts Subject to Partner Terms</h2>
        <ul>
          <li>Discounts are offered by Partners on their own terms and may vary by Partner, service, location and time.</li>
          <li>Discount rates and inclusions can change, and a Partner may modify or withdraw a discount at any time.</li>
          <li>Discounts generally cannot be combined with other offers unless the Partner permits it, and cannot be exchanged for cash.</li>
          <li>Always confirm the applicable discount and its conditions directly with the Partner before availing any service.</li>
        </ul>
      </section>

      <section id="availability">
        <h2>6. No Guarantee of Availability</h2>
        <p>
          We do not guarantee the continued availability of any particular Partner, service or discount. The composition
          of the Partner Network changes over time as establishments join or leave. Partner information shown on the
          Platform — including names, locations, timings and discount rates — is provided on a best-efforts basis and may
          not always be accurate or current.
        </p>
      </section>

      <section id="third-party">
        <h2>7. Third-Party Partners &amp; Links</h2>
        <p>
          The quality, safety, legality and outcome of any service you receive from a Partner are the sole responsibility
          of that Partner. {brand} does not endorse, warrant or assume responsibility for any Partner or its services, and
          any dispute regarding a service is strictly between you and the Partner. The Platform may contain links to
          third-party websites that are not under our control, and we are not responsible for their content or practices.
        </p>
      </section>

      <section id="liability">
        <h2>8. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by law, {brand} and {entity} shall not be liable for any loss or damage arising
          from your reliance on information on the Platform, the acts or omissions of any Partner, the unavailability of
          any discount, or any medical outcome. Our liability is limited as set out in our{' '}
          <Link to="/terms">Terms of Use</Link>.
        </p>
      </section>

      <section id="governing-law">
        <h2>9. Governing Law</h2>
        <p>
          This Disclaimer is governed by the laws of India, and any dispute arising in relation to it is subject to the
          exclusive jurisdiction of the competent courts at <strong>{jurisdiction}</strong>.
        </p>
      </section>

      <section id="contact">
        <h2>10. Contact</h2>
        <p>If you have any questions about this Disclaimer, please contact us:</p>
        <ul>
          <li><strong>{entity}</strong></li>
          <li>Email: <a href={`mailto:${email.support}`}>{email.support}</a></li>
          {phone.support && <li>Phone: <a href={`tel:${phone.support.replace(/\s+/g, '')}`}>{phone.support}</a></li>}
        </ul>
      </section>
    </LegalPage>
  );
}
