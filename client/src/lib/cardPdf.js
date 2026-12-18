// Builds the print-and-cut A4 membership-card PDF (front + back) from two card
// faces already rendered on the page. Shared by the member's "My Card" page and
// the admin member-detail page so both produce the identical downloadable card.
export async function buildCardSheet(frontEl, backEl) {
  const [{ toPng }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')]);
  // Pass the element's exact rendered size so html-to-image never truncates the
  // bottom (it otherwise mis-measures CSS aspect-ratio boxes and clips the
  // rounded lower edge). cacheBust avoids stale QR images.
  const shot = (el) => toPng(el, {
    pixelRatio: 3,
    cacheBust: true,
    width: el.offsetWidth,
    height: el.offsetHeight,
  });
  const [frontUrl, backUrl] = await Promise.all([shot(frontEl), shot(backEl)]);

  // A4 sheet so any home printer handles it and nothing gets clipped.
  const W = 85.6, H = 53.5;        // ISO/IEC 7810 CR80 — standard card size (mm)
  const pageW = 210;               // A4 portrait
  const x = (pageW - W) / 2;       // centre the cards horizontally
  const y1 = 34, gap = 18, y2 = y1 + H + gap;
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Heading
  pdf.setFontSize(14);
  pdf.setTextColor(20);
  pdf.text('Your Arogya Bachat membership card', pageW / 2, 20, { align: 'center' });

  // Dashed cut guides around each panel.
  pdf.setDrawColor(170);
  pdf.setLineWidth(0.2);
  pdf.setLineDashPattern([1.2, 1.2], 0);
  pdf.rect(x - 2, y1 - 2, W + 4, H + 4);
  pdf.rect(x - 2, y2 - 2, W + 4, H + 4);
  pdf.setLineDashPattern([], 0);

  pdf.addImage(frontUrl, 'PNG', x, y1, W, H);
  pdf.addImage(backUrl, 'PNG', x, y2, W, H);

  // Face labels + how-to.
  pdf.setFontSize(8);
  pdf.setTextColor(150);
  pdf.text('FRONT', x, y1 - 4);
  pdf.text('BACK', x, y2 - 4);
  pdf.setFontSize(10);
  pdf.setTextColor(100);
  pdf.text(
    'Print at 100% (actual size) · cut out both panels along the dashed lines · glue them back-to-back for a real card.',
    pageW / 2,
    y2 + H + 16,
    { align: 'center', maxWidth: 150 }
  );

  return pdf;
}
