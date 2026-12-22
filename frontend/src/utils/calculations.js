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

const EMAIL_TYPO_SUGGESTIONS = {
  'gamil.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.om': 'gmail.com',
  'gmail.cpm': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yhoo.com': 'yahoo.com',
  'yahoo.cm': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'yahoo.om': 'yahoo.com',
  'ymil.com': 'ymail.com',
  'ymial.com': 'ymail.com',
  'ymail.cm': 'ymail.com',
  'ymail.con': 'ymail.com',
  'ymail.co': 'ymail.com',
  'hotmal.com': 'hotmail.com',
  'hotmai.com': 'hotmail.com',
  'hotnail.com': 'hotmail.com',
  'hotmail.cm': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'outlook.cm': 'outlook.com',
  'outlook.con': 'outlook.com',
  'iclud.com': 'icloud.com',
  'icoud.com': 'icloud.com',
  'icloud.cm': 'icloud.com',
  'rediffmal.com': 'rediffmail.com',
  'redifmail.com': 'rediffmail.com'
};

/**
 * Validates customer mobile numbers: rejects any letters/alphabets and ensures 10-15 digits.
 */
export function validateContactMobile(raw) {
  const val = String(raw || '').trim();
  if (!val) return 'Mobile number is required.';
  if (/[a-zA-Z\p{L}]/u.test(val)) {
    return 'Mobile number must not contain any alphabets (letters). Enter digits only.';
  }
  if (/[^0-9+\-\s()]/.test(val)) {
    return 'Mobile number can only include digits, spaces, +, or - (no special characters).';
  }
  const digits = val.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return 'Enter a valid 10 to 15 digit mobile number.';
  }
  if (/^0+$/.test(digits) || /^(\d)\1{9,}$/.test(digits)) {
    return 'Please enter a valid reachable mobile number.';
  }
  return '';
}

/**
 * Validates customer email addresses including well-known providers (@gmail.com, @yahoo.com, @ymail.com, etc.)
 * and legitimate company domains, while catching malformed formats and common domain typos.
 */
export function validateContactEmail(raw) {
  const val = String(raw || '').trim();
  if (!val) return 'Email address is required.';
  if (/\s/.test(val)) return 'Email address must not contain spaces.';

  const parts = val.split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return 'Enter a valid email address (e.g. name@gmail.com, @yahoo.com, @ymail.com).';
  }

  const [localPart, rawDomain] = parts;
  const domain = rawDomain.toLowerCase();

  if (localPart.includes('..') || !/^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]*[a-zA-Z0-9])?$/.test(localPart)) {
    return 'Enter a valid email username before @.';
  }

  if (EMAIL_TYPO_SUGGESTIONS[domain]) {
    return `Invalid email domain "@${domain}". Did you mean "@${EMAIL_TYPO_SUGGESTIONS[domain]}"?`;
  }

  if (domain.includes('..') || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,12}$/.test(domain)) {
    return 'Enter a valid email address with a complete domain (e.g. @gmail.com, @yahoo.com, @ymail.com).';
  }

  const tld = domain.slice(domain.lastIndexOf('.') + 1);
  if (tld.length < 2) {
    return 'Email domain must end with a valid extension (e.g. .com, .in, .org).';
  }

  return '';
}

export const SALES_RANGE_OPTIONS = [
  { key: '2m', label: '2M', title: 'Last 2 Months Billing', shortTitle: '2M', months: 2 },
  { key: '3m', label: '3M', title: 'Last 3 Months Billing', shortTitle: '3M', months: 3 },
  { key: '4m', label: '4M', title: 'Last 4 Months Billing', shortTitle: '4M', months: 4 },
  { key: '5m', label: '5M', title: 'Last 5 Months Billing', shortTitle: '5M', months: 5 },
  { key: '6m', label: '6M', title: 'Last 6 Months Billing', shortTitle: '6M', months: 6 },
  { key: '7m', label: '7M', title: 'Last 7 Months Billing', shortTitle: '7M', months: 7 },
  { key: '8m', label: '8M', title: 'Last 8 Months Billing', shortTitle: '8M', months: 8 },
  { key: '9m', label: '9M', title: 'Last 9 Months Billing', shortTitle: '9M', months: 9 },
  { key: '10m', label: '10M', title: 'Last 10 Months Billing', shortTitle: '10M', months: 10 },
  { key: '11m', label: '11M', title: 'Last 11 Months Billing', shortTitle: '11M', months: 11 },
  { key: '1y', label: '1Y', title: 'Last 1 Year Billing', shortTitle: '1Y', months: 12 },
  { key: '2y', label: '2Y', title: 'Last 2 Years Billing', shortTitle: '2Y', months: 24 }
];

export function formatCompactINR(amount) {
  const n = Math.round(Number(amount || 0));
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1).replace(/\.0$/, '')}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return `₹${n}`;
}
