import { z } from 'zod';
import Enquiry from '../models/Enquiry.js';
import { asyncHandler } from '../utils/ApiError.js';

const schema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().optional().or(z.literal('')),
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  city: z.string().max(60).optional(),
  subject: z.string().max(120).optional(),
  message: z.string().min(5).max(1000),
  // Honeypot — bots fill hidden fields; humans don't.
  website: z.string().max(0).optional(),
});

// POST /enquiries — public contact form. Stored in our DB (not a third party).
export const createEnquiry = asyncHandler(async (req, res) => {
  const data = schema.parse(req.body);
  if (data.website) return res.json({ success: true, message: 'Thanks!' }); // silently drop bots

  await Enquiry.create({
    name: data.name,
    email: data.email || undefined,
    mobile: data.mobile,
    city: data.city,
    subject: data.subject,
    message: data.message,
  });
  res.status(201).json({ success: true, message: "Thanks — we'll be in touch shortly." });
});
