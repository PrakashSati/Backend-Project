import mongoose from 'mongoose';

// Contact/enquiry submissions (U5). Stored in OUR database and surfaced in admin
// — never emailed to a third-party SaaS inbox as the old site did.
const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    mobile: { type: String, required: true, trim: true },
    city: { type: String, trim: true },
    subject: { type: String, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['new', 'handled'], default: 'new', index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Enquiry', enquirySchema);
