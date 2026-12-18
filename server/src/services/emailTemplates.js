import { business } from '../config/business.js';

// Branded, email-client-safe HTML templates (table layout + inline styles so
// they render consistently in Gmail, Outlook, Apple Mail, etc.). Every email
// also carries a plain-text version for deliverability.

const BRAND = business.brand;
const SUPPORT = business.email.support;
const PHONE = business.phone.support;
const SITE = 'https://arogyabachat.com';

// Shared shell: brand header → content → footer (disclaimer + contact).
function shell({ heading, intro, code, codeLabel, minutes, note, ctaText, ctaUrl }) {
  const preheader = code ? `${code} — your ${BRAND} code (valid ${minutes} min)` : heading;
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${heading}</title></head>
<body style="margin:0;padding:0;background:#f4f6f8;">
  <span style="display:none;max-height:0;overflow:hidden;opacity:0;color:#f4f6f8;">${preheader}</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f8;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e6eaf0;font-family:Arial,Helvetica,sans-serif;">
        <tr><td style="background:#1358d8;background:linear-gradient(90deg,#1358d8,#17a673);padding:20px 28px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="padding-right:12px;vertical-align:middle;">
              <img src="${SITE}/img/logo-mark.png" width="44" height="44" alt="Arogya Bachat" style="display:block;border-radius:10px;background:#ffffff;" />
            </td>
            <td style="vertical-align:middle;">
              <span style="color:#ffffff;font-size:20px;font-weight:800;letter-spacing:.3px;">Arogya <span style="color:#c9f4e2;">Bachat</span></span>
              <span style="color:#dbe8ff;font-size:11px;display:block;margin-top:3px;text-transform:uppercase;letter-spacing:1.6px;">Health Membership</span>
            </td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:32px 28px 10px;">
          <h1 style="margin:0 0 10px;font-size:20px;color:#0f172a;">${heading}</h1>
          <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#475569;">${intro}</p>
          ${code ? `
          <div style="text-align:center;margin:8px 0 22px;">
            <div style="font-size:12px;text-transform:uppercase;letter-spacing:1.6px;color:#94a3b8;margin-bottom:10px;">${codeLabel || 'Your code'}</div>
            <div style="display:inline-block;background:#eef4ff;border:1px solid #d7e5ff;border-radius:12px;padding:14px 24px;font-size:34px;font-weight:800;letter-spacing:10px;color:#1358d8;">${code}</div>
            <div style="font-size:13px;color:#64748b;margin-top:12px;">Valid for ${minutes} minutes</div>
          </div>` : ''}
          ${ctaText && ctaUrl ? `
          <div style="text-align:center;margin:6px 0 22px;">
            <a href="${ctaUrl}" style="display:inline-block;background:#1358d8;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:12px 26px;border-radius:10px;">${ctaText}</a>
          </div>` : ''}
          ${note ? `<p style="margin:0 0 6px;font-size:13px;line-height:1.6;color:#94a3b8;">${note}</p>` : ''}
        </td></tr>
        <tr><td style="padding:18px 28px 26px;border-top:1px solid #eef1f5;">
          <p style="margin:0 0 10px;font-size:12px;line-height:1.6;color:#94a3b8;">${business.notInsuranceDisclaimer}</p>
          <p style="margin:0;font-size:12px;line-height:1.7;color:#64748b;">
            Need help? <a href="mailto:${SUPPORT}" style="color:#1358d8;text-decoration:none;">${SUPPORT}</a> &middot; ${PHONE}<br>
            <a href="${SITE}" style="color:#1358d8;text-decoration:none;">arogyabachat.com</a> &middot; ${business.legalEntity}
          </p>
        </td></tr>
      </table>
      <p style="margin:14px 0 0;font-size:11px;color:#b0b8c4;font-family:Arial,sans-serif;">&copy; ${BRAND}. Automated message — please don't reply.</p>
    </td></tr>
  </table>
</body>
</html>`;
}

export function verificationEmail({ name, code, minutes = 10 }) {
  return {
    subject: `${code} is your ${BRAND} verification code`,
    text: `Hi ${name || 'there'},\n\nYour ${BRAND} verification code is: ${code}\nIt is valid for ${minutes} minutes.\n\nIf you didn't request this, you can safely ignore this email.\n\n— Team ${BRAND}`,
    html: shell({
      heading: 'Verify your account',
      intro: `Hi ${name || 'there'}, use the code below to verify your ${BRAND} account and unlock your membership dashboard.`,
      code, codeLabel: 'Verification code', minutes,
      note: `If you didn't request this, you can safely ignore this email.`,
    }),
  };
}

export function cardActivatedEmail({ name, planName, cardId, validThru }) {
  const validStr = validThru ? new Date(validThru).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
  const details =
    `Card No: ${cardId}\n` +
    `Plan: ${planName || 'Membership'}\n` +
    (validStr ? `Valid thru: ${validStr}\n` : '');
  return {
    subject: `🎉 Your ${BRAND} card is now active`,
    text: `Hi ${name || 'there'},\n\nGreat news — your ${BRAND} membership card is verified and ACTIVE. You can now show it at any partner hospital, lab or pharmacy to claim your discount.\n\n${details}\nView & download your card: ${SITE}/account/card\n\n— Team ${BRAND}`,
    html: shell({
      heading: 'Your card is now active 🎉',
      intro: `Hi ${name || 'there'}, great news — your ${BRAND} membership is verified and your card is <strong>ACTIVE</strong>. Show it at any partner hospital, lab or pharmacy to claim your discount.<br><br><strong>Card No:</strong> ${cardId}<br><strong>Plan:</strong> ${planName || 'Membership'}${validStr ? `<br><strong>Valid thru:</strong> ${validStr}` : ''}`,
      ctaText: 'View & download my card',
      ctaUrl: `${SITE}/account/card`,
      note: 'Keep your card handy on your phone — the QR code is all a partner needs.',
    }),
  };
}

export function cardSuspendedEmail({ name, cardId, reason }) {
  return {
    subject: `Your ${BRAND} card has been suspended`,
    text: `Hi ${name || 'there'},\n\nYour ${BRAND} membership card (${cardId}) has been temporarily suspended and will not work at partners for now.\n${reason ? `Reason: ${reason}\n` : ''}\nIf you think this is a mistake, please contact support at ${SUPPORT} or ${PHONE}.\n\n— Team ${BRAND}`,
    html: shell({
      heading: 'Your card has been suspended',
      intro: `Hi ${name || 'there'}, your ${BRAND} membership card <strong>${cardId}</strong> has been <strong>temporarily suspended</strong> and won't work at partners for now.${reason ? `<br><br><strong>Reason:</strong> ${reason}` : ''}<br><br>If you think this is a mistake, please reach out to support.`,
      note: `Contact us: ${SUPPORT} · ${PHONE}`,
    }),
  };
}

export function passwordResetEmail({ name, code, minutes = 15 }) {
  return {
    subject: `${code} is your ${BRAND} password reset code`,
    text: `Hi ${name || 'there'},\n\nUse this code to reset your ${BRAND} password: ${code}\nIt is valid for ${minutes} minutes.\n\nIf you didn't request this, you can safely ignore this email — your password stays unchanged.\n\n— Team ${BRAND}`,
    html: shell({
      heading: 'Reset your password',
      intro: `Hi ${name || 'there'}, use the code below to set a new password for your ${BRAND} account.`,
      code, codeLabel: 'Reset code', minutes,
      note: `If you didn't request this, you can safely ignore this email — your password stays unchanged.`,
    }),
  };
}
