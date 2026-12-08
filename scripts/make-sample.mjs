// Generates a fake Meesho-style label PDF for testing (fake data only).
// Usage: node scripts/make-sample.mjs out.pdf [pages]
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { writeFileSync } from 'node:fs';

const out = process.argv[2] ?? 'sample-labels.pdf';
const n = Number(process.argv[3] ?? 6);
const couriers = ['Delhivery', 'Valmo', 'Xpressbees', 'Shadowfax', 'Ekart Logistics'];
const skus = ['KURTI-RED-01', 'SAREE-BLU-22', 'TSHIRT-BLK-07'];
const sizes = ['M', 'L', 'Free Size', 'XL'];

const doc = await PDFDocument.create();
const font = await doc.embedFont(StandardFonts.Helvetica);
const bold = await doc.embedFont(StandardFonts.HelveticaBold);
for (let i = 0; i < n; i++) {
  const p = doc.addPage([595.28, 841.89]);
  const t = (s, x, y, size = 10, f = font) => p.drawText(s, { x, y, size, font: f });
  // Label box (top part)
  p.drawRectangle({ x: 20, y: 440, width: 555, height: 385, borderWidth: 1, borderColor: rgb(0, 0, 0) });
  t('Customer Address', 30, 805, 11, bold);
  t(`Test Customer ${i + 1}`, 30, 790);
  t('12 Sample Street, Test City 400001', 30, 776);
  t(couriers[i % couriers.length], 400, 805, 14, bold);
  t('Pickup', 400, 788);
  t('If undelivered, return to:', 30, 740, 9);
  t('Sample Seller Pvt Ltd', 30, 727, 9);
  t('SKU', 30, 560, 10, bold); t('Size', 230, 560, 10, bold); t('Qty', 300, 560, 10, bold); t('Color', 350, 560, 10, bold); t('Order No.', 430, 560, 10, bold);
  t(skus[i % skus.length], 30, 544); t(sizes[i % sizes.length], 230, 544); t(String((i % 2) + 1), 300, 544); t('Red', 350, 544); t(`1000${i}2345678901234_1`, 430, 544, 8);
  if (i % 3 === 0) { t('EXTRA-SKU-99', 30, 530); t('S', 230, 530); t('1', 300, 530); t('Blue', 350, 530); }
  // Invoice (bottom part)
  t('TAX INVOICE', 250, 410, 13, bold);
  t('Original For Recipient', 430, 410, 8);
  t('Bill To / Ship To', 30, 385, 10, bold);
  t('Description   HSN   Qty   Gross Amount   Total', 30, 340, 9);
  t(`${skus[i % skus.length]} ... 6104 ... 1 ... Rs. 499.00`, 30, 325, 9);
}
writeFileSync(out, await doc.save());
console.log('wrote', out, n, 'pages');
