import { Link } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import LegalPage from '@/components/legal/LegalPage';
import { useConfig } from '@/lib/useConfig';

const SECTIONS = [
  { id: 'commitment', label: 'Our Commitment' },
  { id: 'officer', label: 'Grievance Officer' },
  { id: 'scope', label: 'What You Can Raise' },
  { id: 'how-to-file', label: 'How to File a Complaint' },
  { id: 'what-to-include', label: 'What to Include' },
  { id: 'timelines', label: 'Acknowledgement & Resolution' },
  { id: 'escalation', label: 'Escalation' },
  { id: 'contact', label: 'Contact' },
];

// Rows inside the Grievance Officer card. Kept as div/dt/dd so the prose
// styles in LegalPage do not apply and we control the layout precisely.
function Field({ label, children }) {
  return (
    <div className="grid grid-cols-1 gap-0.5 px-5 py-3.5 sm:grid-cols-[8rem_1fr] sm:gap-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  );
}

export default function GrievanceRedressal() {
  const config = useConfig();
  const brand = config.brand || 'Arogya Bachat';
  const entity = config.legalEntity || 'Arogyagati Solutions Pvt. Ltd.';
  const email = config.email || {};
  const phone = config.phone || {};
  const regional = config.offices?.corporate;
  const regionalLines = regional?.lines?.length
    ? regional.lines
    : ['S-13, 3rd Floor, Example Tower', 'Near New Bus Stand, Mathura, Uttar Pradesh 281001'];

  return (
    <LegalPage
      title="Grievance Redressal"
      lastUpdated="16 July 2026"
      sections={SECTIONS}
      intro={`We take every member concern seriously. This page names our Grievance Officer and explains how to raise a complaint and the timelines within which we will respond.`}
    >
      <section id="commitment">
        <h2>1. Our Commitment</h2>
        <p>
          {brand}, operated by <strong>{entity}</strong>, is committed to resolving member concerns fairly and promptly.
          In accordance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules,
          2021 and the Digital Personal Data Protection Act, 2023, we have designated a Grievance Officer to receive and
          address your complaints.
        </p>
      </section>

      <section id="officer">
        <h2>2. Grievance Officer</h2>
        <p>You may contact our Grievance Officer using the details below:</p>

        <div className="my-6 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-5 py-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">Grievance Officer</div>
              <div className="font-display text-lg font-bold text-foreground">Mr. Rahul Verma</div>
            </div>
          </div>
          <dl className="divide-y divide-border">
            <Field label="Designation">Grievance Officer</Field>
            <Field label="On behalf of">{entity}</Field>
            <Field label="Email">
              <a
                href={`mailto:${email.support}`}
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                {email.support}
              </a>
            </Field>
            {phone.support && (
              <Field label="Phone">
                <a
                  href={`tel:${phone.support.replace(/\s+/g, '')}`}
                  className="font-medium text-primary underline-offset-2 hover:underline"
                >
                  {phone.support}
                </a>
              </Field>
            )}
            <Field label="Address">
              <address className="not-italic leading-relaxed">
                {regionalLines.map((line, i) => (
                  <span key={i} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </Field>
          </dl>
        </div>

        <p className="!text-[13px]">
          <strong>Note:</strong> The name and direct contact details of the Grievance Officer shown above are indicative
          and must be confirmed and formally appointed by {entity} before this page is published.
        </p>
      </section>

      <section id="scope">
        <h2>3. What You Can Raise</h2>
        <p>You may contact the Grievance Officer about matters such as:</p>
        <ul>
          <li>Membership registration, activation or card-issuance issues.</li>
          <li>Billing, payment, refund or cancellation concerns.</li>
          <li>Difficulties in availing a discount at a Partner (which we facilitate on a best-efforts basis).</li>
          <li>Privacy and personal-data concerns, or requests to exercise your rights under the Digital Personal Data Protection Act, 2023.</li>
          <li>Complaints about content on the Platform or suspected misuse of the service.</li>
        </ul>
      </section>

      <section id="how-to-file">
        <h2>4. How to File a Complaint</h2>
        <p>To file a grievance, you can:</p>
        <ul>
          <li>Email the Grievance Officer at <a href={`mailto:${email.support}`}>{email.support}</a> with "Grievance" in the subject line, or</li>
          <li>Write to the Grievance Officer at the {regional?.label || 'Regional Office'} address shown above.</li>
        </ul>
      </section>

      <section id="what-to-include">
        <h2>5. What to Include</h2>
        <p>To help us resolve your complaint quickly, please include:</p>
        <ul>
          <li>Your registered name, mobile number and email address.</li>
          <li>Your order or membership reference number, if available.</li>
          <li>A clear description of the issue, including relevant dates and the Partner involved (if applicable).</li>
          <li>Any supporting documents, screenshots or receipts.</li>
          <li>What outcome or resolution you are seeking.</li>
        </ul>
      </section>

      <section id="timelines">
        <h2>6. Acknowledgement &amp; Resolution</h2>
        <ul>
          <li>We will <strong>acknowledge</strong> your complaint within <strong>48 hours</strong> of receipt.</li>
          <li>We will endeavour to <strong>resolve</strong> your complaint within <strong>30 (thirty) days</strong> of receipt, in line with applicable law.</li>
          <li>If a complaint is complex and needs more time, we will keep you informed of its status and the expected timeline.</li>
        </ul>
      </section>

      <section id="escalation">
        <h2>7. Escalation</h2>
        <p>
          We aim to resolve every grievance to your satisfaction. If your complaint concerns the handling of your
          personal data and you are not satisfied with our response, you may escalate the matter to the{' '}
          <strong>Data Protection Board of India</strong> established under the Digital Personal Data Protection Act, 2023,
          in accordance with the process notified under that Act. For a broader understanding of how we handle your data,
          please see our <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </section>

      <section id="contact">
        <h2>8. Contact</h2>
        <p>For general assistance, you can also reach our support team:</p>
        <ul>
          <li><strong>{entity}</strong></li>
          <li>Email: <a href={`mailto:${email.support}`}>{email.support}</a>{email.info ? <> · <a href={`mailto:${email.info}`}>{email.info}</a></> : null}</li>
          {phone.support && <li>Phone: <a href={`tel:${phone.support.replace(/\s+/g, '')}`}>{phone.support}</a></li>}
        </ul>
      </section>
    </LegalPage>
  );
}
