import { Link } from 'react-router-dom';
import LegalPage from '@/components/legal/LegalPage';
import { useConfig } from '@/lib/useConfig';

const SECTIONS = [
  { id: 'scope', label: 'Introduction & Scope' },
  { id: 'data-we-collect', label: 'Information We Collect' },
  { id: 'how-we-use', label: 'How & Why We Use It' },
  { id: 'consent', label: 'Consent & Legal Basis' },
  { id: 'sharing', label: 'Sharing & Disclosure' },
  { id: 'cookies', label: 'Cookies & Analytics' },
  { id: 'security', label: 'Data Security' },
  { id: 'retention', label: 'Data Retention' },
  { id: 'your-rights', label: 'Your Rights' },
  { id: 'children', label: "Children's Data" },
  { id: 'grievance', label: 'Grievance Officer' },
  { id: 'changes', label: 'Changes to this Policy' },
  { id: 'contact', label: 'Contact' },
];

export default function Privacy() {
  const config = useConfig();
  const brand = config.brand || 'Arogya Bachat';
  const entity = config.legalEntity || 'Arogyagati Solutions Pvt. Ltd.';
  const email = config.email || {};
  const phone = config.phone || {};
  const corporate = config.offices?.corporate;
  const regional = config.offices?.regional;

  return (
    <LegalPage
      title="Privacy Policy"
      lastUpdated="16 July 2026"
      sections={SECTIONS}
      intro={`This Privacy Policy explains how ${brand} collects, uses, shares and protects your personal data when you use our website and membership services, and the rights you have over that data.`}
    >
      <section id="scope">
        <h2>1. Introduction &amp; Scope</h2>
        <p>
          {brand} is operated by <strong>{entity}</strong> ("we", "us", "our"). We act as a <strong>Data
          Fiduciary</strong> under the Digital Personal Data Protection Act, 2023 (the "DPDP Act") and comply with the
          Information Technology Act, 2000 and the rules made under it. In this Policy, "you" or "Data Principal" means an
          individual whose personal data we process.
        </p>
        <p>
          This Policy applies to personal data we collect through our Platform when you make an enquiry, register,
          purchase or use a membership, or otherwise interact with us. It does not apply to the independent practices of
          our Partner establishments or payment providers, who maintain their own privacy policies.
        </p>
      </section>

      <section id="data-we-collect">
        <h2>2. Information We Collect</h2>
        <p>We collect only the data we need to issue and manage your membership card:</p>
        <ul>
          <li><strong>Identity &amp; contact details:</strong> your full name, mobile number and email address.</li>
          <li><strong>Membership details:</strong> your date of birth, city and postal address (used for card personalisation and, where requested, dispatch of a physical card).</li>
          <li><strong>Family member details:</strong> the names (and, where you provide them, relationship and age) of the family members you add to a family membership, so that their names can be printed or encoded on the membership card.</li>
          <li><strong>Transaction details:</strong> the plan you choose, the amount, order/reference IDs and payment status. Payments are processed by <strong>Razorpay</strong>; we receive confirmation of your payment, not your full card, UPI or bank-account credentials.</li>
          <li><strong>Technical &amp; usage data:</strong> IP address, device and browser type, and pages viewed, collected via cookies and analytics (see our <Link to="/cookie-policy">Cookie Policy</Link>).</li>
          <li><strong>Communications:</strong> the content of enquiries, support requests and feedback you send us.</li>
        </ul>
        <blockquote>
          <p>
            We do <strong>NOT</strong> collect your Aadhaar number, PAN, biometric information, health records or medical
            history. Membership does not require Aadhaar or any government identity number — please do not send us such
            documents.
          </p>
        </blockquote>
      </section>

      <section id="how-we-use">
        <h2>3. How &amp; Why We Use It</h2>
        <p>We use your personal data for the following purposes:</p>
        <ul>
          <li>To create, activate and manage your membership and issue your digital and/or physical membership card.</li>
          <li>To personalise the card with the names of the members and family members you add.</li>
          <li>To process your payment and provide you with a receipt or GST invoice.</li>
          <li>To provide customer support and respond to your enquiries and grievances.</li>
          <li>To send you essential service communications, such as card issuance confirmations and membership-expiry or renewal reminders.</li>
          <li>To operate, maintain, secure and improve the Platform and our Partner Network.</li>
          <li>To comply with our legal, tax and accounting obligations, and to detect and prevent fraud or misuse.</li>
          <li>To send you promotional updates only where you have consented; you can opt out at any time.</li>
        </ul>
      </section>

      <section id="consent">
        <h2>4. Consent &amp; Legal Basis</h2>
        <p>
          We process your personal data on the basis of the consent you provide at the time of collection, and for the
          legitimate uses permitted under the DPDP Act, including the performance of the membership you request. When you
          add family members, you confirm that you are authorised to share their details with us for the purpose of
          issuing the card.
        </p>
        <p>
          Your consent is voluntary. You may withdraw it at any time by contacting us, although doing so may limit or
          prevent our ability to provide the membership. Withdrawal does not affect the lawfulness of processing carried
          out before withdrawal.
        </p>
      </section>

      <section id="sharing">
        <h2>5. Sharing &amp; Disclosure</h2>
        <p>We do not sell your personal data. We share it only in the limited circumstances below:</p>
        <ul>
          <li><strong>Partners:</strong> at the point of service, a Partner may verify that your membership is valid (typically using your card number and photo ID). We do not hand over your database of personal data to Partners.</li>
          <li><strong>Payment gateway:</strong> Razorpay processes your payment and handles the associated payment data under its own privacy policy.</li>
          <li><strong>Service providers (Data Processors):</strong> hosting, SMS/email delivery, and card-printing or courier partners who act on our instructions and are bound by confidentiality obligations.</li>
          <li><strong>Legal &amp; regulatory:</strong> where disclosure is required by law, court order or a lawful request by a government authority, or to protect our rights, safety and property.</li>
        </ul>
      </section>

      <section id="cookies">
        <h2>6. Cookies &amp; Analytics</h2>
        <p>
          We use essential session cookies to operate the site and keep you signed in, and Google Analytics to understand
          how the site is used so we can improve it. We do not use advertising cookies. For full details and your
          choices, please see our <Link to="/cookie-policy">Cookie Policy</Link>.
        </p>
      </section>

      <section id="security">
        <h2>7. Data Security</h2>
        <p>
          We maintain reasonable security safeguards designed to protect your personal data, consistent with the DPDP Act
          and the IT Act's requirements for reasonable security practices. These include encryption of data in transit
          (HTTPS), access controls, and restricting access to personnel who need it. While we take these measures
          seriously, no method of transmission or storage is completely secure, and we cannot guarantee absolute
          security. If a personal-data breach occurs, we will act in accordance with our obligations under applicable law.
        </p>
      </section>

      <section id="retention">
        <h2>8. Data Retention</h2>
        <p>
          We retain your personal data for as long as your membership is active and thereafter only for as long as
          necessary to fulfil the purposes described in this Policy or to meet legal, tax and accounting requirements
          (financial records, for example, are generally retained for up to eight years under Indian law). When your data
          is no longer required, we delete or anonymise it.
        </p>
      </section>

      <section id="your-rights">
        <h2>9. Your Rights</h2>
        <p>As a Data Principal under the DPDP Act, you have the right to:</p>
        <ul>
          <li><strong>Access</strong> — request a summary of the personal data we hold about you and how we process it.</li>
          <li><strong>Correction &amp; updation</strong> — have inaccurate or incomplete data corrected or completed.</li>
          <li><strong>Erasure</strong> — request deletion of your personal data, subject to any legal retention obligations.</li>
          <li><strong>Withdraw consent</strong> — as described in the Consent section above.</li>
          <li><strong>Nominate</strong> — nominate another individual to exercise your rights in the event of death or incapacity.</li>
          <li><strong>Grievance redressal</strong> — have your concerns addressed readily by us.</li>
        </ul>
        <p>
          To exercise any of these rights, contact us at <a href={`mailto:${email.support}`}>{email.support}</a> or
          through our <Link to="/grievance-redressal">Grievance Officer</Link>. We may need to verify your identity before
          acting on a request.
        </p>
      </section>

      <section id="children">
        <h2>10. Children's Data</h2>
        <p>
          Our services are intended for adults aged 18 and above. We do not knowingly allow a child (a person under 18)
          to register as a Member in their own right. A family membership may include a minor, but only where a
          consenting adult — a parent or lawful guardian — adds the minor and provides their name. In line with the DPDP
          Act, we process a minor's personal data only with verifiable parental consent, and we do not undertake tracking,
          behavioural monitoring or targeted advertising directed at children.
        </p>
      </section>

      <section id="grievance">
        <h2>11. Grievance Officer</h2>
        <p>
          In accordance with the DPDP Act and the Information Technology (Intermediary Guidelines and Digital Media Ethics
          Code) Rules, 2021, we have designated a Grievance Officer to address your questions and complaints about the
          handling of your personal data. Their name, contact details and the complaint process are set out on our{' '}
          <Link to="/grievance-redressal">Grievance Redressal</Link> page. We aim to acknowledge complaints within 48
          hours and resolve them within 30 days.
        </p>
      </section>

      <section id="changes">
        <h2>12. Changes to this Policy</h2>
        <p>
          We may update this Privacy Policy from time to time to reflect changes in our practices or the law. The revised
          Policy takes effect when posted on the Platform, and we will update the "Last updated" date accordingly. Where
          changes are significant, we will take reasonable steps to notify you.
        </p>
      </section>

      <section id="contact">
        <h2>13. Contact</h2>
        <p>For any privacy-related questions or requests, please contact us:</p>
        <ul>
          <li><strong>{entity}</strong></li>
          <li>Email: <a href={`mailto:${email.support}`}>{email.support}</a>{email.info ? <> · <a href={`mailto:${email.info}`}>{email.info}</a></> : null}</li>
          {phone.support && <li>Phone: <a href={`tel:${phone.support.replace(/\s+/g, '')}`}>{phone.support}</a></li>}
          {corporate && <li>{corporate.label}: {corporate.lines?.join(', ')}</li>}
          {regional && <li>{regional.label}: {regional.lines?.join(', ')}</li>}
        </ul>
      </section>
    </LegalPage>
  );
}
