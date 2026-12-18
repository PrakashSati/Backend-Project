import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import dayjs from 'dayjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import env from '../config/env.js';

// Company logo, embedded on the card front. Loaded once; falls back to a drawn
// "+" mark if the asset is missing so the PDF never fails to render.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
let LOGO = null;
try { LOGO = fs.readFileSync(path.join(__dirname, '../assets/logo-mark.png')); } catch { LOGO = null; }

// Server-side render of the membership card as a PDF — mirrors the on-site
// download at /account/card: a FRONT panel + a BACK panel (terms + contact) on a
// print-and-cut sheet. Carries NO sensitive data (same disclosure as /verify).

// Front / back gradient stops per design (hex approximations of the CSS HSL
// gradients in client/src/data/cardDesigns.js). Fallback = emerald.
const FRONT = {
  emerald: ['#0e4aa0', '#2aa199', '#27a45f'],
  royal: ['#12246b', '#137ae6', '#0eaee8'],
  violet: ['#4a238b', '#c72597', '#f2622a'],
  midnight: ['#101a2e', '#22384f', '#1d9fb0'],
  gold: ['#3b2917', '#8f6a2b', '#e8b53a'],
};
const BACK = {
  emerald: ['#0c3c82', '#1b5f53'],
  royal: ['#0e1b52', '#1c3a56'],
  violet: ['#3a1c6e', '#5e2452'],
  midnight: ['#0b1220', '#1a2a3d'],
  gold: ['#2a1c10', '#5e4620'],
};
const statusColor = (s) =>
  ({ active: '#34d399', pending: '#fbbf24', expired: '#fbbf24', suspended: '#f87171', cancelled: '#f87171' }[s] || '#34d399');

// Draw the FRONT face into the box (x, y, w, h).
function drawFront(doc, x, y, w, h, card, qrBuf) {
  const r = 16;
  const stops = FRONT[card.design] || FRONT.emerald;
  doc.save();
  doc.roundedRect(x, y, w, h, r).clip();
  const g = doc.linearGradient(x, y, x + w, y + h);
  g.stop(0, stops[0]).stop(0.55, stops[1]).stop(1, stops[2]);
  doc.rect(x, y, w, h).fill(g);
  doc.save().opacity(0.16).circle(x + w - 10, y + 6, 70).fill('#ffffff').restore();

  const pad = 18;
  // brand
  doc.roundedRect(x + pad, y + pad, 24, 24, 6).fill('#ffffff');
  if (LOGO) {
    doc.image(LOGO, x + pad + 3, y + pad + 3, { fit: [18, 18], align: 'center', valign: 'center' });
  } else {
    doc.fillColor(stops[0]).font('Helvetica-Bold').fontSize(15).text('+', x + pad, y + pad + 4, { width: 24, align: 'center' });
  }
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(11).text('Arogya Bachat', x + pad + 32, y + pad);
  doc.fillColor('#ffffff').opacity(0.75).font('Helvetica').fontSize(6).text('HEALTH MEMBERSHIP', x + pad + 32, y + pad + 13, { characterSpacing: 1.5 });
  doc.opacity(1);
  // status
  const pw = 54;
  doc.roundedRect(x + w - pad - pw, y + pad, pw, 15, 7.5).fill(statusColor(card.status));
  doc.fillColor('#06281f').font('Helvetica-Bold').fontSize(7).text(String(card.status || 'active').toUpperCase(), x + w - pad - pw, y + pad + 4, { width: pw, align: 'center' });

  // member
  doc.fillColor('#ffffff').opacity(0.6).font('Helvetica').fontSize(6).text('MEMBER', x + pad, y + h * 0.44, { characterSpacing: 1 });
  doc.opacity(1).font('Helvetica-Bold').fontSize(15).fillColor('#ffffff').text(card.holderName || 'Member', x + pad, y + h * 0.44 + 8, { width: w - pad * 2 - 80, lineBreak: false, ellipsis: true });
  doc.font('Helvetica').fontSize(8).opacity(0.9).text(`${card.planName || 'Membership'}   •   ${card.coveredCount || 1} members`, x + pad, y + h * 0.44 + 26);
  doc.opacity(1);

  // card no + valid
  const ry = y + h - 44;
  doc.fillColor('#ffffff').opacity(0.5).font('Helvetica').fontSize(6).text('CARD NO.', x + pad, ry, { characterSpacing: 1 });
  doc.opacity(1).font('Helvetica-Bold').fontSize(10).text(card.cardId || '—', x + pad, ry + 9);
  doc.opacity(0.5).font('Helvetica').fontSize(6).text('VALID THRU', x + pad + 130, ry, { characterSpacing: 1 });
  doc.opacity(1).font('Helvetica-Bold').fontSize(10).text(card.validThru ? dayjs(card.validThru).format('DD MMM YYYY') : '—', x + pad + 130, ry + 9);

  // QR
  const qs = 62;
  const qx = x + w - pad - qs;
  const qy = y + h - pad - qs;
  doc.roundedRect(qx - 4, qy - 4, qs + 8, qs + 8, 6).fill('#ffffff');
  doc.image(qrBuf, qx, qy, { width: qs, height: qs });
  doc.restore();
}

// Draw the BACK face (magnetic strip + terms + contact) into the box.
function drawBack(doc, x, y, w, h, card) {
  const r = 16;
  const stops = BACK[card.design] || BACK.emerald;
  doc.save();
  doc.roundedRect(x, y, w, h, r).clip();
  const g = doc.linearGradient(x, y, x + w, y + h);
  g.stop(0, stops[0]).stop(1, stops[1]);
  doc.rect(x, y, w, h).fill(g);
  // magnetic strip
  doc.rect(x, y + 20, w, 26).fill('#000000');

  const pad = 18;
  let ty = y + 62;
  doc.fillColor('#ffffff').opacity(0.7).font('Helvetica-Bold').fontSize(7).text('MEMBERSHIP TERMS', x + pad, ty, { characterSpacing: 1.2 });
  doc.opacity(0.9).font('Helvetica').fontSize(7.5).fillColor('#ffffff');
  const terms = [
    'A discount membership — not insurance.',
    'Show this card before billing to claim your discount.',
    'Non-transferable · valid only for the named members.',
    'Discounts vary by partner, service & location.',
  ];
  ty += 14;
  terms.forEach((t) => { doc.text(`•  ${t}`, x + pad, ty, { width: w - pad * 2 }); ty += 12; });

  // contact footer
  doc.opacity(0.25).moveTo(x + pad, y + h - 26).lineTo(x + w - pad, y + h - 26).lineWidth(0.5).stroke('#ffffff');
  doc.opacity(0.9).font('Helvetica').fontSize(7.5).fillColor('#ffffff').text('arogyabachat.com', x + pad, y + h - 18);
  doc.text('support@arogyabachat.com', x + w / 2, y + h - 18, { width: w / 2 - pad, align: 'right' });
  doc.restore();
}

function dashedCut(doc, x, y, w, h) {
  doc.save().dash(3, { space: 2.5 }).lineWidth(0.6).roundedRect(x - 6, y - 6, w + 12, h + 12, 20).stroke('#c7ccd1').undash().restore();
}

// Renders the front+back card PDF and resolves a Buffer.
export async function renderCardPdf(card) {
  const verifyUrl = `${env.clientOrigin}/verify/${card.verifyToken}`;
  const qrBuf = await QRCode.toBuffer(verifyUrl, {
    margin: 1, width: 220, errorCorrectionLevel: 'M', color: { dark: '#0f2e2a', light: '#ffffff' },
  });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 0, info: { Title: `Arogya Bachat card ${card.cardId || ''}` } });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const PW = doc.page.width; // 595
    const cardW = 360;
    const cardH = Math.round(cardW / 1.6); // 225
    const cx = Math.round((PW - cardW) / 2);

    doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(16).text('Your Arogya Bachat membership card', 0, 46, { width: PW, align: 'center' });

    // FRONT
    let y = 96;
    doc.fillColor('#64748b').font('Helvetica').fontSize(8).text('FRONT', cx - 6, y - 14, { characterSpacing: 1 });
    dashedCut(doc, cx, y, cardW, cardH);
    drawFront(doc, cx, y, cardW, cardH, card, qrBuf);

    // BACK
    y = y + cardH + 54;
    doc.fillColor('#64748b').font('Helvetica').fontSize(8).text('BACK', cx - 6, y - 14, { characterSpacing: 1 });
    dashedCut(doc, cx, y, cardW, cardH);
    drawBack(doc, cx, y, cardW, cardH, card);

    // instructions
    doc.fillColor('#94a3b8').font('Helvetica').fontSize(8.5)
      .text('Print at 100% (actual size) · cut out both panels along the dashed lines · glue them back-to-back for a real card.',
        60, y + cardH + 40, { width: PW - 120, align: 'center' });

    doc.end();
  });
}
