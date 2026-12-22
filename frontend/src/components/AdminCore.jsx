import React, { useState } from 'react';
import {
  LogoSVG,
  ThemeIconButton,
  StatusBadge,
  SkeletonDashboard,
  SkeletonCardGrid,
  EmptyTableRow,
  ButtonSpinner,
  ErrorFallbackPage
} from './SharedUI';
import { api } from '../api/client';
import {
  computeDocumentTotals,
  getInvoicePaymentSummary,
  getCustomerStats,
  formatINR,
  formatCompactINR,
  SALES_RANGE_OPTIONS,
  getWhatsAppHref,
  getMailtoHref,
  IMG
} from '../utils/calculations';

// ===========================================================================
// SCREEN 14: ADMIN LOGIN (GATED BEHIND SPRING BOOT AUTH API)
// ===========================================================================
export function AdminLoginPage({ settings, theme, onToggleTheme, onLoginSuccess, onNavigate, showToast }) {
  const [mode, setMode] = useState('login'); // 'login' | 'forgot-request' | 'forgot-reset'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      const res = await api.login(identifier, password);
      showToast(`Welcome, ${res.admin?.name || 'Admin'}!`, 'success');
      await onLoginSuccess(res.token, res.admin);
    } catch (err) {
      const msg = err.message || 'Invalid Mobile No / Email or Password. Only authorized Admin can sign in.';
      setErrMsg(msg);
      showToast('Invalid Admin credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setErrMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      const res = await api.forgotPassword(identifier);
      setMaskedEmail(res.maskedEmail || '');
      setInfoMsg(res.message || 'If the account exists, a 6-digit OTP has been sent to the registered email.');
      setMode('forgot-reset');
      showToast('OTP requested for this Admin username.', 'success');
    } catch (err) {
      const msg = err.message || 'Could not request password reset OTP.';
      setErrMsg(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrMsg('');
    setInfoMsg('');
    if (newPassword !== confirmPassword) {
      setErrMsg('New password and confirmation do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.resetPassword(identifier, otp, newPassword);
      showToast(res.message || 'Password updated! Sign in with your new password.', 'success');
      setPassword('');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setInfoMsg('Password reset successful. Please sign in with your new password.');
      setMode('login');
    } catch (err) {
      const msg = err.message || 'Invalid or expired OTP.';
      setErrMsg(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--navy-900)' }}>
      <div className="card" style={{ width: '100%', maxWidth: 460 }}>
        <div className="card-body" style={{ padding: 32 }}>
          <div className="flex-between mb-16">
            <div className="flex-gap">
              <LogoSVG light={false} />
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>{settings.companyName || 'Siddeshwari Glass & Aluminium Co.'}</div>
                <div className="text-xs text-muted">Authorized Admin Portal</div>
              </div>
            </div>
            <ThemeIconButton theme={theme} onToggle={onToggleTheme} />
          </div>

          <h1 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: 6 }}>
            {mode === 'login' ? 'Admin Sign In' : 'Reset Admin Password'}
          </h1>
          <p className="text-sm text-muted mb-20">
            {mode === 'login' && 'Only registered Admins can sign in using their Mobile Number or Email and Password.'}
            {mode === 'forgot-request' && 'Enter your specific Admin Mobile Number or Email to receive a 6-digit password reset OTP for that account only.'}
            {mode === 'forgot-reset' && `Enter the 6-digit OTP sent to ${maskedEmail || 'your registered email'} and set a new password for ${identifier}.`}
          </p>

          {errMsg && (
            <div className="demo-banner mb-16" style={{ background: 'var(--danger-bg)', borderColor: 'var(--danger-border)', borderLeftColor: 'var(--danger)', color: 'var(--danger)' }}>
              {errMsg}
            </div>
          )}
          {infoMsg && (
            <div className="demo-banner mb-16" style={{ background: 'var(--success-bg)', borderColor: 'var(--success)', borderLeftColor: 'var(--success)', color: 'var(--success)' }}>
              {infoMsg}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleSubmit}>
              <div className="form-group mb-12">
                <label className="form-label">Admin Mobile No or Email <span className="req">*</span></label>
                <input
                  className="form-control"
                  required
                  autoComplete="username"
                  placeholder="Enter registered Mobile No or Email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
              <div className="form-group mb-12">
                <label className="form-label">Password <span className="req">*</span></label>
                <div className="flex-gap">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    className="form-control"
                    style={{ flex: 1 }}
                    required
                    autoComplete="current-password"
                    placeholder="Enter Admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowPwd((v) => !v)}>
                    {showPwd ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <div className="flex-between mb-16">
                <span />
                <button
                  type="button"
                  className="text-xs fw-600"
                  style={{ background: 'none', border: 'none', padding: 0, color: 'var(--blue-500)', cursor: 'pointer' }}
                  onClick={() => { setErrMsg(''); setInfoMsg(''); setMode('forgot-request'); }}
                >
                  Forgot Password?
                </button>
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                {loading && <ButtonSpinner />}
                {loading ? 'Signing In...' : 'Sign In to Admin Portal'}
              </button>
            </form>
          )}

          {mode === 'forgot-request' && (
            <form onSubmit={handleRequestOtp}>
              <div className="form-group mb-16">
                <label className="form-label">Your Admin Mobile No or Email <span className="req">*</span></label>
                <input
                  className="form-control"
                  required
                  placeholder="Enter your Mobile No or Email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                {loading && <ButtonSpinner />}
                {loading ? 'Sending OTP...' : 'Send 6-Digit Reset OTP'}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm mt-12"
                style={{ width: '100%' }}
                onClick={() => { setErrMsg(''); setInfoMsg(''); setMode('login'); }}
              >
                &larr; Back to Sign In
              </button>
            </form>
          )}

          {mode === 'forgot-reset' && (
            <form onSubmit={handleResetPassword}>
              <div className="form-group mb-12">
                <label className="form-label">Admin Username</label>
                <input className="form-control" value={identifier} readOnly />
              </div>
              <div className="form-group mb-12">
                <label className="form-label">6-Digit OTP <span className="req">*</span></label>
                <input
                  className="form-control"
                  required
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>
              <div className="form-group mb-12">
                <label className="form-label">New Password <span className="req">*</span></label>
                <input
                  type="password"
                  className="form-control"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="form-group mb-16">
                <label className="form-label">Confirm New Password <span className="req">*</span></label>
                <input
                  type="password"
                  className="form-control"
                  required
                  minLength={6}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                {loading && <ButtonSpinner />}
                {loading ? 'Updating Password...' : 'Verify OTP & Reset Password'}
              </button>
              <div className="flex-between mt-12">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => { setErrMsg(''); setMode('forgot-request'); }}
                >
                  Change Username
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => { setErrMsg(''); setInfoMsg(''); setMode('login'); }}
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          )}

          <button className="btn btn-outline btn-sm mt-16" style={{ width: '100%' }} onClick={() => onNavigate('home')}>
            &larr; Back to Public Website
          </button>
        </div>
      </div>
    </section>
  );
}

// ===========================================================================
// ADMIN SHELL (SIDEBAR + STICKY TOPBAR)
// ===========================================================================
const ADMIN_NAV_ITEMS = [
  { id: 'admin-dashboard', label: 'Dashboard' },
  { id: 'admin-glass-calculator', label: 'Glass Calculator' },
  { id: 'admin-aluminium-calculator', label: 'Aluminium Calculator' },
  { id: 'admin-quotation-edit', label: 'Quotation Generator' },
  { id: 'admin-quotations', label: 'Quotations' },
  { id: 'admin-invoices', label: 'Invoices' },
  { id: 'admin-payments', label: 'Payments' },
  { id: 'admin-customers', label: 'Customer Management' },
  { id: 'admin-enquiries', label: 'Enquiries' },
  { id: 'admin-products', label: 'Product Management' },
  { id: 'admin-projects', label: 'Project Portfolio' },
  { id: 'admin-pricing', label: 'Pricing Management' },
  { id: 'admin-categories', label: 'Category Management' },
  { id: 'admin-settings', label: 'Settings' },
  { id: 'admin-guide', label: 'Step-by-Step Guide' }
];

export function AdminShell({
  activeRoute,
  pageTitle,
  settings,
  currentAdmin,
  theme,
  onToggleTheme,
  onNavigate,
  onGoBack,
  onLogout,
  onResetQuotationDraft,
  children
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="admin-shell">
      <div className={`admin-sidebar-backdrop no-print ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />
      <aside className={`admin-sidebar no-print ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-brand">
          <div className="flex-gap" style={{ cursor: 'pointer' }} onClick={() => onNavigate('home')}>
            <LogoSVG light />
            <div>
              <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.98rem' }}>{settings.companyName}</div>
              <div className="text-xs" style={{ color: '#93C5FD' }}>Admin &amp; CRM Portal</div>
            </div>
          </div>
        </div>
        <nav className="admin-nav-list">
          {ADMIN_NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id ||
              (item.id === 'admin-customers' && (activeRoute === 'admin-customer' || activeRoute === 'admin-customer-new')) ||
              (item.id === 'admin-products' && activeRoute === 'admin-product-form') ||
              (item.id === 'admin-projects' && activeRoute === 'admin-project-form');
            return (
              <button
                key={item.id}
                className={`admin-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => { setSidebarOpen(false); onNavigate(item.id); }}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', margin: '10px 0' }} />
          <button className="admin-nav-item" onClick={() => onNavigate('home')}><span>&larr; View Public Website</span></button>
          <button className="admin-nav-item" onClick={onLogout}><span>Logout</span></button>
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar no-print">
          <div className="admin-topbar-main">
            <div className="flex-gap">
              <button className="btn btn-outline btn-sm admin-mobile-toggle" onClick={() => setSidebarOpen((v) => !v)}>Menu</button>
              <button className="btn btn-outline btn-sm" onClick={() => onGoBack(activeRoute === 'admin-dashboard' ? 'home' : 'admin-dashboard')}>
                &larr; Back
              </button>
              <div style={{ minWidth: 0 }}>
                <div className="admin-topbar-title">{pageTitle}</div>
                <div className="text-xs text-muted">
                  Signed in: <strong>{currentAdmin?.name || 'Admin'}</strong>{currentAdmin?.email ? ` (${currentAdmin.email})` : ''}
                </div>
              </div>
            </div>
            <div className="admin-mobile-theme">
              <ThemeIconButton theme={theme} onToggle={onToggleTheme} />
            </div>
          </div>

          <div className="admin-topbar-actions">
            <span className="admin-desktop-theme"><ThemeIconButton theme={theme} onToggle={onToggleTheme} /></span>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('home')}>Public Site</button>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-customer-new')}>+ New Customer</button>
            <button className="btn btn-primary btn-sm" onClick={() => { onResetQuotationDraft(); onNavigate('admin-quotation-edit'); }}>
              + New Quotation
            </button>
          </div>
        </header>

        <main className="admin-content admin-page-enter" key={activeRoute}>
          {children}
        </main>
      </div>
    </div>
  );
}

// ===========================================================================
// SCREEN 15: ADMIN DASHBOARD OVERVIEW
// ===========================================================================
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildMonotoneSplinePath(pts) {
  if (!pts.length) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;

  const n = pts.length;
  const dx = [];
  const slopes = [];
  for (let i = 0; i < n - 1; i++) {
    const h = pts[i + 1].x - pts[i].x || 1;
    dx.push(h);
    slopes.push((pts[i + 1].y - pts[i].y) / h);
  }

  const m = new Array(n).fill(0);
  m[0] = slopes[0];
  m[n - 1] = slopes[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (slopes[i - 1] + slopes[i]) / 2;
    }
  }

  // Fritsch-Carlson clamping prevents overshoots/dips below baseline
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(slopes[i]) < 1e-6) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / slopes[i];
      const b = m[i + 1] / slopes[i];
      const s = a * a + b * b;
      if (s > 9) {
        const tau = 3 / Math.sqrt(s);
        m[i] = tau * a * slopes[i];
        m[i + 1] = tau * b * slopes[i];
      }
    }
  }

  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i];
    const cp1x = pts[i].x + h / 3;
    const cp1y = pts[i].y + (m[i] * h) / 3;
    const cp2x = pts[i + 1].x - h / 3;
    const cp2y = pts[i + 1].y - (m[i + 1] * h) / 3;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${pts[i + 1].x.toFixed(2)} ${pts[i + 1].y.toFixed(2)}`;
  }
  return d;
}

function getNiceChartMax(rawMax) {
  if (rawMax <= 0) return 10000;
  const pow = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const norm = rawMax / pow;
  let step = 1;
  if (norm <= 1.2) step = 1.2;
  else if (norm <= 1.6) step = 1.6;
  else if (norm <= 2) step = 2;
  else if (norm <= 3) step = 3;
  else if (norm <= 4) step = 4;
  else if (norm <= 6) step = 6;
  else if (norm <= 8) step = 8;
  else step = 10;
  return step * pow;
}

function SalesOverviewCard({ invoices }) {
  const [rangeKey, setRangeKey] = useState('6m');
  const [hoverIdx, setHoverIdx] = useState(null);
  const [maskAmount, setMaskAmount] = useState(false);

  const rangeOpt = SALES_RANGE_OPTIONS.find((o) => o.key === rangeKey) || SALES_RANGE_OPTIONS[4];
  const monthCount = rangeOpt.months;
  const now = new Date();

  const buildWindowSeries = (offsetMonths, count) =>
    Array.from({ length: count }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - offsetMonths - (count - 1 - i), 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const matched = invoices.filter((inv) => (inv.date || '').startsWith(key));
      const amount = matched.reduce((s, inv) => s + computeDocumentTotals(inv).grandTotal, 0);
      const yy = String(d.getFullYear()).slice(2);
      const showYear = count >= 12 || d.getMonth() === 0;
      return {
        key,
        month: MONTH_NAMES[d.getMonth()],
        axisLabel: showYear ? `${MONTH_NAMES[d.getMonth()]} '${yy}` : MONTH_NAMES[d.getMonth()],
        fullLabel: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`,
        amount: Math.round(amount),
        count: matched.length
      };
    });

  const monthlySales = buildWindowSeries(0, monthCount);
  const prevWindowSales = buildWindowSeries(monthCount, monthCount);

  const periodTotal = monthlySales.reduce((s, m) => s + m.amount, 0);
  const prevPeriodTotal = prevWindowSales.reduce((s, m) => s + m.amount, 0);
  const periodInvCount = monthlySales.reduce((s, m) => s + m.count, 0);
  const currentMonthEntry = monthlySales[monthlySales.length - 1] || { amount: 0, fullLabel: '' };
  const diffTotal = periodTotal - prevPeriodTotal;
  const diffPct = prevPeriodTotal > 0 ? ((diffTotal / prevPeriodTotal) * 100) : null;

  // Chart SVG dimensions
  const svgW = 540;
  const svgH = 216;
  const padLeft = 10;
  const padRight = 472;
  const padTop = 36;
  const padBottom = 184;
  const plotW = padRight - padLeft;
  const plotH = padBottom - padTop;

  const rawMax = Math.max(...monthlySales.map((m) => m.amount), 0);
  const niceMax = getNiceChartMax(rawMax);

  const points = monthlySales.map((m, i) => {
    const x = monthlySales.length === 1
      ? padLeft + plotW / 2
      : padLeft + (i / (monthlySales.length - 1)) * plotW;
    const ratio = niceMax > 0 ? m.amount / niceMax : 0;
    const y = padBottom - ratio * plotH;
    return { ...m, x, y };
  });

  const linePath = buildMonotoneSplinePath(points);
  const firstPt = points[0];
  const lastPt = points[points.length - 1];
  const areaPath = points.length
    ? `${linePath} L ${lastPt.x.toFixed(2)} ${padBottom} L ${firstPt.x.toFixed(2)} ${padBottom} Z`
    : '';

  const yTicks = [1, 0.75, 0.5, 0.25, 0].map((frac) => ({
    y: padBottom - frac * plotH,
    label: formatCompactINR(niceMax * frac)
  }));

  // Pick evenly spaced X labels so dense ranges (10M..2Y) never overlap
  const maxLabels = 7;
  const step = Math.max(1, Math.ceil((points.length - 1) / (maxLabels - 1)));
  const xLabelIndices = new Set();
  points.forEach((_, idx) => {
    if (idx === 0 || idx === points.length - 1 || idx % step === 0) {
      xLabelIndices.add(idx);
    }
  });
  if (points.length > 2) {
    const sorted = Array.from(xLabelIndices).sort((a, b) => a - b);
    const secondLast = sorted[sorted.length - 2];
    if (lastPt && points.length - 1 - secondLast < Math.max(1, Math.floor(step * 0.55))) {
      xLabelIndices.delete(secondLast);
    }
  }

  const activePoint = hoverIdx != null && points[hoverIdx] ? points[hoverIdx] : null;
  const splitX = activePoint ? activePoint.x : svgW;

  const updatePointerIndex = (clientX, rect) => {
    if (!rect || !rect.width || !points.length) return;
    const svgX = ((clientX - rect.left) / rect.width) * svgW;
    let nearest = 0;
    let minDist = Infinity;
    points.forEach((pt, idx) => {
      const dist = Math.abs(pt.x - svgX);
      if (dist < minDist) {
        minDist = dist;
        nearest = idx;
      }
    });
    setHoverIdx(nearest);
  };

  let tooltipAnchor = 'middle';
  let tooltipX = activePoint ? activePoint.x : 0;
  if (activePoint) {
    if (activePoint.x < 105) {
      tooltipAnchor = 'start';
      tooltipX = Math.max(padLeft, activePoint.x - 4);
    } else if (activePoint.x > padRight - 105) {
      tooltipAnchor = 'end';
      tooltipX = Math.min(padRight, activePoint.x + 4);
    }
  }

  return (
    <div className="card sales-overview-card">
      <div className="sales-card-header">
        <div className="sales-title-group">
          <div className="sales-tab-title">
            Sales Overview
            <span className="sales-tab-underline" aria-hidden="true" />
          </div>
          <span className="sales-range-subtitle">{rangeOpt.title}</span>
        </div>

        <div className="sales-range-pills" role="tablist" aria-label="Sales Overview Timeframe">
          {SALES_RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              role="tab"
              aria-selected={rangeKey === opt.key}
              className={`sales-range-btn${rangeKey === opt.key ? ' active' : ''}`}
              onClick={() => {
                setRangeKey(opt.key);
                setHoverIdx(null);
              }}
              title={opt.title}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card-body sales-card-body">
        <div className="sales-hero-block">
          <div className="sales-hero-eyebrow">
            Total Billing ({rangeOpt.shortTitle}) &bull; {periodInvCount} {periodInvCount === 1 ? 'Invoice' : 'Invoices'}
          </div>
          <div className="sales-hero-value-row">
            <span className="sales-hero-value tabular-nums">
              {maskAmount ? '₹••••••' : formatINR(periodTotal)}
            </span>
            <button
              type="button"
              className="sales-mask-btn"
              onClick={() => setMaskAmount((v) => !v)}
              aria-label={maskAmount ? 'Show billing amount' : 'Hide billing amount'}
              title={maskAmount ? 'Show amount' : 'Hide amount'}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {maskAmount ? (
                  <>
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </>
                ) : (
                  <>
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </>
                )}
              </svg>
            </button>
          </div>
          <div className="sales-hero-meta">
            <span className="text-xs text-muted">
              Latest ({currentMonthEntry.fullLabel}):{' '}
              <strong className="tabular-nums">{maskAmount ? '₹••••' : formatINR(currentMonthEntry.amount)}</strong>
            </span>
            {prevPeriodTotal > 0 ? (
              <span className={`sales-delta tabular-nums ${diffTotal >= 0 ? 'is-up' : 'is-down'}`}>
                {diffTotal >= 0 ? '+' : '−'}{maskAmount ? '₹••••' : formatINR(Math.abs(diffTotal))} ({diffPct >= 0 ? '+' : ''}{diffPct.toFixed(1)}%) vs prev {rangeOpt.shortTitle}
              </span>
            ) : (
              <span className={`sales-delta tabular-nums ${periodTotal > 0 ? 'is-up' : 'is-neutral'}`}>
                {periodTotal > 0 ? 'Active Billing Window' : 'No Invoices in Window'}
              </span>
            )}
          </div>
        </div>

        <div className="sales-chart-wrap" key={`${rangeKey}-${periodTotal}-${periodInvCount}`}>
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="sales-chart-svg sales-chart-enter"
            role="img"
            aria-label={`Sales overview spline chart for ${rangeOpt.title}`}
            onMouseMove={(e) => updatePointerIndex(e.clientX, e.currentTarget.getBoundingClientRect())}
            onMouseLeave={() => setHoverIdx(null)}
            onTouchStart={(e) => {
              if (e.touches && e.touches[0]) updatePointerIndex(e.touches[0].clientX, e.currentTarget.getBoundingClientRect());
            }}
            onTouchMove={(e) => {
              if (e.touches && e.touches[0]) updatePointerIndex(e.touches[0].clientX, e.currentTarget.getBoundingClientRect());
            }}
          >
            <defs>
              <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4A74C9" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#4A74C9" stopOpacity="0.02" />
              </linearGradient>
              <pattern id="salesDotPattern" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="1.5" cy="1.5" r="0.85" fill="#4A74C9" fillOpacity="0.24" />
              </pattern>
              <clipPath id="salesActiveClip">
                <rect x="0" y="0" width={splitX} height={svgH} />
              </clipPath>
              <clipPath id="salesTrailingClip">
                <rect x={splitX} y="0" width={svgW - splitX} height={svgH} />
              </clipPath>
            </defs>

            {/* Horizontal reference grid + Right-aligned Y-Axis labels */}
            {yTicks.map((t, idx) => (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={t.y}
                  x2={padRight}
                  y2={t.y}
                  className="sales-grid-line"
                />
                <text x={svgW - 4} y={t.y + 3.5} textAnchor="end" className="sales-y-label tabular-nums">
                  {maskAmount ? '••' : t.label}
                </text>
              </g>
            ))}

            {/* Dotted + gradient area under curve up to active crosshair (or full curve at rest) */}
            {areaPath && (
              <g clipPath="url(#salesActiveClip)">
                <path d={areaPath} fill="url(#salesAreaGrad)" />
                <path d={areaPath} fill="url(#salesDotPattern)" />
              </g>
            )}

            {/* Trailing faded curve to the right of cursor */}
            {linePath && activePoint && (
              <path
                d={linePath}
                fill="none"
                className="sales-line-trailing"
                strokeWidth="2.1"
                strokeLinecap="round"
                clipPath="url(#salesTrailingClip)"
              />
            )}

            {/* Active crisp blue spline curve */}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                className="sales-line-active"
                strokeWidth="2.4"
                strokeLinecap="round"
                clipPath="url(#salesActiveClip)"
              />
            )}

            {/* Resting endpoint dot when not actively hovering */}
            {!activePoint && lastPt && (
              <circle cx={lastPt.x} cy={lastPt.y} r="4" className="sales-focus-dot" />
            )}

            {/* Interactive vertical crosshair + value/month floating label */}
            {activePoint && (
              <g className="sales-crosshair">
                <line
                  x1={activePoint.x}
                  y1={padTop - 12}
                  x2={activePoint.x}
                  y2={padBottom}
                  className="sales-crosshair-line"
                />
                <circle cx={activePoint.x} cy={activePoint.y} r="4.6" className="sales-focus-dot" />
                <text x={tooltipX} y={19} textAnchor={tooltipAnchor} className="sales-tooltip-readout tabular-nums">
                  <tspan className="sales-tooltip-val">
                    {maskAmount ? '₹••••' : formatINR(activePoint.amount)}
                  </tspan>
                  <tspan className="sales-tooltip-date">  {activePoint.fullLabel}</tspan>
                </text>
              </g>
            )}

            {/* Bottom X-axis month labels */}
            {points.map((pt, idx) =>
              xLabelIndices.has(idx) ? (
                <text
                  key={pt.key}
                  x={pt.x}
                  y={204}
                  textAnchor={idx === 0 ? 'start' : idx === points.length - 1 ? 'end' : 'middle'}
                  className={`sales-x-label${activePoint && activePoint.key === pt.key ? ' is-active' : ''}`}
                >
                  {pt.axisLabel}
                </text>
              ) : null
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}

export function AdminDashboardOverview({ state, loading = false, error = '', onRetry, onNavigate }) {
  if (loading) return <SkeletonDashboard />;
  if (error && !(state.products || []).length && !(state.customers || []).length && !(state.quotations || []).length) {
    return (
      <ErrorFallbackPage
        code="SYNC ERROR"
        title="Could Not Load Dashboard Data"
        message={error}
        actionLabel="Retry Sync"
        loading={loading}
        onAction={onRetry}
      />
    );
  }
  const invoices = state.invoices || [];
  const quotations = state.quotations || [];
  const customers = state.customers || [];
  const products = state.products || [];
  const projects = state.projects || [];
  const payments = state.payments || [];
  const enquiries = state.enquiries || [];

  const totalOutstanding = invoices.reduce((sum, inv) => sum + getInvoicePaymentSummary(payments, inv).balance, 0);
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const pendingProjects = projects.filter((p) => p.status !== 'Completed').length;

  const qByStatus = ['Draft', 'Sent', 'Accepted', 'Converted to Invoice'].map((st) => ({
    label: st,
    count: quotations.filter((q) => q.status === st).length
  }));

  return (
    <>
      <div className="grid-4 mb-24">
        <div className="stat-card"><div className="stat-label">Total Products</div><div className="stat-value tabular-nums">{products.length}</div></div>
        <div className="stat-card"><div className="stat-label">Total Quotations</div><div className="stat-value tabular-nums">{quotations.length}</div></div>
        <div className="stat-card"><div className="stat-label">Total Invoices</div><div className="stat-value tabular-nums">{invoices.length}</div></div>
        <div className="stat-card"><div className="stat-label">Registered Customers</div><div className="stat-value tabular-nums">{customers.length}</div></div>
        <div className="stat-card"><div className="stat-label">Completed Projects</div><div className="stat-value tabular-nums" style={{ color: 'var(--success)' }}>{completedProjects}</div></div>
        <div className="stat-card"><div className="stat-label">Pending Projects</div><div className="stat-value tabular-nums" style={{ color: 'var(--warning)' }}>{pendingProjects}</div></div>
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('admin-enquiries')}>
          <div className="stat-label">Website Enquiries</div>
          <div className="stat-value tabular-nums" style={{ color: 'var(--blue-500)' }}>{enquiries.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Outstanding Payments</div>
          <div className="stat-value tabular-nums" style={{ color: 'var(--danger)' }}>{formatINR(totalOutstanding)}</div>
        </div>
      </div>

      <div className="grid-2 mb-24">
        <SalesOverviewCard invoices={invoices} />

        <div className="card">
          <div className="card-header"><h2 className="card-title">Quotation &amp; Customer Statistics</h2></div>
          <div className="card-body">
            <div className="text-xs fw-700 text-muted mb-8">QUOTATION PIPELINE</div>
            {qByStatus.map((s) => (
              <div key={s.label} className="flex-between mb-8">
                <span className="text-sm">{s.label}</span>
                <span className="badge badge-navy tabular-nums">{s.count}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--silver-200)', margin: '14px 0', paddingTop: 12 }}>
              <div className="text-xs fw-700 text-muted mb-8">TOP CUSTOMERS BY VALUE</div>
              {customers.slice(0, 3).map((c) => {
                const st = getCustomerStats(state, c.id);
                return (
                  <div key={c.id} className="flex-between mb-8" style={{ cursor: 'pointer' }} onClick={() => onNavigate('admin-customer', { id: c.id })}>
                    <span className="text-sm fw-600">{c.name}</span>
                    <span className="text-sm fw-700 tabular-nums">{formatINR(st.totalBusinessValue)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2 mb-24">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Quotations</h2>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-quotations')}>View All</button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Quote #</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {quotations.length === 0 ? (
                  <EmptyTableRow colSpan={4} title="No Quotations Yet" message="Create one via Quotation Generator or Calculators." />
                ) : quotations.slice(0, 4).map((q) => {
                  const cust = customers.find((c) => c.id === q.customerId);
                  return (
                    <tr key={q.id}>
                      <td><strong>{q.quotationNumber}</strong><div className="text-xs text-muted">{q.date}</div></td>
                      <td>{cust ? cust.name : '—'}</td>
                      <td className="tabular-nums">{formatINR(computeDocumentTotals(q).grandTotal)}</td>
                      <td><StatusBadge status={q.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Invoices &amp; Payments</h2>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-invoices')}>View All</button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Invoice #</th><th>Customer</th><th>Total</th><th>Payment</th></tr></thead>
              <tbody>
                {invoices.length === 0 ? (
                  <EmptyTableRow colSpan={4} title="No Invoices Yet" message="Convert any quotation to issue an A4 Tax Invoice." />
                ) : invoices.slice(0, 4).map((inv) => {
                  const cust = customers.find((c) => c.id === inv.customerId);
                  const ps = getInvoicePaymentSummary(payments, inv);
                  return (
                    <tr key={inv.id} style={{ cursor: 'pointer' }} onClick={() => onNavigate('invoice-preview', { id: inv.id })}>
                      <td><strong>{inv.invoiceNumber}</strong><div className="text-xs text-muted">{inv.date}</div></td>
                      <td>{cust ? cust.name : '—'}</td>
                      <td className="tabular-nums">{formatINR(ps.grandTotal)}</td>
                      <td><StatusBadge status={ps.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recently Registered Customers</h2>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-customers')}>Manage CRM</button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>ID</th><th>Customer</th><th>Type</th><th>Joined</th></tr></thead>
              <tbody>
                {customers.length === 0 ? (
                  <EmptyTableRow colSpan={4} title="No Registered Customers" message="Add your first customer in CRM." />
                ) : customers.slice(0, 4).map((c) => (
                  <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => onNavigate('admin-customer', { id: c.id })}>
                    <td className="mono-code text-xs">{c.id}</td>
                    <td><strong>{c.name}</strong><div className="text-xs text-muted">{c.mobile}</div></td>
                    <td><span className="badge badge-silver">{c.type}</span></td>
                    <td className="text-xs">{c.registrationDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Payments &amp; Projects</h2>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-payments')}>Payments</button>
          </div>
          <div className="card-body">
            {payments.length === 0 ? (
              <p className="text-xs text-muted mb-12">No payments recorded yet.</p>
            ) : payments.slice(0, 3).map((p) => {
              const c = customers.find((x) => x.id === p.customerId);
              return (
                <div key={p.id} className="flex-between mb-12" style={{ paddingBottom: 10, borderBottom: '1px solid var(--silver-200)' }}>
                  <div>
                    <div className="fw-600 text-sm">{c ? c.name : '—'} • {p.method}</div>
                    <div className="text-xs text-muted">{p.invoiceId} • {p.date}</div>
                  </div>
                  <strong style={{ color: 'var(--success)' }} className="tabular-nums">+ {formatINR(p.amount)}</strong>
                </div>
              );
            })}
            <div className="text-xs fw-700 text-muted mb-8 mt-12">RECENT PORTFOLIO PROJECTS</div>
            {projects.length === 0 ? (
              <p className="text-xs text-muted">No portfolio projects added yet.</p>
            ) : projects.slice(0, 2).map((prj) => (
              <div key={prj.id} className="flex-between mb-8">
                <span className="text-sm">{prj.name}</span>
                <StatusBadge status={prj.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ===========================================================================
// ADMIN STEP-BY-STEP GUIDE PAGE
// ===========================================================================
export function AdminGuidePage({ onNavigate, onOpenWorkflowModal }) {
  return (
    <>
      <div className="card mb-24">
        <div className="card-header">
          <div>
            <h2 className="card-title">Step-by-Step Guide: How Your Full-Stack Portal Works</h2>
            <div className="text-xs text-muted">Complete walkthrough connected to Java 17 Spring Boot + MongoDB Atlas</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={onOpenWorkflowModal}>View Visual Flowchart</button>
        </div>
        <div className="card-body">
          <div className="workflow-guide-grid">
            <div className="workflow-step-card">
              <div>
                <span className="badge badge-navy mb-8">Step 1 • Estimate</span>
                <h3 className="card-title mb-8">Glass or Aluminium Calculator</h3>
                <p className="text-xs text-secondary">Pick product &amp; thickness, enter dimensions (Feet/Inches/mm) and qty, then click Generate Quotation to transfer items into the Quotation Builder.</p>
              </div>
              <div className="flex-gap mt-8">
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-glass-calculator')}>Glass Calc</button>
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-aluminium-calculator')}>Alu Calc</button>
              </div>
            </div>
            <div className="workflow-step-card">
              <div>
                <span className="badge badge-navy mb-8">Step 2 • Build &amp; Save</span>
                <h3 className="card-title mb-8">Quotation Generator &rarr; MongoDB</h3>
                <p className="text-xs text-secondary">Select or register a customer, edit Labour/Installation/Transport/GST, and click Save Quotation. Quotations persist in MongoDB and link to Customer CRM.</p>
              </div>
              <div className="flex-gap mt-8">
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-quotation-edit')}>Open Builder</button>
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-quotations')}>Quotations</button>
              </div>
            </div>
            <div className="workflow-step-card">
              <div>
                <span className="badge badge-success mb-8">Step 3 • Invoice &amp; Pay</span>
                <h3 className="card-title mb-8">Convert to Invoice &rarr; Payments</h3>
                <p className="text-xs text-secondary">Click Convert to Invoice to generate an A4 Tax Invoice, print/download PDF, share on WhatsApp, and record Cash/UPI/Bank payments.</p>
              </div>
              <div className="flex-gap mt-8">
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-invoices')}>Invoices</button>
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-payments')}>Payments</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card mb-24">
        <div className="card-header"><h2 className="card-title">Public Website &amp; Portfolio Guide</h2></div>
        <div className="card-body">
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="workflow-step-card">
              <div>
                <span className="badge badge-navy mb-8">Catalogue</span>
                <h3 className="card-title mb-8">Product Management &amp; Pricing</h3>
                <p className="text-xs text-secondary">Active products added in Product Management appear immediately on the public Products page via Spring Boot API.</p>
              </div>
              <div className="flex-gap mt-8">
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-products')}>Products</button>
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-pricing')}>Pricing</button>
              </div>
            </div>
            <div className="workflow-step-card">
              <div>
                <span className="badge badge-success mb-8">Privacy Guard</span>
                <h3 className="card-title mb-8">Portfolio Projects</h3>
                <p className="text-xs text-secondary">Only Published projects appear publicly, and Spring Boot strips customerId from public project responses to protect client privacy.</p>
              </div>
              <div className="flex-gap mt-8">
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-projects')}>Projects</button>
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('projects')}>Public Gallery</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2 className="card-title">Visual Workflow Flowchart</h2></div>
        <div className="card-body">
          <img src={IMG.workflowGuide} alt="Workflow Flowchart" style={{ borderRadius: 10, border: '1px solid var(--silver-200)', width: '100%' }} />
        </div>
      </div>
    </>
  );
}

// ===========================================================================
// ADMIN WEBSITE ENQUIRIES INBOX
// ===========================================================================
export function AdminEnquiriesPage({ state, loading = false, setState, onNavigate, showToast }) {
  const [search, setSearch] = useState('');
  const enquiries = state.enquiries || [];
  const customers = state.customers || [];

  if (loading) return <SkeletonCardGrid count={2} />;

  const filtered = enquiries.filter((e) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return `${e.id} ${e.name} ${e.mobile} ${e.email || ''} ${e.subject || ''} ${e.message || ''}`.toLowerCase().includes(q);
  });

  const handleSaveAsCustomer = async (enq) => {
    const cleanMob = String(enq.mobile || '').replace(/\D/g, '');
    const existing = customers.find((c) => String(c.mobile || '').replace(/\D/g, '') === cleanMob);
    if (existing) {
      showToast(`${existing.name} (${existing.id}) is already registered. Opening profile.`, 'info');
      onNavigate('admin-customer', { id: existing.id });
      return;
    }
    try {
      const saved = await api.createCustomer({
        name: enq.name,
        mobile: enq.mobile,
        whatsapp: enq.mobile,
        email: enq.email || '',
        address: '',
        city: 'Ahmedabad',
        state: 'Gujarat',
        pincode: '',
        type: 'Residential Customer',
        registrationDate: new Date().toISOString().slice(0, 10),
        status: 'Active',
        notes: [{
          id: 'N-' + Date.now(),
          date: enq.date || new Date().toISOString().slice(0, 10),
          author: 'Website Enquiry',
          text: `${enq.subject ? enq.subject + ': ' : ''}${enq.message || ''}`
        }]
      });
      setState((prev) => ({ ...prev, customers: [saved, ...(prev.customers || [])] }));
      showToast(`Registered ${saved.name} (${saved.id}) in CRM!`, 'success');
      onNavigate('admin-customer', { id: saved.id });
    } catch (err) {
      showToast(err.message || 'Could not register customer from enquiry.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteEnquiry(id);
      setState((prev) => ({ ...prev, enquiries: (prev.enquiries || []).filter((e) => e.id !== id) }));
      showToast('Enquiry removed.', 'info');
    } catch (err) {
      showToast(err.message || 'Could not delete enquiry.', 'error');
    }
  };

  return (
    <>
      <div className="flex-between mb-16">
        <div className="flex-gap">
          <input
            className="form-control"
            style={{ width: 290 }}
            placeholder="Search enquiry name, mobile, subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && <button className="btn btn-outline btn-sm" onClick={() => setSearch('')}>Reset</button>}
        </div>
        <span className="badge badge-navy">{filtered.length} Enquiry(ies)</span>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 40 }}>
            <div className="fw-700 mb-8">No Website Enquiries Yet</div>
            <p className="text-sm text-muted">Submissions from the Contact Us form are stored in MongoDB and listed here for quick WhatsApp, Email, and CRM follow-up.</p>
          </div>
        </div>
      ) : (
        <div className="grid-2" style={{ gap: 16 }}>
          {filtered.map((enq) => {
            const replyWa = getWhatsAppHref(
              enq.mobile,
              `Hello ${enq.name}, thank you for your enquiry${enq.subject ? ` regarding "${enq.subject}"` : ''} with ${state.settings?.companyName || 'Siddeshwari Glass & Aluminium Co.'}. How can we assist you further?`,
              ''
            );
            const replyMail = enq.email
              ? getMailtoHref(enq.email, `Re: ${enq.subject || 'Your Glass & Aluminium Enquiry'}`, `Hello ${enq.name},\n\nThank you for reaching out regarding "${enq.subject || 'your project'}".\n\nRegards,\n${state.settings?.companyName || 'Siddeshwari Glass & Aluminium Co.'}`)
              : '';
            return (
              <div key={enq.id} className="card">
                <div className="card-header">
                  <div>
                    <div className="fw-700">{enq.name}</div>
                    <div className="text-xs text-muted">{enq.id} &bull; {enq.date}</div>
                  </div>
                  <span className="badge badge-silver">{enq.mobile}</span>
                </div>
                <div className="card-body">
                  <div className="text-sm fw-700 mb-8">{enq.subject || 'General Enquiry'}</div>
                  <p className="text-sm text-secondary mb-12" style={{ whiteSpace: 'pre-wrap' }}>{enq.message}</p>
                  {enq.email && <div className="text-xs text-muted mb-16">Email: <strong>{enq.email}</strong></div>}
                  <div className="flex-gap">
                    {enq.mobile && (
                      <a className="btn btn-whatsapp btn-sm" href={replyWa} target="_blank" rel="noopener noreferrer">
                        Reply on WhatsApp
                      </a>
                    )}
                    {replyMail && (
                      <a className="btn btn-outline btn-sm" href={replyMail}>Reply Email</a>
                    )}
                    <button className="btn btn-primary btn-sm" onClick={() => handleSaveAsCustomer(enq)}>+ Save as Customer</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(enq.id)}>Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
