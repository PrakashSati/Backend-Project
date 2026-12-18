import Card from '../models/Card.js';
import Membership from '../models/Membership.js';
import Member from '../models/Member.js';
import ApiError, { asyncHandler } from '../utils/ApiError.js';
import { cardQrDataUrl } from '../services/membership.service.js';
import { renderCardPdf } from '../services/cardPdf.js';
import env from '../config/env.js';

// GET /cards/me — the logged-in member's current card + QR
export const myCard = asyncHandler(async (req, res) => {
  const membership = await Membership.findOne({ member: req.member._id }).sort({ createdAt: -1 });
  if (!membership) return res.json({ success: true, data: { card: null } });

  const card = await Card.findOne({ membership: membership._id });
  if (!card) return res.json({ success: true, data: { card: null } });

  const verifyUrl = `${env.clientOrigin}/verify/${card.verifyToken}`;
  const qr = await cardQrDataUrl(verifyUrl);

  res.json({
    success: true,
    data: {
      card: {
        cardId: card.cardId,
        holderName: card.holderName,
        planName: card.planName,
        validThru: card.validThru,
        coveredCount: card.coveredCount,
        design: card.design || 'emerald',
        status: membership.effectiveStatus(),
        verifyUrl,
        qr,
      },
    },
  });
});

// Allowed card themes — keep in sync with client/src/data/cardDesigns.js.
const CARD_DESIGN_IDS = ['emerald', 'royal', 'violet', 'midnight', 'gold'];

// PATCH /cards/me/design — the member switches their card's visual theme.
export const updateCardDesign = asyncHandler(async (req, res) => {
  const design = String(req.body?.design || '');
  if (!CARD_DESIGN_IDS.includes(design)) {
    throw ApiError.badRequest('Unknown card design', 'BAD_DESIGN');
  }
  const membership = await Membership.findOne({ member: req.member._id }).sort({ createdAt: -1 });
  const card = membership && (await Card.findOne({ membership: membership._id }));
  if (!card) throw ApiError.notFound('No card to update');
  card.design = design;
  await card.save();
  res.json({ success: true, data: { design } });
});

// GET /verify/:token — PUBLIC. Minimal disclosure: name, plan, status only.
// Never Aadhaar, address, or phone. Rate-limited against enumeration.
export const verifyCard = asyncHandler(async (req, res) => {
  const card = await Card.findOne({ verifyToken: req.params.token });
  if (!card) {
    return res.status(404).json({ success: false, error: 'Invalid membership card', code: 'CARD_NOT_FOUND' });
  }

  const membership = await Membership.findById(card.membership);
  const member = await Member.findById(card.member).select('status');

  // A deactivated account suspends the card regardless of validity.
  let status = membership ? membership.effectiveStatus() : 'expired';
  if (member?.status === 'deactivated') status = 'suspended';

  const verifyUrl = `${env.clientOrigin}/verify/${card.verifyToken}`;
  const qr = await cardQrDataUrl(verifyUrl);

  res.json({
    success: true,
    data: {
      valid: status === 'active',
      status, // active | expired | suspended | cancelled
      holderName: card.holderName,
      planName: card.planName,
      coveredCount: card.coveredCount,
      validThru: card.validThru,
      cardId: card.cardId,
      qr,
    },
  });
});

// GET /cards/pdf/:token — PUBLIC. Renders the membership card as a PDF (same
// non-sensitive disclosure as /verify). Used as the WhatsApp document header and
// as a direct download link. Token is an unguessable per-card secret.
export const cardPdf = asyncHandler(async (req, res) => {
  const card = await Card.findOne({ verifyToken: req.params.token });
  if (!card) throw ApiError.notFound('Card not found', 'CARD_NOT_FOUND');

  const membership = await Membership.findById(card.membership);
  const member = await Member.findById(card.member).select('status');
  let status = membership ? membership.effectiveStatus() : 'expired';
  if (member?.status === 'deactivated') status = 'suspended';

  const pdf = await renderCardPdf({
    verifyToken: card.verifyToken,
    holderName: card.holderName,
    planName: card.planName,
    cardId: card.cardId,
    validThru: card.validThru,
    coveredCount: card.coveredCount,
    design: card.design || 'emerald',
    status,
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="arogya-bachat-card-${card.cardId}.pdf"`);
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.send(pdf);
});
