export const IMG = {
  hero: './assets/images/hero-architecture.jpg',
  glassProducts: './assets/images/glass-products.jpg',
  glassFrosted: './assets/images/glass-frosted-reflective.jpg',
  aluSections: './assets/images/aluminium-sections.jpg',
  projOffice: './assets/images/project-office-partition.jpg',
  projSliding: './assets/images/project-residential-sliding.jpg',
  projShower: './assets/images/project-shower-glass.jpg',
  aboutWorkshop: './assets/images/about-workshop.jpg',
  workflowGuide: './assets/images/workflow-guide.jpg'
};

export function toFeet(value, unit) {
  const v = Number(value);
  if (!Number.isFinite(v) || v <= 0) return 0;
  switch (unit) {
    case 'Feet': return v;
    case 'Inches': return v / 12;
    case 'Millimetres': return v / 304.8;
    default: return v;
  }
}

export function unitShort(unit) {
  if (unit === 'Feet') return 'ft';
  if (unit === 'Inches') return 'in';
  if (unit === 'Millimetres') return 'mm';
  return unit || '';
}

export function round2(val) {
  return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
}

export function normalizeNumericInput(raw) {
  if (raw == null) return '';
  const str = String(raw);
  if (/^0+\d/.test(str)) return str.replace(/^0+(?=\d)/, '');
  return str;
}

export function calculateGlassItem({ width, height, unit, quantity, ratePerSqFt }) {
  const wFt = toFeet(width, unit);
  const hFt = toFeet(height, unit);
  const areaPerPiece = round2(wFt * hFt);
  const totalArea = round2(areaPerPiece * Number(quantity || 0));
  const basePrice = Math.round(totalArea * Number(ratePerSqFt || 0));
  return { areaPerPiece, totalArea, basePrice };
}

export function calculateAluminiumItem({ length, unit, quantity, ratePerRunFt }) {
  const lFt = toFeet(length, unit);
  const lengthPerPiece = round2(lFt);
  const totalLength = round2(lengthPerPiece * Number(quantity || 0));
  const basePrice = Math.round(totalLength * Number(ratePerRunFt || 0));
  return { lengthPerPiece, totalLength, basePrice };
}

export function getEffectivePrice(thicknessObj) {
  if (!thicknessObj) return 0;
  return thicknessObj.overridePrice != null && thicknessObj.overridePrice !== ''
    ? Number(thicknessObj.overridePrice)
    : Number(thicknessObj.price || 0);
}

export function getProductThicknessPrice(product, thicknessLabel) {
  if (!product) return 0;
  const found = (product.thicknesses || []).find((t) => t.label === thicknessLabel);
  if (found) return getEffectivePrice(found);
  if (product.thicknesses && product.thicknesses.length) {
    return getEffectivePrice(product.thicknesses[0]);
  }
  return Number(product.price || 0);
}

export function computeDocumentTotals(doc) {
  const items = (doc && doc.items) || [];
  const productSubtotal = items.reduce((sum, it) => sum + Number(it.total || 0), 0);
  const labour = Number((doc && doc.labourCharges) || 0);
  const installation = Number((doc && doc.installationCharges) || 0);
  const transport = Number((doc && doc.transportationCharges) || 0);
  const other = Number((doc && doc.otherCharges) || 0);
  const discount = Number((doc && doc.discount) || 0);
  const taxableBase = Math.max(0, productSubtotal + labour + installation + transport + other - discount);
  const gstPercent = Number((doc && doc.gstPercent) || 0);
  const gstAmount = Math.round((taxableBase * gstPercent) / 100);
  const grandTotal = Math.round(taxableBase + gstAmount);

  return {
    productSubtotal,
    labour,
    installation,
    transport,
    other,
    discount,
    taxableBase,
    gstPercent,
    gstAmount,
    grandTotal
  };
}

export function getInvoicePaymentSummary(payments, invoice) {
  const totals = computeDocumentTotals(invoice);
  const paid = (payments || [])
    .filter((p) => p.invoiceId === invoice.id)
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const balance = Math.max(0, totals.grandTotal - paid);
  let status = 'Unpaid';
  if (paid >= totals.grandTotal && totals.grandTotal > 0) status = 'Paid';
  else if (paid > 0) status = 'Partially Paid';

  return {
    grandTotal: totals.grandTotal,
    paidAmount: paid,
    balance,
    status
  };
}

export function getCustomerStats({ quotations = [], invoices = [], projects = [], payments = [] }, customerId) {
  const quotes = quotations.filter((q) => q.customerId === customerId);
  const invs = invoices.filter((i) => i.customerId === customerId);
  const prjs = projects.filter((p) => p.customerId === customerId);
  const pays = payments.filter((p) => p.customerId === customerId);

  let totalBusinessValue = 0;
  let totalPaid = 0;
  let outstanding = 0;

  invs.forEach((inv) => {
    const s = getInvoicePaymentSummary(payments, inv);
    totalBusinessValue += s.grandTotal;
    totalPaid += s.paidAmount;
    outstanding += s.balance;
  });

  const dates = [
    ...quotes.map((q) => q.date),
    ...invs.map((i) => i.date),
    ...pays.map((p) => p.date)
  ].filter(Boolean).sort();

  return {
    totalQuotations: quotes.length,
    totalInvoices: invs.length,
    completedProjects: prjs.filter((p) => p.status === 'Completed').length,
    pendingProjects: prjs.filter((p) => p.status !== 'Completed').length,
    totalBusinessValue,
    totalPaid,
    outstandingBalance: outstanding,
    lastTransactionDate: dates.length ? dates[dates.length - 1] : '—'
  };
}

export function formatINR(num) {
  const n = Number(num || 0);
  return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export function numberToWordsINR(num) {
  const n = Math.round(Number(num || 0));
  if (n === 0) return 'Zero Rupees Only';
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function twoDigits(v) {
    if (v < 20) return a[v];
    return b[Math.floor(v / 10)] + (v % 10 ? ' ' + a[v % 10] : '');
  }

  function convert(v) {
    if (v === 0) return '';
    if (v < 100) return twoDigits(v);
    if (v < 1000) return a[Math.floor(v / 100)] + ' Hundred' + (v % 100 ? ' ' + convert(v % 100) : '');
    if (v < 100000) return convert(Math.floor(v / 1000)) + ' Thousand' + (v % 1000 ? ' ' + convert(v % 1000) : '');
    if (v < 10000000) return convert(Math.floor(v / 100000)) + ' Lakh' + (v % 100000 ? ' ' + convert(v % 100000) : '');
    return convert(Math.floor(v / 10000000)) + ' Crore' + (v % 10000000 ? ' ' + convert(v % 10000000) : '');
  }

  return convert(n).trim() + ' Rupees Only';
}

export function splitBusinessHours(raw) {
  return String(raw || '')
    .split(/\s*\|\s*|\n+/)
    .map((part) => part.trim().replace(/^Sun:\s*/i, 'Sun : '))
    .filter(Boolean);
}

export const PUBLIC_DEFAULT_WHATSAPP = '919723618807';
export const PUBLIC_DEFAULT_EMAIL = 'siddheshwariglass23@gmail.com';

export function formatWhatsAppDigits(raw, fallback = '') {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return fallback;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function getWhatsAppHref(raw, text = '', fallback = PUBLIC_DEFAULT_WHATSAPP) {
  const digits = formatWhatsAppDigits(raw, fallback);
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function getMailtoHref(rawEmail, subject = '', body = '') {
  const email = (rawEmail && String(rawEmail).trim()) || PUBLIC_DEFAULT_EMAIL;
  const params = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${email}${params.length ? `?${params.join('&')}` : ''}`;
}
