import React, { useState } from 'react';
import { StatusBadge, SkeletonTable, EmptyTableRow, ButtonSpinner } from './SharedUI';
import { api } from '../api/client';
import {
  computeDocumentTotals,
  getInvoicePaymentSummary,
  getCustomerStats,
  getEffectivePrice,
  formatINR,
  IMG,
  normalizeNumericInput
} from '../utils/calculations';

// ===========================================================================
// SCREENS 21-26: CUSTOMER MANAGEMENT, REGISTRATION & 6-TAB PROFILE
// ===========================================================================
export function AdminCustomersPage({ state, loading = false, onNavigate, onNewCustomer, onEditCustomer, onCreateQuotationForCustomer, onOpenWhatsApp }) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);

  const filtered = (state.customers || []).filter((c) => {
    if (type && c.type !== type) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!`${c.name} ${c.mobile} ${c.id} ${c.city || ''}`.toLowerCase().includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sort === 'value') return getCustomerStats(state, b.id).totalBusinessValue - getCustomerStats(state, a.id).totalBusinessValue;
    if (sort === 'name') return a.name.localeCompare(b.name);
    return String(b.registrationDate || '').localeCompare(String(a.registrationDate || ''));
  });

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <>
      <div className="flex-between mb-16">
        <div className="flex-gap">
          <input className="form-control" style={{ width: 250 }} placeholder="Search Name, Mobile, CUST-ID..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          <select className="form-control" style={{ width: 190 }} value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
            <option value="">All Customer Types</option>
            {['Residential Customer', 'Commercial Customer', 'Contractor', 'Dealer', 'Builder', 'Other'].map((t) => <option key={t}>{t}</option>)}
          </select>
          <select className="form-control" style={{ width: 165 }} value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="recent">Newest First</option>
            <option value="value">Highest Business Value</option>
            <option value="name">Name (A–Z)</option>
          </select>
          <button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setType(''); setSort('recent'); setPage(1); }}>Reset</button>
        </div>
        <button className="btn btn-primary" onClick={onNewCustomer}>+ Add New Customer</button>
      </div>

      {loading ? (
        <SkeletonTable rows={5} cols={8} />
      ) : (
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Customer ID</th><th>Customer Name</th><th>Mobile</th><th>Type</th><th>Quotes / Invoices</th><th>Business Value</th><th>Reg. Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <EmptyTableRow
                  colSpan={8}
                  title="No Customers Found"
                  message="Register customers to manage quotations, invoices, payments, and WhatsApp billing."
                  actionLabel="+ Add New Customer"
                  onAction={onNewCustomer}
                />
              ) : pageItems.map((c) => {
                const st = getCustomerStats(state, c.id);
                return (
                  <tr key={c.id}>
                    <td className="mono-code text-xs">{c.id}</td>
                    <td><strong>{c.name}</strong><div className="text-xs text-muted">{c.city || ''}</div></td>
                    <td className="tabular-nums">{c.mobile}</td>
                    <td><span className="badge badge-silver">{c.type}</span></td>
                    <td className="tabular-nums">{st.totalQuotations} Q / {st.totalInvoices} Inv</td>
                    <td className="tabular-nums">
                      <strong>{formatINR(st.totalBusinessValue)}</strong>
                      {st.outstandingBalance > 0 && <div className="text-xs" style={{ color: 'var(--danger)' }}>Due: {formatINR(st.outstandingBalance)}</div>}
                    </td>
                    <td className="text-xs">{c.registrationDate}</td>
                    <td>
                      <div className="flex-gap">
                        <button className="btn btn-primary btn-sm" onClick={() => onNavigate('admin-customer', { id: c.id })}>View History</button>
                        <button className="btn btn-outline btn-sm" onClick={() => onEditCustomer(c.id)}>Edit</button>
                        <button className="btn btn-accent btn-sm" onClick={() => onCreateQuotationForCustomer(c.id)}>+ Quote</button>
                        <button
                          className="btn btn-whatsapp btn-sm"
                          onClick={() => {
                            const latestInv = (state.invoices || []).find((i) => i.customerId === c.id);
                            const latestQuote = (state.quotations || []).find((q) => q.customerId === c.id);
                            if (latestInv) {
                              const ps = getInvoicePaymentSummary(state.payments, latestInv);
                              onOpenWhatsApp({
                                customerName: c.name,
                                customerPhone: c.whatsapp || c.mobile,
                                docType: 'Invoice',
                                docNumber: latestInv.invoiceNumber,
                                totalAmount: ps.grandTotal,
                                summaryText: `Paid: ${formatINR(ps.paidAmount)} | Balance Due: ${formatINR(ps.balance)}`
                              });
                            } else if (latestQuote) {
                              onOpenWhatsApp({
                                customerName: c.name,
                                customerPhone: c.whatsapp || c.mobile,
                                docType: 'Quotation',
                                docNumber: latestQuote.quotationNumber,
                                totalAmount: computeDocumentTotals(latestQuote).grandTotal,
                                summaryText: `${(latestQuote.items || []).length} line item(s)`
                              });
                            } else {
                              onOpenWhatsApp({
                                customerName: c.name,
                                customerPhone: c.whatsapp || c.mobile,
                                docType: 'Account Summary',
                                customMessage: `Hello ${c.name},\n\nGreetings from *${state.settings?.companyName || 'Siddeshwari Glass & Aluminium Co.'}*!\nYour customer profile (${c.id}) is registered with us. Feel free to reply here for quotations or billing updates.\n\nThank you!`
                              });
                            }
                          }}
                        >
                          WhatsApp Bill
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="card-body flex-between">
          <span className="text-xs text-muted">Showing {pageItems.length} of {filtered.length} registered customer(s)</span>
          <div className="flex-gap">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={`btn btn-sm ${p === safePage ? 'btn-primary' : 'btn-outline'}`} onClick={() => setPage(p)}>{p}</button>
            ))}
          </div>
        </div>
      </div>
      )}
    </>
  );
}

export function AdminCustomerFormPage({ state, setState, customerDraftId, onDone, showToast }) {
  const existing = customerDraftId ? (state.customers || []).find((c) => c.id === customerDraftId) : null;
  const nextCustNum = String((state.customers || []).length + 1).padStart(4, '0');
  const autoId = existing ? existing.id : `CUST-${nextCustNum}`;

  const [name, setName] = useState(existing?.name || '');
  const [mobile, setMobile] = useState(existing?.mobile || '');
  const [whatsapp, setWhatsapp] = useState(existing?.whatsapp || '');
  const [email, setEmail] = useState(existing?.email || '');
  const [address, setAddress] = useState(existing?.address || '');
  const [city, setCity] = useState(existing?.city || 'Ahmedabad');
  const [stName, setStName] = useState(existing?.state || 'Gujarat');
  const [pincode, setPincode] = useState(existing?.pincode || '');
  const [type, setType] = useState(existing?.type || 'Residential Customer');
  const [regDate, setRegDate] = useState(existing?.registrationDate || new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const cleanMob = mobile.replace(/\D/g, '');
  const duplicate = cleanMob.length >= 10
    ? (state.customers || []).find((c) => c.id !== existing?.id && c.mobile.replace(/\D/g, '') === cleanMob)
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (duplicate) {
      showToast(`Duplicate mobile number matches ${duplicate.name}!`, 'error');
      return;
    }

    const payload = {
      id: existing ? existing.id : autoId,
      name: name.trim(),
      mobile: mobile.trim(),
      whatsapp: (whatsapp || mobile).trim(),
      email: email.trim(),
      address: address.trim(),
      city: city.trim(),
      state: stName.trim(),
      pincode: pincode.trim(),
      type,
      registrationDate: regDate,
      status: existing ? existing.status : 'Active',
      notes: existing ? (existing.notes || []) : (note.trim() ? [{ id: 'N-' + Date.now(), date: new Date().toISOString().slice(0, 10), author: 'Owner', text: note.trim() }] : [])
    };

    setSaving(true);
    try {
      const saved = existing
        ? await api.updateCustomer(existing.id, payload)
        : await api.createCustomer(payload);
      setState((prev) => ({
        ...prev,
        customers: existing ? prev.customers.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...prev.customers]
      }));
      showToast(`Customer ${saved.name} (${saved.id}) saved to MongoDB!`, 'success');
      onDone(saved.id);
    } catch (err) {
      showToast(err.message || 'Could not save customer.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">{existing ? `Edit Customer: ${existing.name}` : 'Register New Customer'}</h2>
        <span className="badge badge-navy mono-code">{autoId}</span>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Customer ID (Auto-Generated)</label>
              <input className="form-control mono-code" readOnly value={autoId} />
            </div>
            <div className="form-group">
              <label className="form-label">Customer Type <span className="req">*</span></label>
              <select className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
                {['Residential Customer', 'Commercial Customer', 'Contractor', 'Dealer', 'Builder', 'Other'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Customer Name <span className="req">*</span></label>
              <input className="form-control" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name or firm" />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number <span className="req">*</span></label>
              <input className="form-control" required value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="10-digit mobile number" />
              {duplicate && (
                <div className="field-error">Existing customer found: {duplicate.name} ({duplicate.id}). Avoid duplicate registration.</div>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">WhatsApp Number (Optional)</label>
              <input className="form-control" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address (Optional)</label>
              <input type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-group full">
              <label className="form-label">Full Address <span className="req">*</span></label>
              <input className="form-control" required value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-control" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input className="form-control" value={stName} onChange={(e) => setStName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">PIN Code</label>
              <input className="form-control" value={pincode} onChange={(e) => setPincode(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Registration Date</label>
              <input type="date" className="form-control" value={regDate} onChange={(e) => setRegDate(e.target.value)} />
            </div>
            {!existing && (
              <div className="form-group full">
                <label className="form-label">Initial Customer Notes</label>
                <textarea className="form-control" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Requirements, finish preference..." />
              </div>
            )}
          </div>
          <div className="flex-gap mt-24">
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Customer Record'}</button>
            <button type="button" className="btn btn-outline" onClick={() => onDone(null)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminCustomerProfilePage({
  state,
  setState,
  customerId,
  onNavigate,
  onEditCustomer,
  onCreateQuotationForCustomer,
  onLoadQuotation,
  onNewCustomerProject,
  onOpenWhatsApp,
  onOpenPdf,
  showToast
}) {
  const c = (state.customers || []).find((x) => x.id === customerId) || (state.customers || [])[0];
  const [tab, setTab] = useState('overview');
  const [noteInput, setNoteInput] = useState('');
  const [payModal, setPayModal] = useState(null); // { invoiceId, amount, method, date, reference }

  if (!c) return <div className="card"><div className="card-body">Customer not found.</div></div>;

  const stats = getCustomerStats(state, c.id);
  const quotes = (state.quotations || []).filter((q) => q.customerId === c.id);
  const invoices = (state.invoices || []).filter((i) => i.customerId === c.id);
  const projects = (state.projects || []).filter((p) => p.customerId === c.id);
  const payments = (state.payments || []).filter((p) => p.customerId === c.id);

  const handleProjectStatusChange = async (projectId, nextStatus) => {
    try {
      const updated = await api.updateProjectStatus(projectId, nextStatus);
      setState((prev) => ({ ...prev, projects: prev.projects.map((p) => (p.id === updated.id ? updated : p)) }));
      showToast(`Project status updated to ${nextStatus}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    try {
      const updatedCust = await api.addCustomerNote(c.id, noteInput.trim(), 'Owner');
      setState((prev) => ({ ...prev, customers: prev.customers.map((x) => (x.id === updatedCust.id ? updatedCust : x)) }));
      setNoteInput('');
      showToast('Customer note saved to MongoDB!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const submitModalPayment = async () => {
    if (!payModal || Number(payModal.amount) <= 0) {
      showToast('Enter valid positive payment amount.', 'error');
      return;
    }
    try {
      const saved = await api.recordPayment({
        customerId: c.id,
        invoiceId: payModal.invoiceId,
        amount: Number(payModal.amount),
        method: payModal.method,
        date: payModal.date,
        reference: payModal.reference
      });
      setState((prev) => ({ ...prev, payments: [saved, ...prev.payments] }));
      setPayModal(null);
      showToast(`Recorded payment ${formatINR(saved.amount)}!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <div className="card mb-24">
        <div className="card-body flex-between">
          <div>
            <div className="flex-gap mb-8">
              <span className="badge badge-navy mono-code">{c.id}</span>
              <span className="badge badge-silver">{c.type}</span>
              <StatusBadge status={c.status || 'Active'} />
            </div>
            <h1 className="section-title" style={{ fontSize: '1.55rem' }}>{c.name}</h1>
            <div className="text-sm text-secondary mt-8">
              Mobile: <strong>{c.mobile}</strong> | WhatsApp: <strong>{c.whatsapp}</strong> | Email: <strong>{c.email || '—'}</strong>
            </div>
            <div className="text-xs text-muted mt-8">{c.address}, {c.city}, {c.state} – {c.pincode} • Joined {c.registrationDate}</div>
          </div>
          <div className="flex-gap">
            <button className="btn btn-primary" onClick={() => onCreateQuotationForCustomer(c.id)}>+ New Quotation</button>
            <button
              className="btn btn-whatsapp"
              onClick={() => {
                if (invoices.length > 0) {
                  const inv = invoices[0];
                  const ps = getInvoicePaymentSummary(state.payments, inv);
                  onOpenWhatsApp({
                    customerName: c.name,
                    customerPhone: c.whatsapp || c.mobile,
                    docType: 'Invoice',
                    docNumber: inv.invoiceNumber,
                    totalAmount: ps.grandTotal,
                    summaryText: `Paid: ${formatINR(ps.paidAmount)} | Balance Due: ${formatINR(ps.balance)}`
                  });
                } else if (quotes.length > 0) {
                  const q = quotes[0];
                  onOpenWhatsApp({
                    customerName: c.name,
                    customerPhone: c.whatsapp || c.mobile,
                    docType: 'Quotation',
                    docNumber: q.quotationNumber,
                    totalAmount: computeDocumentTotals(q).grandTotal,
                    summaryText: `${(q.items || []).length} line item(s)`
                  });
                } else {
                  onOpenWhatsApp({
                    customerName: c.name,
                    customerPhone: c.whatsapp || c.mobile,
                    docType: 'Customer Account',
                    customMessage: `Hello ${c.name},\n\nGreetings from *${state.settings?.companyName || 'Siddeshwari Glass & Aluminium Co.'}*!\nYour registered Customer ID is ${c.id}. Let us know how we can assist with your Glass & Aluminium work.\n\nThank you!`
                  });
                }
              }}
            >
              WhatsApp {invoices.length > 0 ? 'Latest Bill' : quotes.length > 0 ? 'Latest Quote' : 'Customer'}
            </button>
            <button className="btn btn-outline" onClick={() => onEditCustomer(c.id)}>Edit Profile</button>
            <button className="btn btn-outline" onClick={() => onNewCustomerProject(c.id)}>+ Add Project</button>
          </div>
        </div>
      </div>

      <div className="grid-4 mb-24">
        <div className="stat-card"><div className="stat-label">Total Quotations</div><div className="stat-value tabular-nums">{stats.totalQuotations}</div></div>
        <div className="stat-card"><div className="stat-label">Total Invoices</div><div className="stat-value tabular-nums">{stats.totalInvoices}</div></div>
        <div className="stat-card"><div className="stat-label">Projects (Done / Pending)</div><div className="stat-value tabular-nums">{stats.completedProjects} / {stats.pendingProjects}</div></div>
        <div className="stat-card"><div className="stat-label">Total Business Value</div><div className="stat-value tabular-nums">{formatINR(stats.totalBusinessValue)}</div></div>
        <div className="stat-card"><div className="stat-label">Outstanding Balance</div><div className="stat-value tabular-nums" style={{ color: stats.outstandingBalance > 0 ? 'var(--danger)' : 'var(--success)' }}>{formatINR(stats.outstandingBalance)}</div></div>
        <div className="stat-card"><div className="stat-label">Last Transaction</div><div className="stat-value" style={{ fontSize: '1.15rem' }}>{stats.lastTransactionDate}</div></div>
      </div>

      <div className="tabs-bar">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'quotations', label: `Quotations (${quotes.length})` },
          { id: 'invoices', label: `Invoices (${invoices.length})` },
          { id: 'projects', label: `Projects (${projects.length})` },
          { id: 'payments', label: `Payments (${payments.length})` },
          { id: 'notes', label: `Notes (${(c.notes || []).length})` }
        ].map((t) => (
          <button key={t.id} className={`tab-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header"><h3 className="card-title">Previously Purchased Glass &amp; Aluminium</h3></div>
            <div className="card-body">
              {invoices.flatMap((i) => i.items || []).length ? (
                invoices.flatMap((i) => i.items || []).map((it, idx) => (
                  <div key={idx} className="flex-between mb-8" style={{ paddingBottom: 8, borderBottom: '1px solid var(--silver-200)' }}>
                    <div><strong>{it.name}</strong><div className="text-xs text-muted">{it.description} • {it.measureQty} {it.measureUnit}</div></div>
                    <strong className="tabular-nums">{formatINR(it.total)}</strong>
                  </div>
                ))
              ) : <p className="text-sm text-muted">No invoiced items yet.</p>}
            </div>
          </div>
          <div className="card">
            <div className="card-header"><h3 className="card-title">Recent Activity Summary</h3></div>
            <div className="card-body">
              <p className="text-sm text-secondary mb-12"><strong>Quotations:</strong> {quotes.length} recorded</p>
              <p className="text-sm text-secondary mb-12"><strong>Invoices:</strong> {invoices.length} issued ({formatINR(stats.totalPaid)} collected)</p>
              <p className="text-sm text-secondary mb-12"><strong>Work Orders / Projects:</strong> {projects.length} linked</p>
              {invoices.length > 0 && (
                <button className="btn btn-primary btn-sm" onClick={() => setPayModal({ invoiceId: invoices[0].id, amount: stats.outstandingBalance || 5000, method: 'UPI', date: new Date().toISOString().slice(0, 10), reference: '' })}>
                  Record Payment for Customer
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'quotations' && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Quote #</th><th>Date</th><th>Items</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {quotes.length ? quotes.map((q) => (
                  <tr key={q.id}>
                    <td><strong>{q.quotationNumber}</strong></td>
                    <td>{q.date}</td>
                    <td className="text-xs">{(q.items || []).map((i) => `${i.name} (${i.measureQty} ${i.measureUnit})`).join('; ')}</td>
                    <td className="tabular-nums"><strong>{formatINR(computeDocumentTotals(q).grandTotal)}</strong></td>
                    <td><StatusBadge status={q.status} /></td>
                    <td>
                      <div className="flex-gap">
                        <button className="btn btn-outline btn-sm" onClick={() => onLoadQuotation(q.id)}>Open</button>
                        <button className="btn btn-outline btn-sm" onClick={() => onOpenPdf({ docType: 'Quotation', docNumber: q.quotationNumber })}>PDF</button>
                        <button className="btn btn-whatsapp btn-sm" onClick={() => onOpenWhatsApp({ customerName: c.name, customerPhone: c.whatsapp || c.mobile, docType: 'Quotation', docNumber: q.quotationNumber, totalAmount: computeDocumentTotals(q).grandTotal, summaryText: 'Customer quote history' })}>WhatsApp</button>
                      </div>
                    </td>
                  </tr>
                )) : <tr><td colSpan="6" className="text-muted">No quotations recorded for this customer.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'invoices' && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Invoice #</th><th>Date</th><th>Items</th><th>Final Amount</th><th>Payment Status</th><th>Actions</th></tr></thead>
              <tbody>
                {invoices.length ? invoices.map((inv) => {
                  const ps = getInvoicePaymentSummary(state.payments, inv);
                  return (
                    <tr key={inv.id}>
                      <td><strong>{inv.invoiceNumber}</strong></td>
                      <td>{inv.date}</td>
                      <td className="text-xs">{(inv.items || []).length} product line(s)</td>
                      <td className="tabular-nums"><strong>{formatINR(ps.grandTotal)}</strong></td>
                      <td><StatusBadge status={ps.status} /><div className="text-xs text-muted">Due: {formatINR(ps.balance)}</div></td>
                      <td>
                        <div className="flex-gap">
                          <button className="btn btn-primary btn-sm" onClick={() => onNavigate('invoice-preview', { id: inv.id })}>View / PDF</button>
                          <button className="btn btn-whatsapp btn-sm" onClick={() => onOpenWhatsApp({ customerName: c.name, customerPhone: c.whatsapp || c.mobile, docType: 'Invoice', docNumber: inv.invoiceNumber, totalAmount: ps.grandTotal, summaryText: 'Invoice history' })}>WhatsApp</button>
                          {ps.balance > 0 && (
                            <button className="btn btn-outline btn-sm" onClick={() => setPayModal({ invoiceId: inv.id, amount: ps.balance, method: 'UPI', date: new Date().toISOString().slice(0, 10), reference: '' })}>
                              Pay
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                }) : <tr><td colSpan="6" className="text-muted">No invoices recorded for this customer.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'projects' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Customer Work / Project Records</h3>
            <button className="btn btn-primary btn-sm" onClick={() => onNewCustomerProject(c.id)}>+ Add Project Record</button>
          </div>
          <div className="card-body">
            {projects.length ? projects.map((prj) => (
              <div key={prj.id} className="card mb-12">
                <div className="card-body flex-between">
                  <div className="flex-gap">
                    <img src={(prj.images && prj.images[0]) || IMG.projOffice} alt={prj.name} style={{ width: 64, height: 52, objectFit: 'cover', borderRadius: 6 }} />
                    <div>
                      <strong>{prj.name}</strong> <span className="badge badge-silver">{prj.mainCategory}</span>
                      <div className="text-xs text-muted">{prj.description.slice(0, 100)} • {prj.completionDate}</div>
                    </div>
                  </div>
                  <div className="flex-gap">
                    <select className="form-control" style={{ width: 145 }} value={prj.status} onChange={(e) => handleProjectStatusChange(prj.id, e.target.value)}>
                      {['Pending', 'In Progress', 'Completed'].map((st) => <option key={st}>{st}</option>)}
                    </select>
                    <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-projects')}>Edit / Photos</button>
                  </div>
                </div>
              </div>
            )) : <p className="text-sm text-muted">No projects linked to this customer yet.</p>}
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Date</th><th>Invoice</th><th>Amount</th><th>Method</th><th>Reference</th></tr></thead>
              <tbody>
                {payments.length ? payments.map((p) => (
                  <tr key={p.id}>
                    <td>{p.date}</td>
                    <td>{p.invoiceId}</td>
                    <td className="tabular-nums"><strong>{formatINR(p.amount)}</strong></td>
                    <td>{p.method}</td>
                    <td className="mono-code text-xs">{p.reference || '—'}</td>
                  </tr>
                )) : <tr><td colSpan="5" className="text-muted">No payments logged yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'notes' && (
        <div className="card">
          <div className="card-header"><h3 className="card-title">Customer Notes &amp; Follow-Up Reminders</h3></div>
          <div className="card-body">
            <form onSubmit={handleAddNote} className="flex-gap mb-16">
              <input className="form-control" style={{ flex: 1 }} required placeholder="Add requirement, follow-up reminder, special instruction..." value={noteInput} onChange={(e) => setNoteInput(e.target.value)} />
              <button type="submit" className="btn btn-primary">Add Note</button>
            </form>
            {(c.notes || []).map((n) => (
              <div key={n.id} style={{ padding: 12, background: 'var(--silver-100)', borderRadius: 6, marginBottom: 8 }}>
                <div className="text-xs text-muted">{n.date} • {n.author}</div>
                <div className="text-sm mt-8">{n.text}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {payModal && (
        <div className="modal-backdrop open no-print" onClick={(e) => e.target === e.currentTarget && setPayModal(null)}>
          <div className="modal-dialog">
            <div className="modal-header">
              <h3 className="card-title">Record Customer Payment</h3>
              <button className="modal-close-btn" onClick={() => setPayModal(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group full">
                  <label className="form-label">Select Invoice</label>
                  <select className="form-control" value={payModal.invoiceId} onChange={(e) => setPayModal({ ...payModal, invoiceId: e.target.value })}>
                    {invoices.map((i) => <option key={i.id} value={i.id}>{i.invoiceNumber} (Due: {formatINR(getInvoicePaymentSummary(state.payments, i).balance)})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Amount (₹)</label>
                  <input type="number" className="form-control" min="1" value={payModal.amount} onChange={(e) => setPayModal({ ...payModal, amount: normalizeNumericInput(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Method</label>
                  <select className="form-control" value={payModal.method} onChange={(e) => setPayModal({ ...payModal, method: e.target.value })}>
                    {['UPI', 'Cash', 'Bank Transfer', 'Cheque', 'Other'].map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input type="date" className="form-control" value={payModal.date} onChange={(e) => setPayModal({ ...payModal, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Transaction Reference</label>
                  <input className="form-control" value={payModal.reference} onChange={(e) => setPayModal({ ...payModal, reference: e.target.value })} placeholder="UPI / NEFT Ref" />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setPayModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitModalPayment}>Save Payment</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ===========================================================================
// SCREENS 27-29: QUOTATIONS & INVOICES MANAGEMENT
// ===========================================================================
export function AdminQuotationsPage({
  state,
  loading = false,
  setState,
  onLoadQuotation,
  onConvertQuotation,
  onNavigate,
  onOpenWhatsApp,
  onOpenPdf,
  showToast
}) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [date, setDate] = useState('');

  const filtered = (state.quotations || []).filter((q) => {
    if (status && q.status !== status) return false;
    if (customerId && q.customerId !== customerId) return false;
    if (date && q.date !== date) return false;
    if (search) {
      const cust = (state.customers || []).find((c) => c.id === q.customerId);
      if (!`${q.quotationNumber} ${cust ? cust.name : ''}`.toLowerCase().includes(search.toLowerCase())) return false;
    }
    return true;
  });

  const handleDeleteDraft = async (id) => {
    try {
      await api.deleteDraftQuotation(id);
      setState((prev) => ({ ...prev, quotations: prev.quotations.filter((q) => q.id !== id) }));
      showToast('Draft quotation deleted.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <div className="card mb-16">
        <div className="card-body">
          <div className="grid-4" style={{ gap: 12 }}>
            <input className="form-control" placeholder="Search Quote # or Customer..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All Statuses</option>
              {['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired', 'Converted to Invoice'].map((st) => <option key={st}>{st}</option>)}
            </select>
            <select className="form-control" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">All Customers</option>
              {(state.customers || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <div className="flex-gap">
              <input type="date" className="form-control" style={{ flex: 1 }} value={date} onChange={(e) => setDate(e.target.value)} />
              <button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setStatus(''); setCustomerId(''); setDate(''); }}>Reset</button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={5} cols={7} />
      ) : (
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Quote #</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <EmptyTableRow
                  colSpan={7}
                  title="No Quotations Yet"
                  message="Create a quotation from the Glass Calculator, Aluminium Calculator, or Quotation Generator."
                  actionLabel="+ Create Quotation"
                  onAction={() => onNavigate('admin-quotation-edit')}
                />
              ) : filtered.map((q) => {
                const c = (state.customers || []).find((x) => x.id === q.customerId);
                const grand = computeDocumentTotals(q).grandTotal;
                return (
                  <tr key={q.id}>
                    <td><strong>{q.quotationNumber}</strong></td>
                    <td>{c ? c.name : '—'}</td>
                    <td className="text-xs">{q.date}</td>
                    <td>{(q.items || []).length}</td>
                    <td className="tabular-nums"><strong>{formatINR(grand)}</strong></td>
                    <td><StatusBadge status={q.status} /></td>
                    <td>
                      <div className="flex-gap">
                        <button className="btn btn-outline btn-sm" onClick={() => onLoadQuotation(q.id)}>Edit</button>
                        <button className="btn btn-outline btn-sm" onClick={() => onOpenPdf({ docType: 'Quotation', docNumber: q.quotationNumber })}>PDF</button>
                        <button className="btn btn-whatsapp btn-sm" onClick={() => onOpenWhatsApp({ customerName: c?.name, customerPhone: c?.whatsapp || c?.mobile, docType: 'Quotation', docNumber: q.quotationNumber, totalAmount: grand, summaryText: 'Quotation from management' })}>WA</button>
                        {q.status !== 'Converted to Invoice' && (
                          <button className="btn btn-primary btn-sm" onClick={() => onConvertQuotation(q.id)}>Convert</button>
                        )}
                        {q.status === 'Draft' && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDeleteDraft(q.id)}>Delete</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </>
  );
}

export function AdminInvoicesPage({ state, loading = false, onNavigate, onOpenWhatsApp }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [customerId, setCustomerId] = useState('');

  const filtered = (state.invoices || []).filter((inv) => {
    const ps = getInvoicePaymentSummary(state.payments, inv);
    if (status && ps.status !== status) return false;
    if (customerId && inv.customerId !== customerId) return false;
    if (search) {
      const cust = (state.customers || []).find((c) => c.id === inv.customerId);
      if (!`${inv.invoiceNumber} ${cust ? cust.name : ''}`.toLowerCase().includes(search.toLowerCase())) return false;
    }
    return true;
  });

  return (
    <>
      <div className="card mb-16">
        <div className="card-body">
          <div className="grid-4" style={{ gap: 12 }}>
            <input className="form-control" placeholder="Search Invoice # or Customer..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All Payment Statuses</option>
              {['Paid', 'Partially Paid', 'Unpaid'].map((st) => <option key={st}>{st}</option>)}
            </select>
            <select className="form-control" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">All Customers</option>
              {(state.customers || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setStatus(''); setCustomerId(''); }}>Reset Filters</button>
          </div>
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={5} cols={8} />
      ) : (
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Invoice #</th><th>Quote Ref</th><th>Customer</th><th>Date</th><th>Grand Total</th><th>Paid / Balance</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <EmptyTableRow
                  colSpan={8}
                  title="No Invoices Issued Yet"
                  message="Convert any saved Quotation into a Tax Invoice to print, share on WhatsApp, or track payments."
                  actionLabel="View Quotations"
                  onAction={() => onNavigate('admin-quotations')}
                />
              ) : filtered.map((inv) => {
                const c = (state.customers || []).find((x) => x.id === inv.customerId);
                const ps = getInvoicePaymentSummary(state.payments, inv);
                return (
                  <tr key={inv.id}>
                    <td><strong>{inv.invoiceNumber}</strong></td>
                    <td className="text-xs">{inv.quotationId || 'Direct'}</td>
                    <td>{c ? c.name : '—'}</td>
                    <td className="text-xs">{inv.date}</td>
                    <td className="tabular-nums"><strong>{formatINR(ps.grandTotal)}</strong></td>
                    <td className="tabular-nums text-xs">{formatINR(ps.paidAmount)} / <strong style={{ color: ps.balance > 0 ? 'var(--danger)' : 'var(--success)' }}>{formatINR(ps.balance)}</strong></td>
                    <td><StatusBadge status={ps.status} /></td>
                    <td>
                      <div className="flex-gap">
                        <button className="btn btn-primary btn-sm" onClick={() => onNavigate('invoice-preview', { id: inv.id })}>Preview / PDF</button>
                        <button className="btn btn-whatsapp btn-sm" onClick={() => onOpenWhatsApp({ customerName: c?.name, customerPhone: c?.whatsapp || c?.mobile, docType: 'Invoice', docNumber: inv.invoiceNumber, totalAmount: ps.grandTotal, summaryText: `Balance due: ${formatINR(ps.balance)}` })}>WhatsApp</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </>
  );
}

// ===========================================================================
// SCREEN 30: PAYMENT MANAGEMENT
// ===========================================================================
export function AdminPaymentsPage({ state, loading = false, setState, showToast }) {
  const invoices = state.invoices || [];
  const customers = state.customers || [];
  const [customerId, setCustomerId] = useState(customers[0]?.id || '');
  const custInvs = invoices.filter((i) => !customerId || i.customerId === customerId);
  const [invoiceId, setInvoiceId] = useState(custInvs[0]?.id || invoices[0]?.id || '');
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState('UPI');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState('');
  const [saving, setSaving] = useState(false);

  if (loading) return <SkeletonTable rows={5} cols={6} />;

  const handleCustomerChange = (val) => {
    setCustomerId(val);
    const matches = invoices.filter((i) => i.customerId === val);
    setInvoiceId(matches[0]?.id || '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!invoiceId || Number(amount) <= 0) {
      showToast('Select invoice and enter positive payment amount.', 'error');
      return;
    }
    const inv = invoices.find((i) => i.id === invoiceId);
    setSaving(true);
    try {
      const saved = await api.recordPayment({
        customerId: inv ? inv.customerId : customerId,
        invoiceId,
        amount: Number(amount),
        method,
        date,
        reference
      });
      setState((prev) => ({ ...prev, payments: [saved, ...prev.payments] }));
      setAmount(0);
      setReference('');
      showToast(`Recorded payment ${formatINR(saved.amount)} in MongoDB!`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not record payment.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div className="card">
        <div className="card-header"><h2 className="card-title">Record New Payment</h2></div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group mb-12">
              <label className="form-label">Select Customer <span className="req">*</span></label>
              <select className="form-control" value={customerId} onChange={(e) => handleCustomerChange(e.target.value)}>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.id} – {c.name}</option>)}
              </select>
            </div>
            <div className="form-group mb-12">
              <label className="form-label">Select Invoice <span className="req">*</span></label>
              <select className="form-control" required value={invoiceId} onChange={(e) => setInvoiceId(e.target.value)}>
                {custInvs.map((inv) => {
                  const ps = getInvoicePaymentSummary(state.payments, inv);
                  return <option key={inv.id} value={inv.id}>{inv.invoiceNumber} (Due: {formatINR(ps.balance)})</option>;
                })}
              </select>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Payment Amount (₹) <span className="req">*</span></label>
                <input
                  type="number"
                  className="form-control"
                  min="1"
                  required
                  value={amount}
                  onFocus={(e) => { if (e.target.value === '0') try { e.target.select(); } catch (err) {} }}
                  onChange={(e) => setAmount(normalizeNumericInput(e.target.value))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Payment Method</label>
                <select className="form-control" value={method} onChange={(e) => setMethod(e.target.value)}>
                  {['UPI', 'Cash', 'Bank Transfer', 'Cheque', 'Other'].map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Payment Date</label>
                <input type="date" className="form-control" required value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Transaction Reference (Optional)</label>
                <input className="form-control" placeholder="UPI ID / NEFT / Cheque #" value={reference} onChange={(e) => setReference(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary mt-16" disabled={saving}>
              {saving && <ButtonSpinner />}
              {saving ? 'Saving Payment...' : 'Save Payment & Update Balance'}
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2 className="card-title">Outstanding Balances &amp; Payment History</h2></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Invoice</th><th>Customer</th><th>Total</th><th>Paid</th><th>Balance</th><th>Status</th></tr></thead>
            <tbody>
              {invoices.map((inv) => {
                const c = customers.find((x) => x.id === inv.customerId);
                const ps = getInvoicePaymentSummary(state.payments, inv);
                return (
                  <tr key={inv.id}>
                    <td><strong>{inv.invoiceNumber}</strong></td>
                    <td>{c ? c.name : '—'}</td>
                    <td className="tabular-nums">{formatINR(ps.grandTotal)}</td>
                    <td className="tabular-nums">{formatINR(ps.paidAmount)}</td>
                    <td className="tabular-nums" style={{ color: ps.balance > 0 ? 'var(--danger)' : 'var(--success)' }}><strong>{formatINR(ps.balance)}</strong></td>
                    <td><StatusBadge status={ps.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="card-body">
          <div className="text-xs fw-700 text-muted mb-8">ALL PAYMENT ENTRIES</div>
          {(state.payments || []).map((p) => (
            <div key={p.id} className="flex-between text-xs mb-8" style={{ paddingBottom: 6, borderBottom: '1px solid var(--silver-200)' }}>
              <span>{p.date} • <strong>{p.invoiceId}</strong> ({p.method}) {p.reference ? `• ${p.reference}` : ''}</span>
              <strong style={{ color: 'var(--success)' }} className="tabular-nums">{formatINR(p.amount)}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===========================================================================
// SCREEN 31: PRICING MANAGEMENT
// ===========================================================================
export function AdminPricingPage({ state, setState, showToast }) {
  const s = state.settings;
  const [labour, setLabour] = useState(s.defaultLabourCharge || 0);
  const [install, setInstall] = useState(s.defaultInstallationCharge || 0);
  const [transport, setTransport] = useState(s.defaultTransportCharge || 0);
  const [gst, setGst] = useState(s.defaultGstPercent ?? 18);

  const saveThicknessRate = async (product, tIdx, field, val) => {
    const nextThicknesses = product.thicknesses.map((t, idx) => {
      if (idx !== tIdx) return t;
      if (field === 'price') return { ...t, price: Number(val || 0) };
      return { ...t, overridePrice: val === '' ? null : Number(val) };
    });
    const payload = { ...product, thicknesses: nextThicknesses, price: nextThicknesses[0]?.price || product.price };
    try {
      const updated = await api.updateProduct(product.id, payload);
      setState((prev) => ({ ...prev, products: prev.products.map((p) => (p.id === updated.id ? updated : p)) }));
      showToast('Rate updated in MongoDB.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const saveDefaults = async (e) => {
    e.preventDefault();
    try {
      const updated = await api.updateSettings({
        defaultLabourCharge: Number(labour),
        defaultInstallationCharge: Number(install),
        defaultTransportCharge: Number(transport),
        defaultGstPercent: Number(gst)
      });
      setState((prev) => ({ ...prev, settings: { ...prev.settings, ...updated } }));
      showToast('Default charges & GST saved to MongoDB!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <div className="card mb-24">
        <div className="card-header">
          <h2 className="card-title">Glass &amp; Aluminium Master Rate Sheet (Illustrative)</h2>
          <span className="illustrative-note">Base Rate vs Manual Override Clearly Marked</span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Product</th><th>Thickness / Series</th><th>Auto Rate (₹)</th><th>Manual Override (₹)</th><th>Effective Rate</th></tr></thead>
            <tbody>
              {(state.products || []).flatMap((p) =>
                (p.thicknesses || []).map((t, tIdx) => {
                  const eff = getEffectivePrice(t);
                  const isOverridden = t.overridePrice != null && t.overridePrice !== '';
                  return (
                    <tr key={`${p.id}-${tIdx}`}>
                      <td><strong>{p.name}</strong><div className="text-xs text-muted">{p.mainCategory} ({p.unit})</div></td>
                      <td>{t.label}</td>
                      <td>
                        <input
                          type="number"
                          className="form-control"
                          style={{ width: 110 }}
                          defaultValue={t.price}
                          onBlur={(e) => {
                            if (Number(e.target.value) !== t.price) saveThicknessRate(p, tIdx, 'price', e.target.value);
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="form-control"
                          style={{ width: 120 }}
                          placeholder="Auto"
                          defaultValue={t.overridePrice ?? ''}
                          onBlur={(e) => saveThicknessRate(p, tIdx, 'overridePrice', e.target.value)}
                        />
                      </td>
                      <td>
                        <strong className="tabular-nums">{formatINR(eff)} / {p.unit}</strong>{' '}
                        {isOverridden
                          ? <span className="badge badge-warning">Overridden</span>
                          : <span className="badge badge-silver">Auto Catalog</span>}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2 className="card-title">Default Additional Charges &amp; GST Settings</h2></div>
        <div className="card-body">
          <form onSubmit={saveDefaults}>
            <div className="grid-4" style={{ gap: 14 }}>
              <div className="form-group"><label className="form-label">Default Labour (₹)</label><input type="number" className="form-control" value={labour} onChange={(e) => setLabour(normalizeNumericInput(e.target.value))} /></div>
              <div className="form-group"><label className="form-label">Default Installation (₹)</label><input type="number" className="form-control" value={install} onChange={(e) => setInstall(normalizeNumericInput(e.target.value))} /></div>
              <div className="form-group"><label className="form-label">Default Transport (₹)</label><input type="number" className="form-control" value={transport} onChange={(e) => setTransport(normalizeNumericInput(e.target.value))} /></div>
              <div className="form-group"><label className="form-label">Default GST (%)</label><input type="number" className="form-control" value={gst} onChange={(e) => setGst(normalizeNumericInput(e.target.value))} /></div>
            </div>
            <button type="submit" className="btn btn-primary mt-16">Save Pricing Defaults</button>
          </form>
        </div>
      </div>
    </>
  );
}

// ===========================================================================
// SCREEN 32: ADMIN SETTINGS & CREDENTIALS
// ===========================================================================
export function AdminSettingsPage({ state, setState, currentAdmin, onUpdateCurrentAdmin, showToast }) {
  const s = state.settings || {};
  const activeAdmin = currentAdmin || state.currentAdmin || {};
  const [company, setCompany] = useState({
    companyName: s.companyName || '',
    gstin: s.gstin || '',
    phone: s.phone || '',
    whatsapp: s.whatsapp || '',
    email: s.email || '',
    upiId: s.upiId || '',
    address: s.address || '',
    businessHours: s.businessHours || '',
    bankDetails: s.bankDetails || '',
    terms: s.terms || ''
  });
  const [creds, setCreds] = useState({
    name: activeAdmin.name || '',
    mobile: activeAdmin.mobile || '',
    email: activeAdmin.email || '',
    currentPassword: '',
    newPassword: ''
  });
  const [flushing, setFlushing] = useState(false);
  const [savingCompany, setSavingCompany] = useState(false);
  const [savingCreds, setSavingCreds] = useState(false);

  React.useEffect(() => {
    if (!activeAdmin?.id) return;
    setCreds((prev) => ({
      ...prev,
      name: activeAdmin.name || '',
      mobile: activeAdmin.mobile || '',
      email: activeAdmin.email || ''
    }));
  }, [activeAdmin.id, activeAdmin.name, activeAdmin.mobile, activeAdmin.email]);

  const saveCompany = async (e) => {
    e.preventDefault();
    setSavingCompany(true);
    try {
      const updated = await api.updateSettings(company);
      setState((prev) => ({ ...prev, settings: { ...prev.settings, ...updated } }));
      showToast('Company & invoice settings saved to MongoDB!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingCompany(false);
    }
  };

  const saveCredentials = async (e) => {
    e.preventDefault();
    setSavingCreds(true);
    try {
      const updatedAdmin = await api.updateMyCredentials(creds);
      if (onUpdateCurrentAdmin) onUpdateCurrentAdmin(updatedAdmin);
      else setState((prev) => ({ ...prev, currentAdmin: updatedAdmin }));
      setCreds((prev) => ({
        ...prev,
        name: updatedAdmin.name || prev.name,
        mobile: updatedAdmin.mobile || prev.mobile,
        email: updatedAdmin.email || prev.email,
        currentPassword: '',
        newPassword: ''
      }));
      showToast('Your Admin login credentials have been updated!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update credentials.', 'error');
    } finally {
      setSavingCreds(false);
    }
  };

  const handleFlushBusinessData = async () => {
    if (!window.confirm('Flush all products, projects, customers, quotations, invoices, payments, and enquiries from MongoDB? Your Admin accounts and Company Settings will be preserved.')) {
      return;
    }
    setFlushing(true);
    try {
      const fresh = await api.flushBusinessData();
      setState(fresh);
      showToast('All business data flushed from MongoDB. Ready for fresh live entries.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to flush business data.', 'error');
    } finally {
      setFlushing(false);
    }
  };

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div className="card">
        <div className="card-header"><h2 className="card-title">Company &amp; Invoice Settings</h2></div>
        <div className="card-body">
          <form onSubmit={saveCompany}>
            <div className="form-group mb-12"><label className="form-label">Company Name</label><input className="form-control" value={company.companyName} onChange={(e) => setCompany({ ...company, companyName: e.target.value })} /></div>
            <div className="form-group mb-12"><label className="form-label">GSTIN</label><input className="form-control" value={company.gstin} onChange={(e) => setCompany({ ...company, gstin: e.target.value })} /></div>
            <div className="form-grid mb-12">
              <div className="form-group"><label className="form-label">Phone</label><input className="form-control" value={company.phone} onChange={(e) => setCompany({ ...company, phone: e.target.value })} /></div>
              <div className="form-group"><label className="form-label">WhatsApp Number</label><input className="form-control" value={company.whatsapp} onChange={(e) => setCompany({ ...company, whatsapp: e.target.value })} /></div>
            </div>
            <div className="form-group mb-12"><label className="form-label">Email Address</label><input className="form-control" value={company.email} onChange={(e) => setCompany({ ...company, email: e.target.value })} /></div>
            <div className="form-group mb-12"><label className="form-label">UPI ID</label><input className="form-control" value={company.upiId} onChange={(e) => setCompany({ ...company, upiId: e.target.value })} /></div>
            <div className="form-group mb-12"><label className="form-label">Business Address</label><input className="form-control" value={company.address} onChange={(e) => setCompany({ ...company, address: e.target.value })} /></div>
            <div className="form-group mb-12"><label className="form-label">Business Hours</label><input className="form-control" value={company.businessHours} onChange={(e) => setCompany({ ...company, businessHours: e.target.value })} /></div>
            <div className="form-group mb-12"><label className="form-label">Bank Account Details</label><input className="form-control" value={company.bankDetails} onChange={(e) => setCompany({ ...company, bankDetails: e.target.value })} /></div>
            <div className="form-group mb-12"><label className="form-label">Invoice Terms &amp; Conditions</label><textarea className="form-control" rows={4} value={company.terms} onChange={(e) => setCompany({ ...company, terms: e.target.value })} /></div>
            <button type="submit" className="btn btn-primary" disabled={savingCompany}>
              {savingCompany && <ButtonSpinner />}
              {savingCompany ? 'Saving Settings...' : 'Save Settings'}
            </button>
          </form>
        </div>
      </div>

      <div>
        <div className="card mb-24">
          <div className="card-header">
            <div>
              <h2 className="card-title">My Admin Login Credentials</h2>
              <div className="text-xs text-muted">Scoped exclusively to signed-in account: <strong>{activeAdmin.id || 'ADM'}</strong></div>
            </div>
          </div>
          <div className="card-body">
            <div className="demo-banner mb-12" style={{ borderLeftColor: 'var(--navy-700)' }}>
              <span>Changes here update <strong>only your own Admin account</strong> ({activeAdmin.email || activeAdmin.mobile}). Other Admin accounts cannot be viewed or modified here.</span>
            </div>
            <form onSubmit={saveCredentials}>
              <div className="form-group mb-12">
                <label className="form-label">Display Name <span className="req">*</span></label>
                <input className="form-control" required value={creds.name} onChange={(e) => setCreds({ ...creds, name: e.target.value })} />
              </div>
              <div className="form-group mb-12">
                <label className="form-label">My Mobile No <span className="req">*</span></label>
                <input className="form-control" required value={creds.mobile} onChange={(e) => setCreds({ ...creds, mobile: e.target.value })} />
              </div>
              <div className="form-group mb-12">
                <label className="form-label">My Email <span className="req">*</span></label>
                <input type="email" className="form-control" required value={creds.email} onChange={(e) => setCreds({ ...creds, email: e.target.value })} />
              </div>
              <div className="form-group mb-12">
                <label className="form-label">Current Password <span className="req">*</span></label>
                <input type="password" className="form-control" required placeholder="Verify your current password" value={creds.currentPassword} onChange={(e) => setCreds({ ...creds, currentPassword: e.target.value })} />
              </div>
              <div className="form-group mb-16">
                <label className="form-label">New Password (leave blank to keep current)</label>
                <input type="password" className="form-control" minLength={6} placeholder="Enter new password (min 6 chars)" value={creds.newPassword} onChange={(e) => setCreds({ ...creds, newPassword: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm" disabled={savingCreds}>
                {savingCreds && <ButtonSpinner />}
                {savingCreds ? 'Updating...' : 'Update My Login Credentials'}
              </button>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h2 className="card-title">Database &amp; Stack Status</h2></div>
          <div className="card-body">
            <p className="text-sm text-secondary mb-12">Active Stack: <strong>React 18 + Java 17 Spring Boot + MongoDB Atlas</strong></p>
            <p className="text-xs text-muted mb-16">Clear all products, portfolio projects, customers, quotations, invoices, payments, and enquiries from MongoDB (Admin accounts &amp; company settings stay intact):</p>
            <button className="btn btn-danger btn-sm" onClick={handleFlushBusinessData} disabled={flushing}>
              {flushing && <ButtonSpinner />}
              {flushing ? 'Flushing...' : 'Flush All Business Data'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
