// Client certificates / registrations shown on the About page for trust.
// Files live in client/public/documents/ (served at /documents/<file>, survives
// rebuilds). Add a preview `image` (PNG/JPG of the certificate) for a crisp
// thumbnail on every device — the PDF embed is only a desktop fallback.
export const DOCUMENTS = [
  {
    title: 'Startup India (DPIIT) Recognition',
    badge: 'Government of India · DPIIT',
    meta: 'Certificate No. DIPPXXXXXX · Valid to 2035',
    body:
      'Arogya Bachat (Example Health Solutions Private Limited) is officially recognised by the Department for Promotion of Industry and Internal Trade (DPIIT), Government of India, as a startup in the Healthcare & Lifesciences industry. Incorporated on 01 Jan 2025, this recognition affirms us as a genuine, government-registered Indian healthcare venture — committed to making quality care affordable for every family.',
    file: '/documents/startup-india-recognition.pdf',
    image: '/documents/startup-india-recognition.png',
  },
  {
    title: 'Certificate of Incorporation',
    badge: 'Ministry of Corporate Affairs · MCA',
    meta: 'CIN U00000XX0000PTC000000 · Incorporated 01 Jan 2025',
    body:
      'Example Health Solutions Private Limited is a company duly incorporated under the Companies Act, 2013 and registered with the Ministry of Corporate Affairs (MCA), Government of India. This certificate confirms Arogya Bachat as a legally-established Indian private limited company, headquartered in Mathura, Uttar Pradesh — giving every member the assurance that their healthcare membership is backed by a real, accountable, government-registered organisation working to make quality care affordable across India.',
    file: '/documents/certificate-of-incorporation.pdf',
    image: '/documents/certificate-of-incorporation.jpg',
  },
  // Add more here once provided:
  // { title: 'GST Registration Certificate', badge: '...', meta: 'GSTIN ...', body: '...',
  //   file: '/documents/gst-certificate.pdf', image: '/documents/gst-certificate.png' },
];
