import React, { useState, useEffect } from 'react';
import { formatINR, formatWhatsAppDigits, getWhatsAppHref, IMG } from '../utils/calculations';

export function LogoSVG({ light = false }) {
  const stroke = light ? '#FFFFFF' : '#0F2744';
  const accent = light ? '#60A5FA' : '#1D5B9B';
  return (
    <svg className="brand-logo-svg" width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect
        x="3" y="4" width="20" height="28" rx="2"
        className={light ? undefined : 'logo-svg-stroke'}
        stroke={stroke} strokeWidth="2.4"
      />
      <path d="M13 4V32" className={light ? undefined : 'logo-svg-accent'} stroke={accent} strokeWidth="2" />
      <path
        d="M23 11H32V32H17"
        className={light ? undefined : 'logo-svg-stroke'}
        stroke={stroke} strokeWidth="2.4" strokeLinejoin="round"
      />
      <path
        d="M7 11L11 7M7 16L12 11"
        className={light ? undefined : 'logo-svg-accent'}
        stroke={accent} strokeWidth="1.6" strokeLinecap="round"
      />
    </svg>
  );
}

export function ThemeIconButton({ theme, onToggle }) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      className={`theme-icon-btn ${isDark ? 'is-dark' : 'is-light'}`}
      onClick={onToggle}
      role="switch"
      aria-checked={isDark ? 'true' : 'false'}
      aria-label={`Toggle ${isDark ? 'Light' : 'Dark'} Mode`}
      title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
    >
      <svg
        className="theme-icon-sun"
        width="20" height="20" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2.1"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4.2" />
        <line x1="12" y1="2.2" x2="12" y2="4.6" /><line x1="12" y1="19.4" x2="12" y2="21.8" />
        <line x1="4.93" y1="4.93" x2="6.76" y2="6.76" /><line x1="17.24" y1="17.24" x2="19.07" y2="19.07" />
        <line x1="2.2" y1="12" x2="4.6" y2="12" /><line x1="19.4" y1="12" x2="21.8" y2="12" />
        <line x1="4.93" y1="19.07" x2="6.76" y2="17.24" /><line x1="17.24" y1="6.76" x2="19.07" y2="4.93" />
      </svg>
      <svg className="theme-icon-moon" width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646z" />
      </svg>
    </button>
  );
}

export function StatusBadge({ status }) {
  const s = String(status || '');
  let cls = 'badge-silver';
  if (['Paid', 'Completed', 'Active', 'Accepted', 'Published'].includes(s)) cls = 'badge-success';
  else if (['Partially Paid', 'Sent', 'In Progress', 'Converted to Invoice', 'Pending'].includes(s)) cls = 'badge-navy';
  else if (['Unpaid', 'Rejected', 'Expired'].includes(s)) cls = 'badge-danger';
  return <span className={`badge ${cls}`}>{s}</span>;
}

export function OpeningCurtain({ visible, opening }) {
  if (!visible) return null;
  return (
    <div id="opening-curtain" className={`opening-curtain ${opening ? 'opening' : ''}`} aria-hidden="true">
      <div className="curtain-pane curtain-left">
        <div className="curtain-glint" />
        <div className="curtain-mullion-right" />
      </div>
      <div className="curtain-pane curtain-right">
        <div className="curtain-glint" />
        <div className="curtain-mullion-left" />
      </div>
      <div className="curtain-center-mark">
        <div className="curtain-logo-ring">
          <svg width="42" height="42" viewBox="0 0 36 36" fill="none">
            <rect x="3" y="4" width="20" height="28" rx="2" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M13 4V32" stroke="#60A5FA" strokeWidth="2" />
            <path d="M23 11H32V32H17" stroke="#FFFFFF" strokeWidth="2.2" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="curtain-brand-name">SIDDESHWARI GLASS &amp; ALUMINIUM</div>
        <div className="curtain-brand-sub">PRECISION ARCHITECTURAL SYSTEMS</div>
        <div className="curtain-progress-track">
          <div className="curtain-progress-fill" />
        </div>
      </div>
    </div>
  );
}

export function ScrollTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 200);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      id="scroll-top-btn"
      className={`scroll-top-btn no-print ${visible ? 'visible' : ''}`}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      title="Back to top"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="18 15 12 9 6 15" />
      </svg>
    </button>
  );
}

export function ToastStack({ toasts, onDismiss }) {
  return (
    <div className="toast-stack no-print" id="toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type || 'info'} ${t.closing ? 'toast-exit' : ''}`}>
          <span>{t.message}</span>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: '0 2px' }}
            onClick={() => onDismiss(t.id)}
            aria-label="Close"
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}

export function LightboxModal({ lightbox, onClose }) {
  const [idx, setIdx] = useState(lightbox ? lightbox.startIndex || 0 : 0);

  useEffect(() => {
    if (lightbox) setIdx(lightbox.startIndex || 0);
  }, [lightbox]);

  if (!lightbox || !lightbox.images || !lightbox.images.length) return null;
  const images = lightbox.images;
  const safeIdx = Math.min(Math.max(idx, 0), images.length - 1);

  return (
    <div className="modal-backdrop open no-print" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog wide" role="dialog" aria-modal="true">
        <div className="modal-header">
          <h3 className="card-title">{lightbox.caption ? `${lightbox.caption} (${safeIdx + 1} / ${images.length})` : `Project Image (${safeIdx + 1} / ${images.length})`}</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">&times;</button>
        </div>
        <div className="modal-body">
          <div style={{ textAlign: 'center', background: '#0F172A', borderRadius: 6, padding: 12 }}>
            <img src={images[safeIdx]} alt="Full preview" style={{ maxHeight: '66vh', margin: '0 auto', borderRadius: 4, objectFit: 'contain' }} />
          </div>
          {images.length > 1 && (
            <div className="flex-between mt-12">
              <button className="btn btn-outline btn-sm" onClick={() => setIdx((safeIdx - 1 + images.length) % images.length)}>&larr; Previous</button>
              <span className="text-sm text-muted">Image {safeIdx + 1} of {images.length}</span>
              <button className="btn btn-outline btn-sm" onClick={() => setIdx((safeIdx + 1) % images.length)}>Next &rarr;</button>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary btn-sm" onClick={onClose}>Close Preview</button>
        </div>
      </div>
    </div>
  );
}

export function WhatsAppShareModal({ data, settings, onClose, showToast }) {
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!data) return;
    const customerDigits = formatWhatsAppDigits(data.customerPhone, '');
    setPhone(customerDigits ? (customerDigits.length === 12 && customerDigits.startsWith('91') ? `+91 ${customerDigits.slice(2)}` : `+${customerDigits}`) : '');

    if (data.customMessage) {
      setMsg(data.customMessage);
      return;
    }

    const lines = [
      `Hello ${data.customerName || 'Sir/Madam'},`,
      '',
      `Greetings from *${settings?.companyName || 'Siddeshwari Glass & Aluminium Co.'}*!`,
      `Please find your *${data.docType || 'Bill'}* details below:`,
      ''
    ];
    if (data.docNumber) lines.push(`• ${data.docType || 'Document'} No: *${data.docNumber}*`);
    if (data.totalAmount !== undefined && data.totalAmount !== null) lines.push(`• Total Amount: *${formatINR(data.totalAmount)}*`);
    if (data.summaryText) lines.push(`• Summary: ${data.summaryText}`);
    lines.push('', 'Please let us know if you need any further details or assistance.', 'Thank you!');
    setMsg(lines.join('\n'));
  }, [data, settings]);

  if (!data) return null;
  const normalizedDigits = formatWhatsAppDigits(phone, '');
  const hasValidRecipient = normalizedDigits.length >= 10;
  const hasRegisteredPhone = Boolean(formatWhatsAppDigits(data.customerPhone, ''));
  const waHref = hasValidRecipient ? getWhatsAppHref(normalizedDigits, msg, '') : '#';

  return (
    <div className="modal-backdrop open no-print" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" role="dialog" aria-modal="true">
        <div className="modal-header">
          <h3 className="card-title">Send {data.docType || 'Bill'} on WhatsApp</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">&times;</button>
        </div>
        <div className="modal-body">
          {hasRegisteredPhone ? (
            <div className="demo-banner mb-16" style={{ borderLeftColor: 'var(--success)', background: 'var(--success-bg)', color: 'var(--success)' }}>
              <div>
                <strong>Registered Customer Recipient:</strong> Sending directly to <strong>{data.customerName || 'Customer'}</strong> ({phone}).
              </div>
            </div>
          ) : (
            <div className="demo-banner mb-16" style={{ borderLeftColor: 'var(--warning)', background: 'var(--warning-bg)', color: 'var(--warning)' }}>
              <div>
                <strong>No Customer Number Linked:</strong> Select or register this customer in Customer Management, or enter their 10-digit WhatsApp number below.
              </div>
            </div>
          )}
          <div className="form-group mb-12">
            <label className="form-label">Registered Customer WhatsApp Number <span className="req">*</span></label>
            <input
              className="form-control"
              placeholder="Enter customer 10-digit mobile / WhatsApp number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">WhatsApp Bill / Message Preview</label>
            <textarea className="form-control" rows={9} value={msg} onChange={(e) => setMsg(e.target.value)} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <a
            className="btn btn-whatsapp"
            href={waHref}
            target={hasValidRecipient ? '_blank' : undefined}
            rel="noopener noreferrer"
            onClick={(e) => {
              if (!hasValidRecipient) {
                e.preventDefault();
                showToast('Please enter a valid 10-digit registered customer WhatsApp number.', 'error');
                return;
              }
              showToast(`Opening WhatsApp for ${data.customerName || 'customer'}...`, 'success');
            }}
          >
            Send on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

export function PdfPrintModal({ data, onClose }) {
  if (!data) return null;
  return (
    <div className="modal-backdrop open no-print" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" role="dialog" aria-modal="true">
        <div className="modal-header">
          <h3 className="card-title">Download {data.docType} PDF</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">&times;</button>
        </div>
        <div className="modal-body">
          <div className="demo-banner mb-16">
            <span><strong>A4 Print / Save as PDF:</strong> Trigger your browser print dialog below and choose <em>"Save as PDF"</em> to export the formatted A4 document cleanly.</span>
          </div>
          <p className="text-sm text-secondary mb-12">Document Reference: <strong>{data.docNumber}</strong></p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Close</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              onClose();
              setTimeout(() => window.print(), 150);
            }}
          >
            Generate &amp; Print PDF
          </button>
        </div>
      </div>
    </div>
  );
}

export function WorkflowGuideModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop open no-print" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog wide" role="dialog" aria-modal="true">
        <div className="modal-header">
          <h3 className="card-title">Admin &amp; CRM Step-by-Step Workflow Diagram</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">&times;</button>
        </div>
        <div className="modal-body">
          <img
            src={IMG.workflowGuide}
            alt="Siddeshwari Admin Workflow Diagram"
            style={{ borderRadius: 10, border: '1px solid var(--silver-200)', width: '100%' }}
          />
          <p className="text-xs text-muted mt-12">
            Every quotation created from Glass Calculator, Aluminium Calculator, or Quotation Generator saves directly to MongoDB and links to the Customer&apos;s CRM Profile.
          </p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
