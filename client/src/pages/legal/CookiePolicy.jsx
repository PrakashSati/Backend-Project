import { Link } from 'react-router-dom';
import LegalPage from '@/components/legal/LegalPage';
import { useConfig } from '@/lib/useConfig';

const SECTIONS = [
  { id: 'what', label: 'What Are Cookies' },
  { id: 'cookies-we-use', label: 'Cookies We Use' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'no-ads', label: 'What We Do Not Use' },
  { id: 'managing', label: 'Managing Your Cookies' },
  { id: 'consent', label: 'Consent' },
  { id: 'changes', label: 'Changes' },
  { id: 'contact', label: 'Contact' },
];

export default function CookiePolicy() {
  const config = useConfig();
  const brand = config.brand || 'Arogya Bachat';
  const entity = config.legalEntity || 'Arogyagati Solutions Pvt. Ltd.';
  const email = config.email || {};

  return (
    <LegalPage
      title="Cookie Policy"
      lastUpdated="16 July 2026"
      sections={SECTIONS}
      intro={`This Cookie Policy explains how ${brand} uses cookies and similar technologies on our website, and how you can control them.`}
    >
      <section id="what">
        <h2>1. What Are Cookies</h2>
        <p>
          Cookies are small text files that a website places on your device when you visit. They are widely used to make
          websites work, to keep you signed in, and to help site owners understand how their site is being used. Similar
          technologies, such as local storage, may be used for the same purposes. This Policy uses the word "cookies" to
          cover all of these.
        </p>
      </section>

      <section id="cookies-we-use">
        <h2>2. Cookies We Use</h2>
        <p>{brand} keeps its use of cookies deliberately minimal. We use two categories:</p>
        <ul>
          <li>
            <strong>Essential / session cookies</strong> — necessary for the website to function. These keep you securely
            signed in, protect against cross-site request forgery, remember basic preferences, and support the checkout
            flow. The site cannot work properly without them, so they cannot be switched off through our site.
          </li>
          <li>
            <strong>Analytics cookies</strong> — help us understand how visitors use the site so we can improve it. These
            are described in the next section.
          </li>
        </ul>
      </section>

      <section id="analytics">
        <h2>3. Analytics</h2>
        <p>
          We use <strong>Google Analytics</strong>, a web-analytics service provided by Google, to collect aggregated,
          statistical information about how our site is used — for example, which pages are visited and how visitors move
          through the site. Google Analytics sets its own cookies (such as <strong>_ga</strong>) and processes this data
          on our behalf. Where the feature is available, IP addresses are anonymised. We use this information only in
          aggregate to improve the Platform, and not to identify individual visitors. Google's use of data is governed by
          its own privacy and cookie policies.
        </p>
      </section>

      <section id="no-ads">
        <h2>4. What We Do Not Use</h2>
        <p>
          We do <strong>not</strong> use advertising cookies, and we do <strong>not</strong> serve third-party ads or
          participate in any advertising network on this site. We do not sell your browsing data. Our cookies are limited
          to the essential and analytics purposes described above.
        </p>
      </section>

      <section id="managing">
        <h2>5. Managing Your Cookies</h2>
        <ul>
          <li>You can control and delete cookies through your browser settings — most browsers let you block or remove cookies and warn you before accepting new ones.</li>
          <li>Please note that blocking essential cookies may prevent you from signing in or completing a purchase.</li>
          <li>To opt out of Google Analytics across websites, you can install Google's official browser opt-out add-on.</li>
        </ul>
      </section>

      <section id="consent">
        <h2>6. Consent</h2>
        <p>
          By continuing to use our website, you consent to our use of non-essential (analytics) cookies as described in
          this Policy. You can withdraw that consent at any time by disabling or deleting cookies through your browser as
          explained above. For more on how we handle personal data, see our <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </section>

      <section id="changes">
        <h2>7. Changes</h2>
        <p>
          We may update this Cookie Policy from time to time to reflect changes in the technologies we use or in the law.
          The revised Policy takes effect when posted, and we will update the "Last updated" date accordingly.
        </p>
      </section>

      <section id="contact">
        <h2>8. Contact</h2>
        <p>If you have any questions about our use of cookies, please contact us:</p>
        <ul>
          <li><strong>{entity}</strong></li>
          <li>Email: <a href={`mailto:${email.support}`}>{email.support}</a></li>
        </ul>
      </section>
    </LegalPage>
  );
}
