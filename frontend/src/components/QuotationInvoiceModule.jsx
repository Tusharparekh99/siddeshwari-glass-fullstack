import React, { useState } from 'react';
import { LogoSVG, StatusBadge, ButtonSpinner, ErrorFallbackPage } from './SharedUI';
import { api } from '../api/client';
import {
  calculateGlassItem,
  calculateAluminiumItem,
  getProductThicknessPrice,
  computeDocumentTotals,
  getInvoicePaymentSummary,
  formatINR,
  numberToWordsINR,
  unitShort,
  normalizeNumericInput
} from '../utils/calculations';

function NumericField({ value, onChange, min = 0, step = 'any', readOnly = false, onBlur }) {
  return (
    <input
      type="number"
      className="form-control"
      min={min}
      step={step}
      readOnly={readOnly}
      value={value}
      onFocus={(e) => {
        if (!readOnly && e.target.value === '0') {
          try { e.target.select(); } catch (err) {}
        }
      }}
      onChange={(e) => onChange(normalizeNumericInput(e.target.value))}
      onBlur={onBlur}
    />
  );
}

// ===========================================================================
// PAGE 4: GLASS PRICE CALCULATOR
// ===========================================================================
export function GlassCalculatorView({
  state,
  draft,
  setDraft,
  onGenerateQuotation,
  onNavigate,
  showToast
}) {
  const glassProducts = (state.products || []).filter((p) => p.mainCategory === 'Glass Products' && p.status === 'Active');
  const selectedProd = glassProducts.find((p) => p.id === draft.productId) || glassProducts[0];
  const thicknesses = (selectedProd && selectedProd.thicknesses) || [];
  const activeThick = thicknesses.some((t) => t.label === draft.thickness)
    ? draft.thickness
    : (selectedProd?.defaultThickness || thicknesses[0]?.label || '');
  const ratePerSqFt = getProductThicknessPrice(selectedProd, activeThick);

  const w = Number(draft.width);
  const h = Number(draft.height);
  const qty = Number(draft.quantity);
  const addChg = Number(draft.additionalCharges || 0);
  const disc = Number(draft.discount || 0);

  const errors = {};
  if (!Number.isFinite(w) || w <= 0) errors.width = 'Enter valid positive width';
  if (!Number.isFinite(h) || h <= 0) errors.height = 'Enter valid positive height';
  if (!Number.isFinite(qty) || qty < 1 || !Number.isInteger(qty)) errors.quantity = 'Quantity must be integer >= 1';
  if (addChg < 0) errors.additionalCharges = 'Cannot be negative';
  if (disc < 0) errors.discount = 'Cannot be negative';

  const visibleErrors = {
    width: (draft.touched?.width || draft.submitted) ? errors.width : '',
    height: (draft.touched?.height || draft.submitted) ? errors.height : '',
    quantity: (draft.touched?.quantity || draft.submitted) ? errors.quantity : '',
    additionalCharges: (draft.touched?.additionalCharges || draft.submitted) ? errors.additionalCharges : '',
    discount: (draft.touched?.discount || draft.submitted) ? errors.discount : ''
  };

  const valid = Object.keys(errors).length === 0;
  const calc = valid
    ? calculateGlassItem({ width: w, height: h, unit: draft.unit, quantity: qty, ratePerSqFt })
    : { areaPerPiece: 0, totalArea: 0, basePrice: 0 };
  const grandTotal = Math.max(0, calc.basePrice + addChg - disc);

  const buildCurrentItem = () => ({
    id: 'GC-' + Date.now(),
    productId: selectedProd?.id || '',
    category: 'Glass Products',
    name: selectedProd?.name || 'Glass Product',
    description: `${selectedProd?.name || 'Glass'} (${activeThick}) – ${w} x ${h} ${unitShort(draft.unit)}`,
    thickness: activeThick,
    width: w,
    height: h,
    length: 0,
    unit: draft.unit,
    quantity: qty,
    measureQty: calc.totalArea,
    measureUnit: 'sq. ft.',
    autoPrice: ratePerSqFt,
    unitPrice: ratePerSqFt,
    isOverridden: false,
    additionalCharges: addChg,
    discount: disc,
    total: grandTotal
  });

  const touch = (field) => setDraft((prev) => ({ ...prev, touched: { ...(prev.touched || {}), [field]: true } }));

  const addOrSaveItem = () => {
    setDraft((prev) => ({ ...prev, submitted: true }));
    if (!valid) {
      showToast('Please enter valid dimensions and quantity before adding.', 'error');
      return;
    }
    const item = buildCurrentItem();
    setDraft((prev) => {
      const nextItems = [...(prev.items || [])];
      if (prev.editingIndex != null) {
        nextItems[prev.editingIndex] = item;
      } else {
        nextItems.push(item);
      }
      return {
        ...prev,
        items: nextItems,
        editingIndex: null,
        width: 0,
        height: 0,
        quantity: 0,
        additionalCharges: 0,
        discount: 0,
        touched: {},
        submitted: false
      };
    });
    showToast(draft.editingIndex != null ? 'Glass item updated!' : 'Glass item added to list!', 'success');
  };

  const resetCalculator = () => {
    setDraft({
      productId: glassProducts[0]?.id || 'PRD-G02',
      thickness: glassProducts[0]?.defaultThickness || '8mm',
      width: 0,
      height: 0,
      unit: 'Feet',
      quantity: 0,
      additionalCharges: 0,
      discount: 0,
      items: [],
      editingIndex: null,
      touched: {},
      submitted: false
    });
    showToast('Glass Calculator reset.', 'info');
  };

  const handleGenerateQuote = () => {
    let itemsToTransfer = [...(draft.items || [])];
    if (!itemsToTransfer.length) {
      setDraft((prev) => ({ ...prev, submitted: true }));
      if (!valid) {
        showToast('Enter valid dimensions or add at least one item.', 'error');
        return;
      }
      itemsToTransfer = [buildCurrentItem()];
    }
    onGenerateQuotation(itemsToTransfer);
  };

  return (
    <section className="section-sm">
      <div className="container">
        <div className="section-header mb-16">
          <div>
            <span className="section-eyebrow">Admin Estimator</span>
            <h1 className="section-title">Glass Price Calculator</h1>
            <p className="section-subtitle">Supports Feet, Inches, and Millimetres converted dynamically into square feet. All sample rates are illustrative.</p>
          </div>
          <span className="illustrative-note">Illustrative Price – Actual Price May Vary.</span>
        </div>

        <div className="calc-layout">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">{draft.editingIndex != null ? `Editing Item #${draft.editingIndex + 1}` : 'Enter Glass Dimensions'}</h2>
              <button className="btn btn-outline btn-sm" onClick={resetCalculator}>Reset Calculator</button>
            </div>
            <div className="card-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Select Glass Product <span className="req">*</span></label>
                  <select
                    className="form-control"
                    value={selectedProd?.id || ''}
                    onChange={(e) => {
                      const nextP = glassProducts.find((p) => p.id === e.target.value);
                      setDraft((prev) => ({
                        ...prev,
                        productId: e.target.value,
                        thickness: nextP?.defaultThickness || nextP?.thicknesses?.[0]?.label || ''
                      }));
                    }}
                  >
                    {glassProducts.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Select Glass Thickness <span className="req">*</span></label>
                  <select
                    className="form-control"
                    value={activeThick}
                    onChange={(e) => setDraft((prev) => ({ ...prev, thickness: e.target.value }))}
                  >
                    {thicknesses.map((t) => (
                      <option key={t.label} value={t.label}>{t.label} – {formatINR(getProductThicknessPrice(selectedProd, t.label))}/sq.ft.</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Measurement Unit</label>
                  <select
                    className="form-control"
                    value={draft.unit}
                    onChange={(e) => setDraft((prev) => ({ ...prev, unit: e.target.value }))}
                  >
                    {['Feet', 'Inches', 'Millimetres'].map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Rate per Sq. Ft. (Auto-Fetched)</label>
                  <input className="form-control" readOnly value={`${formatINR(ratePerSqFt)} / sq. ft.`} />
                  <div className="text-xs text-muted mt-4">
                    To edit rates, go to <a style={{ color: 'var(--blue-600)', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => onNavigate('admin-pricing')}>Pricing Management</a>.
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Width ({unitShort(draft.unit)}) <span className="req">*</span></label>
                  <NumericField
                    value={draft.width}
                    onChange={(v) => setDraft((prev) => ({ ...prev, width: v, touched: { ...(prev.touched || {}), width: true } }))}
                    onBlur={() => touch('width')}
                  />
                  {visibleErrors.width && <div className="field-error">{visibleErrors.width}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Height ({unitShort(draft.unit)}) <span className="req">*</span></label>
                  <NumericField
                    value={draft.height}
                    onChange={(v) => setDraft((prev) => ({ ...prev, height: v, touched: { ...(prev.touched || {}), height: true } }))}
                    onBlur={() => touch('height')}
                  />
                  {visibleErrors.height && <div className="field-error">{visibleErrors.height}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Quantity (Pieces) <span className="req">*</span></label>
                  <NumericField
                    step="1"
                    value={draft.quantity}
                    onChange={(v) => setDraft((prev) => ({ ...prev, quantity: v, touched: { ...(prev.touched || {}), quantity: true } }))}
                    onBlur={() => touch('quantity')}
                  />
                  {visibleErrors.quantity && <div className="field-error">{visibleErrors.quantity}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Additional Charges (₹ Optional)</label>
                  <NumericField
                    value={draft.additionalCharges}
                    onChange={(v) => setDraft((prev) => ({ ...prev, additionalCharges: v, touched: { ...(prev.touched || {}), additionalCharges: true } }))}
                  />
                  {visibleErrors.additionalCharges && <div className="field-error">{visibleErrors.additionalCharges}</div>}
                </div>

                <div className="form-group full">
                  <label className="form-label">Discount (₹ Optional)</label>
                  <NumericField
                    value={draft.discount}
                    onChange={(v) => setDraft((prev) => ({ ...prev, discount: v, touched: { ...(prev.touched || {}), discount: true } }))}
                  />
                  {visibleErrors.discount && <div className="field-error">{visibleErrors.discount}</div>}
                </div>
              </div>

              <div className="flex-gap mt-24">
                <button className="btn btn-primary" onClick={addOrSaveItem}>
                  {draft.editingIndex != null ? 'Update Glass Item' : '+ Add Another Item'}
                </button>
                {draft.editingIndex != null && (
                  <button
                    className="btn btn-outline"
                    onClick={() => setDraft((prev) => ({ ...prev, editingIndex: null, touched: {}, submitted: false }))}
                  >
                    Cancel Edit
                  </button>
                )}
                <button className="btn btn-accent" onClick={handleGenerateQuote}>Generate Quotation &rarr;</button>
              </div>
            </div>
          </div>

          <div className="summary-box">
            <div className="flex-between mb-12">
              <span className="text-xs fw-700" style={{ color: '#93C5FD', letterSpacing: '0.08em' }}>LIVE CALCULATION SUMMARY</span>
              <span className="badge badge-navy" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}>Glass Area</span>
            </div>
            <div className="summary-line"><span>Selected Product</span><strong>{selectedProd?.name || '—'}</strong></div>
            <div className="summary-line"><span>Selected Thickness</span><strong>{activeThick}</strong></div>
            <div className="summary-line"><span>Dimensions</span><strong>{draft.width} × {draft.height} {unitShort(draft.unit)}</strong></div>
            <div className="summary-line"><span>Quantity</span><strong>{draft.quantity} pcs</strong></div>
            <div className="summary-line"><span>Area per Piece</span><strong className="tabular-nums">{calc.areaPerPiece} sq. ft.</strong></div>
            <div className="summary-line"><span>Total Glass Area</span><strong className="tabular-nums">{calc.totalArea} sq. ft.</strong></div>
            <div className="summary-line"><span>Rate per Sq. Ft.</span><strong className="tabular-nums">{formatINR(ratePerSqFt)}</strong></div>
            <div className="summary-line"><span>Subtotal</span><strong className="tabular-nums">{formatINR(calc.basePrice)}</strong></div>
            <div className="summary-line"><span>Additional Charges</span><strong className="tabular-nums">+ {formatINR(addChg)}</strong></div>
            <div className="summary-line"><span>Discount</span><strong className="tabular-nums">- {formatINR(disc)}</strong></div>
            <div className="summary-line total"><span>Grand Total</span><strong className="tabular-nums">{formatINR(grandTotal)}</strong></div>
            <div className="text-xs mt-12" style={{ color: '#CBD5E1' }}>Illustrative estimate only – final quote covers site verification &amp; GST.</div>
          </div>
        </div>

        {(draft.items || []).length > 0 && (
          <div className="card mt-24">
            <div className="card-header">
              <h3 className="card-title">Added Glass Items ({draft.items.length})</h3>
              <button className="btn btn-accent btn-sm" onClick={handleGenerateQuote}>Send All to Quotation Generator &rarr;</button>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>#</th><th>Product</th><th>Dimensions</th><th>Qty</th><th>Total Area</th><th>Rate/sq.ft.</th><th>Total</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {draft.items.map((it, idx) => (
                    <tr key={it.id || idx}>
                      <td>{idx + 1}</td>
                      <td><strong>{it.name}</strong><div className="text-xs text-muted">{it.thickness}</div></td>
                      <td>{it.width} × {it.height} {unitShort(it.unit)}</td>
                      <td>{it.quantity}</td>
                      <td className="tabular-nums">{it.measureQty} sq. ft.</td>
                      <td className="tabular-nums">{formatINR(it.unitPrice)}</td>
                      <td className="tabular-nums"><strong>{formatINR(it.total)}</strong></td>
                      <td>
                        <div className="flex-gap">
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => setDraft((prev) => ({
                              ...prev,
                              editingIndex: idx,
                              productId: it.productId,
                              thickness: it.thickness,
                              width: it.width,
                              height: it.height,
                              unit: it.unit,
                              quantity: it.quantity,
                              additionalCharges: it.additionalCharges || 0,
                              discount: it.discount || 0
                            }))}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setDraft((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ===========================================================================
// PAGE 5: ALUMINIUM PRICE CALCULATOR
// ===========================================================================
export function AluminiumCalculatorView({
  state,
  draft,
  setDraft,
  onGenerateQuotation,
  onNavigate,
  showToast
}) {
  const aluProducts = (state.products || []).filter((p) => p.mainCategory === 'Aluminium Sections' && p.status === 'Active');
  const selectedProd = aluProducts.find((p) => p.id === draft.productId) || aluProducts[0];
  const sections = (selectedProd && selectedProd.thicknesses) || [];
  const activeSec = sections.some((t) => t.label === draft.sectionType)
    ? draft.sectionType
    : (selectedProd?.defaultThickness || sections[0]?.label || '');
  const ratePerRunFt = getProductThicknessPrice(selectedProd, activeSec);

  const len = Number(draft.length);
  const qty = Number(draft.quantity);
  const addChg = Number(draft.additionalCharges || 0);
  const disc = Number(draft.discount || 0);

  const errors = {};
  if (!Number.isFinite(len) || len <= 0) errors.length = 'Enter valid positive length';
  if (!Number.isFinite(qty) || qty < 1 || !Number.isInteger(qty)) errors.quantity = 'Quantity must be integer >= 1';
  if (addChg < 0) errors.additionalCharges = 'Cannot be negative';
  if (disc < 0) errors.discount = 'Cannot be negative';

  const visibleErrors = {
    length: (draft.touched?.length || draft.submitted) ? errors.length : '',
    quantity: (draft.touched?.quantity || draft.submitted) ? errors.quantity : '',
    additionalCharges: (draft.touched?.additionalCharges || draft.submitted) ? errors.additionalCharges : '',
    discount: (draft.touched?.discount || draft.submitted) ? errors.discount : ''
  };

  const valid = Object.keys(errors).length === 0;
  const calc = valid
    ? calculateAluminiumItem({ length: len, unit: draft.unit, quantity: qty, ratePerRunFt })
    : { lengthPerPiece: 0, totalLength: 0, basePrice: 0 };
  const grandTotal = Math.max(0, calc.basePrice + addChg - disc);

  const buildCurrentItem = () => ({
    id: 'AC-' + Date.now(),
    productId: selectedProd?.id || '',
    category: 'Aluminium Sections',
    name: selectedProd?.name || 'Aluminium Section',
    description: `${selectedProd?.name || 'Section'} (${activeSec}) – ${len} ${unitShort(draft.unit)}`,
    thickness: activeSec,
    width: 0,
    height: 0,
    length: len,
    unit: draft.unit,
    quantity: qty,
    measureQty: calc.totalLength,
    measureUnit: 'running ft.',
    autoPrice: ratePerRunFt,
    unitPrice: ratePerRunFt,
    isOverridden: false,
    additionalCharges: addChg,
    discount: disc,
    total: grandTotal
  });

  const addOrSaveItem = () => {
    setDraft((prev) => ({ ...prev, submitted: true }));
    if (!valid) {
      showToast('Enter valid length and quantity first.', 'error');
      return;
    }
    const item = buildCurrentItem();
    setDraft((prev) => {
      const nextItems = [...(prev.items || [])];
      if (prev.editingIndex != null) nextItems[prev.editingIndex] = item;
      else nextItems.push(item);
      return {
        ...prev,
        items: nextItems,
        editingIndex: null,
        length: 0,
        quantity: 0,
        additionalCharges: 0,
        discount: 0,
        touched: {},
        submitted: false
      };
    });
    showToast(draft.editingIndex != null ? 'Aluminium section updated!' : 'Aluminium section added!', 'success');
  };

  const resetCalculator = () => {
    setDraft({
      productId: aluProducts[0]?.id || 'PRD-A01',
      sectionType: aluProducts[0]?.defaultThickness || '1.5mm Wall (2-Track)',
      length: 0,
      unit: 'Feet',
      quantity: 0,
      additionalCharges: 0,
      discount: 0,
      items: [],
      editingIndex: null,
      touched: {},
      submitted: false
    });
    showToast('Aluminium Calculator reset.', 'info');
  };

  const handleGenerateQuote = () => {
    let itemsToTransfer = [...(draft.items || [])];
    if (!itemsToTransfer.length) {
      setDraft((prev) => ({ ...prev, submitted: true }));
      if (!valid) {
        showToast('Enter valid length or add an item first.', 'error');
        return;
      }
      itemsToTransfer = [buildCurrentItem()];
    }
    onGenerateQuotation(itemsToTransfer);
  };

  return (
    <section className="section-sm">
      <div className="container">
        <div className="section-header mb-16">
          <div>
            <span className="section-eyebrow">Admin Estimator</span>
            <h1 className="section-title">Aluminium Running-Foot Calculator</h1>
            <p className="section-subtitle">Converts Feet, Inches, and Millimetres into running feet. Sample prices are illustrative.</p>
          </div>
          <span className="illustrative-note">Illustrative Price – Actual Price May Vary.</span>
        </div>

        <div className="calc-layout">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">{draft.editingIndex != null ? `Editing Section #${draft.editingIndex + 1}` : 'Enter Aluminium Section Length'}</h2>
              <button className="btn btn-outline btn-sm" onClick={resetCalculator}>Reset Calculator</button>
            </div>
            <div className="card-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Select Aluminium Product <span className="req">*</span></label>
                  <select
                    className="form-control"
                    value={selectedProd?.id || ''}
                    onChange={(e) => {
                      const nextP = aluProducts.find((p) => p.id === e.target.value);
                      setDraft((prev) => ({
                        ...prev,
                        productId: e.target.value,
                        sectionType: nextP?.defaultThickness || nextP?.thicknesses?.[0]?.label || ''
                      }));
                    }}
                  >
                    {aluProducts.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Section Type / Series <span className="req">*</span></label>
                  <select
                    className="form-control"
                    value={activeSec}
                    onChange={(e) => setDraft((prev) => ({ ...prev, sectionType: e.target.value }))}
                  >
                    {sections.map((t) => (
                      <option key={t.label} value={t.label}>{t.label} – {formatINR(getProductThicknessPrice(selectedProd, t.label))}/r.ft.</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Measurement Unit</label>
                  <select
                    className="form-control"
                    value={draft.unit}
                    onChange={(e) => setDraft((prev) => ({ ...prev, unit: e.target.value }))}
                  >
                    {['Feet', 'Inches', 'Millimetres'].map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Rate per Running Foot (Auto-Fetched)</label>
                  <input className="form-control" readOnly value={`${formatINR(ratePerRunFt)} / running ft.`} />
                  <div className="text-xs text-muted mt-4">
                    To edit rates, go to <a style={{ color: 'var(--blue-600)', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => onNavigate('admin-pricing')}>Pricing Management</a>.
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Length ({unitShort(draft.unit)}) <span className="req">*</span></label>
                  <NumericField
                    value={draft.length}
                    onChange={(v) => setDraft((prev) => ({ ...prev, length: v, touched: { ...(prev.touched || {}), length: true } }))}
                  />
                  {visibleErrors.length && <div className="field-error">{visibleErrors.length}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Quantity (Bars / Pieces) <span className="req">*</span></label>
                  <NumericField
                    step="1"
                    value={draft.quantity}
                    onChange={(v) => setDraft((prev) => ({ ...prev, quantity: v, touched: { ...(prev.touched || {}), quantity: true } }))}
                  />
                  {visibleErrors.quantity && <div className="field-error">{visibleErrors.quantity}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Additional Charges (₹ Optional)</label>
                  <NumericField
                    value={draft.additionalCharges}
                    onChange={(v) => setDraft((prev) => ({ ...prev, additionalCharges: v, touched: { ...(prev.touched || {}), additionalCharges: true } }))}
                  />
                  {visibleErrors.additionalCharges && <div className="field-error">{visibleErrors.additionalCharges}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Discount (₹ Optional)</label>
                  <NumericField
                    value={draft.discount}
                    onChange={(v) => setDraft((prev) => ({ ...prev, discount: v, touched: { ...(prev.touched || {}), discount: true } }))}
                  />
                  {visibleErrors.discount && <div className="field-error">{visibleErrors.discount}</div>}
                </div>
              </div>

              <div className="flex-gap mt-24">
                <button className="btn btn-primary" onClick={addOrSaveItem}>
                  {draft.editingIndex != null ? 'Update Section Item' : '+ Add Another Item'}
                </button>
                {draft.editingIndex != null && (
                  <button
                    className="btn btn-outline"
                    onClick={() => setDraft((prev) => ({ ...prev, editingIndex: null, touched: {}, submitted: false }))}
                  >
                    Cancel Edit
                  </button>
                )}
                <button className="btn btn-accent" onClick={handleGenerateQuote}>Generate Quotation &rarr;</button>
              </div>
            </div>
          </div>

          <div className="summary-box">
            <div className="flex-between mb-12">
              <span className="text-xs fw-700" style={{ color: '#93C5FD', letterSpacing: '0.08em' }}>RUNNING FOOT SUMMARY</span>
              <span className="badge badge-navy" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}>Aluminium</span>
            </div>
            <div className="summary-line"><span>Product Name</span><strong>{selectedProd?.name || '—'}</strong></div>
            <div className="summary-line"><span>Section Type</span><strong>{activeSec}</strong></div>
            <div className="summary-line"><span>Length per Piece</span><strong className="tabular-nums">{draft.length} {unitShort(draft.unit)}</strong></div>
            <div className="summary-line"><span>Quantity</span><strong>{draft.quantity} pcs</strong></div>
            <div className="summary-line"><span>Total Running Length</span><strong className="tabular-nums">{calc.totalLength} running ft.</strong></div>
            <div className="summary-line"><span>Price per Running Ft.</span><strong className="tabular-nums">{formatINR(ratePerRunFt)}</strong></div>
            <div className="summary-line"><span>Subtotal</span><strong className="tabular-nums">{formatINR(calc.basePrice)}</strong></div>
            <div className="summary-line"><span>Additional Charges</span><strong className="tabular-nums">+ {formatINR(addChg)}</strong></div>
            <div className="summary-line"><span>Discount</span><strong className="tabular-nums">- {formatINR(disc)}</strong></div>
            <div className="summary-line total"><span>Grand Total</span><strong className="tabular-nums">{formatINR(grandTotal)}</strong></div>
          </div>
        </div>

        {(draft.items || []).length > 0 && (
          <div className="card mt-24">
            <div className="card-header">
              <h3 className="card-title">Added Aluminium Sections ({draft.items.length})</h3>
              <button className="btn btn-accent btn-sm" onClick={handleGenerateQuote}>Send All to Quotation Generator &rarr;</button>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>#</th><th>Section</th><th>Length</th><th>Qty</th><th>Total Running Ft.</th><th>Rate/r.ft.</th><th>Total</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {draft.items.map((it, idx) => (
                    <tr key={it.id || idx}>
                      <td>{idx + 1}</td>
                      <td><strong>{it.name}</strong><div className="text-xs text-muted">{it.thickness}</div></td>
                      <td>{it.length} {unitShort(it.unit)}</td>
                      <td>{it.quantity}</td>
                      <td className="tabular-nums">{it.measureQty} r.ft.</td>
                      <td className="tabular-nums">{formatINR(it.unitPrice)}</td>
                      <td className="tabular-nums"><strong>{formatINR(it.total)}</strong></td>
                      <td>
                        <div className="flex-gap">
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => setDraft((prev) => ({
                              ...prev,
                              editingIndex: idx,
                              productId: it.productId,
                              sectionType: it.thickness,
                              length: it.length,
                              unit: it.unit,
                              quantity: it.quantity,
                              additionalCharges: it.additionalCharges || 0,
                              discount: it.discount || 0
                            }))}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setDraft((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ===========================================================================
// A4 DOCUMENT SHEET (QUOTATION PREVIEW & INVOICE PREVIEW — NO SIGNATURES)
// ===========================================================================
export function A4DocumentSheet({ settings, docType, docNumber, date, secondaryLabel, secondaryValue, statusBadgeText, customer, doc }) {
  const totals = computeDocumentTotals(doc);
  return (
    <div className="a4-sheet">
      <div className="a4-header">
        <div>
          <div className="flex-gap mb-8">
            <LogoSVG light={false} />
            <div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy-900)' }}>{settings.companyName}</div>
              <div className="text-xs text-muted">{settings.tagline}</div>
            </div>
          </div>
          <div className="text-xs text-secondary mt-8" style={{ maxWidth: 380 }}>{settings.address}</div>
          <div className="text-xs text-secondary mt-8">Phone: <strong>{settings.phone}</strong> | Email: <strong>{settings.email}</strong></div>
          <div className="text-xs text-secondary">GSTIN: <strong>{settings.gstin}</strong></div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-800)', letterSpacing: '0.04em' }}>{docType}</div>
          <div className="text-sm fw-700 mt-8"># {docNumber}</div>
          <div className="text-xs text-muted mt-8">Date: <strong>{date}</strong></div>
          <div className="text-xs text-muted">{secondaryLabel}: <strong>{secondaryValue}</strong></div>
          <div className="mt-8"><StatusBadge status={statusBadgeText} /></div>
        </div>
      </div>

      <div className="a4-meta-grid">
        <div>
          <div className="text-xs fw-700 text-muted">BILL TO / CUSTOMER DETAILS</div>
          <div className="fw-700 mt-8" style={{ fontSize: '1rem' }}>{customer ? customer.name : 'Walk-in Customer'}</div>
          {customer ? (
            <>
              <div className="text-xs text-muted">Customer ID: <strong>{customer.id}</strong> • {customer.type}</div>
              <div className="text-xs text-secondary mt-8">Mobile: {customer.mobile}</div>
              <div className="text-xs text-secondary">{customer.address}, {customer.city} {customer.pincode}</div>
            </>
          ) : (
            <div className="text-xs text-muted">Details pending customer registration</div>
          )}
        </div>
        <div>
          <div className="text-xs fw-700 text-muted">PAYMENT &amp; BANK INFORMATION</div>
          <div className="text-xs text-secondary mt-8"><strong>Bank:</strong> {settings.bankDetails}</div>
          <div className="text-xs text-secondary mt-8"><strong>UPI ID:</strong> {settings.upiId}</div>
          <div className="illustrative-note mt-8">Illustrative Price – Actual Price May Vary.</div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr><th>S.No</th><th>Product &amp; Description</th><th>Dimensions</th><th>Qty</th><th>Unit</th><th>Rate</th><th>Total</th></tr>
          </thead>
          <tbody>
            {(doc.items || []).map((it, idx) => (
              <tr key={it.id || idx}>
                <td>{idx + 1}</td>
                <td>
                  <strong>{it.name}</strong> {it.thickness ? `(${it.thickness})` : ''}
                  <div className="text-xs text-muted">{it.description}</div>
                </td>
                <td>
                  {it.category === 'Glass Products'
                    ? `${it.width} × ${it.height} ${unitShort(it.unit)}`
                    : it.category === 'Aluminium Sections'
                    ? `${it.length} ${unitShort(it.unit)}`
                    : 'Custom'}
                </td>
                <td>{it.quantity} ({it.measureQty} {it.measureUnit})</td>
                <td>{it.measureUnit}</td>
                <td className="tabular-nums">{formatINR(it.unitPrice)}</td>
                <td className="tabular-nums"><strong>{formatINR(it.total)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
        <div style={{ width: '100%', maxWidth: 340, border: '1px solid var(--silver-200)', borderRadius: 8, padding: 14, background: '#F8FAFC' }}>
          <div className="flex-between text-sm mb-8"><span>Product Subtotal</span><strong className="tabular-nums">{formatINR(totals.productSubtotal)}</strong></div>
          <div className="flex-between text-xs text-secondary mb-8"><span>Labour Charges</span><span>+ {formatINR(totals.labour)}</span></div>
          <div className="flex-between text-xs text-secondary mb-8"><span>Installation Charges</span><span>+ {formatINR(totals.installation)}</span></div>
          <div className="flex-between text-xs text-secondary mb-8"><span>Transportation</span><span>+ {formatINR(totals.transport)}</span></div>
          {totals.other > 0 && <div className="flex-between text-xs text-secondary mb-8"><span>Other Charges</span><span>+ {formatINR(totals.other)}</span></div>}
          <div className="flex-between text-xs text-secondary mb-8"><span>Discount</span><span>- {formatINR(totals.discount)}</span></div>
          <div className="flex-between text-xs text-secondary mb-8"><span>GST ({totals.gstPercent}%)</span><span>+ {formatINR(totals.gstAmount)}</span></div>
          <div className="flex-between" style={{ borderTop: '2px solid var(--navy-800)', paddingTop: 10, fontSize: '1.12rem', fontWeight: 800, color: 'var(--navy-900)' }}>
            <span>Grand Total</span>
            <span className="tabular-nums">{formatINR(totals.grandTotal)}</span>
          </div>
        </div>
      </div>

      <div className="mt-16" style={{ padding: 12, background: 'var(--blue-50)', border: '1px solid #BFDBFE', borderRadius: 6 }}>
        <span className="text-xs fw-700 text-muted">AMOUNT IN WORDS: </span>
        <strong className="text-sm">{numberToWordsINR(totals.grandTotal)}</strong>
      </div>

      <div className="mt-16">
        <div className="text-xs fw-700 text-muted mb-8">TERMS &amp; CONDITIONS</div>
        <div className="text-xs text-secondary" style={{ whiteSpace: 'pre-line' }}>{settings.terms}</div>
      </div>
    </div>
  );
}

// ===========================================================================
// PAGE 6: COMBINED QUOTATION GENERATOR (WITH QUICK CUSTOMER & CUSTOM ITEMS)
// ===========================================================================
export function CombinedQuotationGenerator({
  state,
  draft,
  setDraft,
  setState,
  onNavigate,
  onOpenWhatsApp,
  onOpenPdf,
  showToast
}) {
  const [custSearch, setCustSearch] = useState('');
  const [quickCustOpen, setQuickCustOpen] = useState(false);
  const [qcForm, setQcForm] = useState({ name: '', mobile: '', whatsapp: '', email: '', address: '', city: 'Ahmedabad', state: 'Gujarat', type: 'Residential Customer' });
  const [itemModal, setItemModal] = useState(null); // { mode: 'glass'|'alu'|'custom', editIdx: number|null, form: {...} }
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedCustomer = (state.customers || []).find((c) => c.id === draft.customerId) || null;
  const matchingCustomers = (state.customers || []).filter((c) => {
    const q = custSearch.trim().toLowerCase();
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || c.mobile.includes(q) || c.id.toLowerCase().includes(q);
  });

  const totals = computeDocumentTotals(draft);

  const openAddModal = (mode, editIdx = null) => {
    const existing = editIdx != null ? draft.items[editIdx] : null;
    const cat = existing ? existing.category : (mode === 'glass' ? 'Glass Products' : mode === 'alu' ? 'Aluminium Sections' : 'Custom');
    const prods = (state.products || []).filter((p) => p.mainCategory === cat && p.status === 'Active');
    const prod = existing ? (state.products || []).find((p) => p.id === existing.productId) || prods[0] : prods[0];
    const thick = existing ? existing.thickness : (prod?.defaultThickness || prod?.thicknesses?.[0]?.label || '');
    const rate = existing ? existing.unitPrice : getProductThicknessPrice(prod, thick);

    setItemModal({
      cat,
      editIdx,
      productId: prod?.id || '',
      thickness: thick,
      unit: existing?.unit || 'Feet',
      width: existing?.width ?? 0,
      height: existing?.height ?? 0,
      length: existing?.length ?? 0,
      quantity: existing?.quantity ?? 0,
      rate: rate || 0,
      desc: existing?.description || (prod ? prod.name : ''),
      customName: existing?.name || '',
      customQty: existing?.quantity ?? 1,
      customUnit: existing?.measureUnit || 'job',
      customRate: existing?.unitPrice ?? 1500
    });
  };

  const saveModalItem = () => {
    if (!itemModal) return;
    if (itemModal.cat === 'Custom') {
      if (!itemModal.customName.trim() || Number(itemModal.customQty) <= 0) {
        showToast('Enter custom item name and valid quantity.', 'error');
        return;
      }
      const total = Math.round(Number(itemModal.customQty) * Number(itemModal.customRate || 0));
      const newItem = {
        id: 'QI-' + Date.now(),
        productId: 'CUSTOM',
        category: 'Custom',
        name: itemModal.customName.trim(),
        description: itemModal.desc.trim() || itemModal.customName.trim(),
        thickness: 'Custom',
        width: 0, height: 0, length: 0,
        unit: 'Feet',
        quantity: Number(itemModal.customQty),
        measureQty: Number(itemModal.customQty),
        measureUnit: itemModal.customUnit || 'job',
        autoPrice: Number(itemModal.customRate || 0),
        unitPrice: Number(itemModal.customRate || 0),
        isOverridden: false,
        total
      };
      setDraft((prev) => {
        const next = [...prev.items];
        if (itemModal.editIdx != null) next[itemModal.editIdx] = newItem;
        else next.push(newItem);
        return { ...prev, items: next };
      });
      setItemModal(null);
      return;
    }

    const prod = (state.products || []).find((p) => p.id === itemModal.productId);
    const qty = Number(itemModal.quantity);
    const rate = Number(itemModal.rate);
    const autoRate = getProductThicknessPrice(prod, itemModal.thickness);
    if (!prod || qty < 1 || rate < 0) {
      showToast('Enter valid quantity and rate.', 'error');
      return;
    }

    let calc;
    if (itemModal.cat === 'Glass Products') {
      if (Number(itemModal.width) <= 0 || Number(itemModal.height) <= 0) {
        showToast('Enter valid positive glass width and height.', 'error');
        return;
      }
      calc = calculateGlassItem({ width: itemModal.width, height: itemModal.height, unit: itemModal.unit, quantity: qty, ratePerSqFt: rate });
    } else {
      if (Number(itemModal.length) <= 0) {
        showToast('Enter valid positive aluminium length.', 'error');
        return;
      }
      calc = calculateAluminiumItem({ length: itemModal.length, unit: itemModal.unit, quantity: qty, ratePerRunFt: rate });
    }

    const newItem = {
      id: 'QI-' + Date.now(),
      productId: prod.id,
      category: itemModal.cat,
      name: prod.name,
      description: itemModal.desc.trim() || `${prod.name} (${itemModal.thickness})`,
      thickness: itemModal.thickness,
      width: itemModal.cat === 'Glass Products' ? Number(itemModal.width) : 0,
      height: itemModal.cat === 'Glass Products' ? Number(itemModal.height) : 0,
      length: itemModal.cat === 'Aluminium Sections' ? Number(itemModal.length) : 0,
      unit: itemModal.unit,
      quantity: qty,
      measureQty: itemModal.cat === 'Glass Products' ? calc.totalArea : calc.totalLength,
      measureUnit: itemModal.cat === 'Glass Products' ? 'sq. ft.' : 'running ft.',
      autoPrice: autoRate,
      unitPrice: rate,
      isOverridden: Math.round(rate) !== Math.round(autoRate),
      total: calc.basePrice
    };
    setDraft((prev) => {
      const next = [...prev.items];
      if (itemModal.editIdx != null) next[itemModal.editIdx] = newItem;
      else next.push(newItem);
      return { ...prev, items: next };
    });
    setItemModal(null);
    showToast('Quotation line item saved.', 'success');
  };

  const handleSaveQuickCustomer = async () => {
    if (!qcForm.name.trim() || !qcForm.mobile.trim()) {
      showToast('Customer Name and Mobile Number are required.', 'error');
      return;
    }
    try {
      const created = await api.createCustomer({ ...qcForm, registrationDate: new Date().toISOString().slice(0, 10) });
      setState((prev) => ({ ...prev, customers: [...prev.customers, created] }));
      setDraft((prev) => ({ ...prev, customerId: created.id }));
      setQuickCustOpen(false);
      setQcForm({ name: '', mobile: '', whatsapp: '', email: '', address: '', city: 'Ahmedabad', state: 'Gujarat', type: 'Residential Customer' });
      showToast(`Registered ${created.name} (${created.id}) in MongoDB!`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not save customer.', 'error');
    }
  };

  const saveQuotation = async (silent = false) => {
    if (!draft.customerId) {
      showToast('Please select or register a customer first.', 'error');
      return null;
    }
    if (!draft.items || !draft.items.length) {
      showToast('Please add at least one product item.', 'error');
      return null;
    }
    setSaving(true);
    try {
      const payload = {
        id: draft.editingId || draft.quotationNumber,
        quotationNumber: draft.quotationNumber,
        customerId: draft.customerId,
        date: draft.date,
        validUntil: draft.validUntil,
        status: draft.status,
        invoiceId: draft.invoiceId || null,
        items: draft.items,
        labourCharges: Number(draft.labourCharges || 0),
        installationCharges: Number(draft.installationCharges || 0),
        transportationCharges: Number(draft.transportationCharges || 0),
        otherCharges: Number(draft.otherCharges || 0),
        discount: Number(draft.discount || 0),
        gstPercent: Number(draft.gstPercent || 0)
      };

      const exists = (state.quotations || []).some((q) => q.id === payload.id);
      const saved = exists
        ? await api.updateQuotation(payload.id, payload)
        : await api.createQuotation(payload);

      setState((prev) => {
        const other = prev.quotations.filter((q) => q.id !== saved.id);
        return { ...prev, quotations: [saved, ...other] };
      });
      setDraft((prev) => ({ ...prev, editingId: saved.id, quotationNumber: saved.quotationNumber }));
      if (!silent) showToast(`Quotation ${saved.quotationNumber} saved to MongoDB!`, 'success');
      return saved;
    } catch (err) {
      showToast(err.message || 'Failed to save quotation.', 'error');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleConvertToInvoice = async () => {
    const saved = await saveQuotation(true);
    if (!saved) return;
    try {
      const result = await api.convertQuotationToInvoice(saved.id);
      setState((prev) => ({
        ...prev,
        quotations: prev.quotations.map((q) => (q.id === result.quotation.id ? result.quotation : q)),
        invoices: [result.invoice, ...prev.invoices.filter((i) => i.id !== result.invoice.id)]
      }));
      showToast(`Converted ${result.quotation.quotationNumber} into Invoice ${result.invoice.invoiceNumber}!`, 'success');
      onNavigate('invoice-preview', { id: result.invoice.id });
    } catch (err) {
      showToast(err.message || 'Failed to convert to invoice.', 'error');
    }
  };

  return (
    <section className="section-sm">
      <div className="container">
        <div className="section-header mb-16">
          <div>
            <span className="section-eyebrow">Quotation Builder</span>
            <h1 className="section-title">Combined Glass &amp; Aluminium Quotation Generator</h1>
            <p className="section-subtitle">Combine multiple Glass Products and Aluminium Sections in one itemised customer quotation.</p>
          </div>
          <div className="flex-gap">
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                setDraft({
                  editingId: null,
                  quotationNumber: `QT-2026-${String((state.quotations || []).length + 1).padStart(3, '0')}`,
                  date: new Date().toISOString().slice(0, 10),
                  validUntil: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
                  status: 'Draft',
                  customerId: state.customers?.[0]?.id || '',
                  items: [],
                  labourCharges: state.settings.defaultLabourCharge || 0,
                  installationCharges: state.settings.defaultInstallationCharge || 0,
                  transportationCharges: state.settings.defaultTransportCharge || 0,
                  otherCharges: 0,
                  discount: 0,
                  gstPercent: state.settings.defaultGstPercent ?? 18
                });
                showToast('Started a fresh quotation draft.', 'info');
              }}
            >
              New Quotation Draft
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-quotations')}>Saved Quotations ({(state.quotations || []).length})</button>
          </div>
        </div>

        <div className="card mb-24">
          <div className="card-header">
            <h2 className="card-title">1. Customer Details &amp; Quotation Metadata</h2>
            <button className="btn btn-accent btn-sm" onClick={() => setQuickCustOpen(true)}>+ Register New Customer</button>
          </div>
          <div className="card-body">
            <div className="grid-3" style={{ gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Search Existing Customer</label>
                <input className="form-control" placeholder="Name, mobile, CUST-ID..." value={custSearch} onChange={(e) => setCustSearch(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Select Customer <span className="req">*</span></label>
                <select className="form-control" value={draft.customerId || ''} onChange={(e) => setDraft((prev) => ({ ...prev, customerId: e.target.value }))}>
                  <option value="">-- Choose Customer --</option>
                  {matchingCustomers.map((c) => <option key={c.id} value={c.id}>{c.id} – {c.name} ({c.mobile})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quotation Status</label>
                <select className="form-control" value={draft.status} onChange={(e) => setDraft((prev) => ({ ...prev, status: e.target.value }))}>
                  {['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'].map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quotation Number</label>
                <input className="form-control" value={draft.quotationNumber} onChange={(e) => setDraft((prev) => ({ ...prev, quotationNumber: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Quotation Date</label>
                <input type="date" className="form-control" value={draft.date} onChange={(e) => setDraft((prev) => ({ ...prev, date: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Valid Until Date</label>
                <input type="date" className="form-control" value={draft.validUntil} onChange={(e) => setDraft((prev) => ({ ...prev, validUntil: e.target.value }))} />
              </div>
            </div>

            {selectedCustomer ? (
              <div className="demo-banner mt-16">
                <div>
                  <strong>{selectedCustomer.name}</strong> ({selectedCustomer.id} • {selectedCustomer.type})<br />
                  <span className="text-xs">Mobile: {selectedCustomer.mobile} | WhatsApp: {selectedCustomer.whatsapp} | Address: {selectedCustomer.address}, {selectedCustomer.city}</span>
                </div>
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-customer', { id: selectedCustomer.id })}>Open CRM Profile</button>
              </div>
            ) : (
              <div className="demo-banner mt-16" style={{ borderLeftColor: 'var(--warning)', background: 'var(--warning-bg)', color: 'var(--warning)' }}>
                <span>Select an existing customer or click <strong>+ Register New Customer</strong>.</span>
              </div>
            )}
          </div>
        </div>

        <div className="card mb-24">
          <div className="card-header">
            <h2 className="card-title">2. Itemised Glass &amp; Aluminium Products ({(draft.items || []).length})</h2>
            <div className="flex-gap">
              <button className="btn btn-primary btn-sm" onClick={() => openAddModal('glass')}>+ Add Glass Product</button>
              <button className="btn btn-accent btn-sm" onClick={() => openAddModal('alu')}>+ Add Aluminium Section</button>
              <button className="btn btn-outline btn-sm" onClick={() => openAddModal('custom')}>+ Add Custom Item</button>
            </div>
          </div>

          {(draft.items || []).length > 0 ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>S.No</th><th>Product Name &amp; Description</th><th>Dimensions</th><th>Qty</th><th>Unit</th><th>Unit Price</th><th>Total</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {draft.items.map((it, idx) => (
                    <tr key={it.id || idx}>
                      <td>{idx + 1}</td>
                      <td>
                        <strong>{it.name}</strong> {it.thickness ? <span className="badge badge-silver">{it.thickness}</span> : ''}
                        <div className="text-xs text-muted">{it.description}</div>
                        {it.isOverridden && <div className="text-xs" style={{ color: 'var(--warning)' }}>Manual Rate Override (Catalog: {formatINR(it.autoPrice)})</div>}
                      </td>
                      <td>{it.category === 'Glass Products' ? `${it.width} × ${it.height} ${unitShort(it.unit)}` : it.category === 'Aluminium Sections' ? `${it.length} ${unitShort(it.unit)}` : 'Custom'}</td>
                      <td>{it.quantity} ({it.measureQty} {it.measureUnit})</td>
                      <td>{it.measureUnit}</td>
                      <td className="tabular-nums">{formatINR(it.unitPrice)}</td>
                      <td className="tabular-nums"><strong>{formatINR(it.total)}</strong></td>
                      <td>
                        <div className="flex-gap">
                          <button className="btn btn-outline btn-sm" onClick={() => openAddModal('auto', idx)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => setDraft((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))}>Remove</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card-body" style={{ textAlign: 'center', padding: 36 }}>
              <div className="fw-700 mb-8">No items added to this quotation yet</div>
              <p className="text-sm text-muted">Use the buttons above to add Glass Products, Aluminium Sections, or Custom fabrication items.</p>
            </div>
          )}
        </div>

        <div className="calc-layout">
          <div className="card">
            <div className="card-header"><h2 className="card-title">3. Additional Charges, Discounts &amp; GST</h2></div>
            <div className="card-body">
              <div className="grid-3" style={{ gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Labour Charges (₹)</label>
                  <NumericField value={draft.labourCharges} onChange={(v) => setDraft((prev) => ({ ...prev, labourCharges: v }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Installation Charges (₹)</label>
                  <NumericField value={draft.installationCharges} onChange={(v) => setDraft((prev) => ({ ...prev, installationCharges: v }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Transportation Charges (₹)</label>
                  <NumericField value={draft.transportationCharges} onChange={(v) => setDraft((prev) => ({ ...prev, transportationCharges: v }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Other Charges (₹)</label>
                  <NumericField value={draft.otherCharges} onChange={(v) => setDraft((prev) => ({ ...prev, otherCharges: v }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount (₹)</label>
                  <NumericField value={draft.discount} onChange={(v) => setDraft((prev) => ({ ...prev, discount: v }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">GST (%)</label>
                  <NumericField value={draft.gstPercent} onChange={(v) => setDraft((prev) => ({ ...prev, gstPercent: v }))} />
                </div>
              </div>

              <div className="flex-gap mt-24">
                <button className="btn btn-primary" disabled={saving} onClick={() => saveQuotation(false)}>
                  {saving && <ButtonSpinner />}
                  {saving ? 'Saving Quotation...' : 'Save Quotation'}
                </button>
                <button className="btn btn-outline" onClick={() => setPreviewOpen(true)}>Preview Quotation</button>
                <button className="btn btn-outline" onClick={() => onOpenPdf({ docType: 'Quotation', docNumber: draft.quotationNumber })}>Download PDF</button>
                <button className="btn btn-outline" onClick={() => window.print()}>Print Quotation</button>
                <button
                  className="btn btn-whatsapp"
                  onClick={() => onOpenWhatsApp({
                    customerName: selectedCustomer?.name || 'Customer',
                    customerPhone: selectedCustomer?.whatsapp || selectedCustomer?.mobile,
                    docType: 'Quotation',
                    docNumber: draft.quotationNumber,
                    totalAmount: totals.grandTotal,
                    summaryText: `${(draft.items || []).length} line item(s) including Glass & Aluminium works.`
                  })}
                >
                  Share on WhatsApp
                </button>
                <button className="btn btn-accent" disabled={saving} onClick={handleConvertToInvoice}>
                  {saving && <ButtonSpinner />}
                  Convert to Invoice &rarr;
                </button>
              </div>
            </div>
          </div>

          <div className="summary-box">
            <div className="flex-between mb-12">
              <span className="text-xs fw-700" style={{ color: '#93C5FD', letterSpacing: '0.08em' }}>QUOTATION GRAND SUMMARY</span>
              <span className="illustrative-note">Illustrative</span>
            </div>
            <div className="summary-line"><span>Product Subtotal</span><strong className="tabular-nums">{formatINR(totals.productSubtotal)}</strong></div>
            <div className="summary-line"><span>Labour Charges</span><strong className="tabular-nums">+ {formatINR(totals.labour)}</strong></div>
            <div className="summary-line"><span>Installation Charges</span><strong className="tabular-nums">+ {formatINR(totals.installation)}</strong></div>
            <div className="summary-line"><span>Transportation Charges</span><strong className="tabular-nums">+ {formatINR(totals.transport)}</strong></div>
            <div className="summary-line"><span>Other Charges</span><strong className="tabular-nums">+ {formatINR(totals.other)}</strong></div>
            <div className="summary-line"><span>Discount</span><strong className="tabular-nums">- {formatINR(totals.discount)}</strong></div>
            <div className="summary-line"><span>GST ({totals.gstPercent}%)</span><strong className="tabular-nums">+ {formatINR(totals.gstAmount)}</strong></div>
            <div className="summary-line total"><span>Grand Total</span><strong className="tabular-nums">{formatINR(totals.grandTotal)}</strong></div>
            <div className="text-xs mt-12" style={{ color: '#CBD5E1' }}>In Words: {numberToWordsINR(totals.grandTotal)}</div>
          </div>
        </div>
      </div>

      {/* Quick Customer Modal */}
      {quickCustOpen && (
        <div className="modal-backdrop open no-print" onClick={(e) => e.target === e.currentTarget && setQuickCustOpen(false)}>
          <div className="modal-dialog">
            <div className="modal-header">
              <h3 className="card-title">Quick Register New Customer</h3>
              <button className="modal-close-btn" onClick={() => setQuickCustOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Customer Name <span className="req">*</span></label>
                  <input className="form-control" value={qcForm.name} onChange={(e) => setQcForm({ ...qcForm, name: e.target.value })} placeholder="Full name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Mobile Number <span className="req">*</span></label>
                  <input className="form-control" value={qcForm.mobile} onChange={(e) => setQcForm({ ...qcForm, mobile: e.target.value })} placeholder="10-digit mobile" />
                </div>
                <div className="form-group">
                  <label className="form-label">WhatsApp Number</label>
                  <input className="form-control" value={qcForm.whatsapp} onChange={(e) => setQcForm({ ...qcForm, whatsapp: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Customer Type</label>
                  <select className="form-control" value={qcForm.type} onChange={(e) => setQcForm({ ...qcForm, type: e.target.value })}>
                    {['Residential Customer', 'Commercial Customer', 'Contractor', 'Dealer', 'Builder', 'Other'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group full">
                  <label className="form-label">Address</label>
                  <input className="form-control" value={qcForm.address} onChange={(e) => setQcForm({ ...qcForm, address: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setQuickCustOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveQuickCustomer}>Save &amp; Select Customer</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Quotation Item Modal */}
      {itemModal && (
        <div className="modal-backdrop open no-print" onClick={(e) => e.target === e.currentTarget && setItemModal(null)}>
          <div className="modal-dialog">
            <div className="modal-header">
              <h3 className="card-title">{itemModal.editIdx != null ? 'Edit Quotation Item' : `Add ${itemModal.cat} Item`}</h3>
              <button className="modal-close-btn" onClick={() => setItemModal(null)}>&times;</button>
            </div>
            <div className="modal-body">
              {itemModal.cat === 'Custom' ? (
                <div className="form-grid">
                  <div className="form-group full">
                    <label className="form-label">Custom Product / Work Name <span className="req">*</span></label>
                    <input className="form-control" value={itemModal.customName} onChange={(e) => setItemModal({ ...itemModal, customName: e.target.value })} />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Custom Description</label>
                    <input className="form-control" value={itemModal.desc} onChange={(e) => setItemModal({ ...itemModal, desc: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Quantity</label>
                    <NumericField value={itemModal.customQty} onChange={(v) => setItemModal({ ...itemModal, customQty: v })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unit</label>
                    <input className="form-control" value={itemModal.customUnit} onChange={(e) => setItemModal({ ...itemModal, customUnit: e.target.value })} />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Unit Price (₹)</label>
                    <NumericField value={itemModal.customRate} onChange={(v) => setItemModal({ ...itemModal, customRate: v })} />
                  </div>
                </div>
              ) : (
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Select Product</label>
                    <select
                      className="form-control"
                      value={itemModal.productId}
                      onChange={(e) => {
                        const prod = (state.products || []).find((p) => p.id === e.target.value);
                        const thick = prod?.defaultThickness || prod?.thicknesses?.[0]?.label || '';
                        setItemModal({
                          ...itemModal,
                          productId: e.target.value,
                          thickness: thick,
                          rate: getProductThicknessPrice(prod, thick),
                          desc: prod?.name || ''
                        });
                      }}
                    >
                      {(state.products || []).filter((p) => p.mainCategory === itemModal.cat && p.status === 'Active').map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Thickness / Section Type</label>
                    <select
                      className="form-control"
                      value={itemModal.thickness}
                      onChange={(e) => {
                        const prod = (state.products || []).find((p) => p.id === itemModal.productId);
                        setItemModal({
                          ...itemModal,
                          thickness: e.target.value,
                          rate: getProductThicknessPrice(prod, e.target.value)
                        });
                      }}
                    >
                      {((state.products || []).find((p) => p.id === itemModal.productId)?.thicknesses || []).map((t) => (
                        <option key={t.label} value={t.label}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unit</label>
                    <select className="form-control" value={itemModal.unit} onChange={(e) => setItemModal({ ...itemModal, unit: e.target.value })}>
                      {['Feet', 'Inches', 'Millimetres'].map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unit Price (₹) – Editable</label>
                    <NumericField value={itemModal.rate} onChange={(v) => setItemModal({ ...itemModal, rate: v })} />
                  </div>
                  {itemModal.cat === 'Glass Products' ? (
                    <>
                      <div className="form-group">
                        <label className="form-label">Width ({unitShort(itemModal.unit)})</label>
                        <NumericField value={itemModal.width} onChange={(v) => setItemModal({ ...itemModal, width: v })} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Height ({unitShort(itemModal.unit)})</label>
                        <NumericField value={itemModal.height} onChange={(v) => setItemModal({ ...itemModal, height: v })} />
                      </div>
                    </>
                  ) : (
                    <div className="form-group">
                      <label className="form-label">Length ({unitShort(itemModal.unit)})</label>
                      <NumericField value={itemModal.length} onChange={(v) => setItemModal({ ...itemModal, length: v })} />
                    </div>
                  )}
                  <div className="form-group">
                    <label className="form-label">Quantity</label>
                    <NumericField step="1" value={itemModal.quantity} onChange={(v) => setItemModal({ ...itemModal, quantity: v })} />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Custom Description / Finishing Note</label>
                    <input className="form-control" value={itemModal.desc} onChange={(e) => setItemModal({ ...itemModal, desc: e.target.value })} />
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setItemModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveModalItem}>Save Line Item</button>
            </div>
          </div>
        </div>
      )}

      {/* A4 Quotation Preview Modal */}
      {previewOpen && (
        <div className="modal-backdrop open no-print" onClick={(e) => e.target === e.currentTarget && setPreviewOpen(false)}>
          <div className="modal-dialog wide">
            <div className="modal-header">
              <h3 className="card-title">Quotation Preview – {draft.quotationNumber}</h3>
              <button className="modal-close-btn" onClick={() => setPreviewOpen(false)}>&times;</button>
            </div>
            <div className="modal-body" style={{ padding: 0 }}>
              <A4DocumentSheet
                settings={state.settings}
                docType="QUOTATION"
                docNumber={draft.quotationNumber}
                date={draft.date}
                secondaryLabel="Valid Until"
                secondaryValue={draft.validUntil}
                statusBadgeText={draft.status}
                customer={selectedCustomer}
                doc={draft}
              />
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setPreviewOpen(false)}>Close</button>
              <button className="btn btn-primary" onClick={() => window.print()}>Print / Save PDF</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// ===========================================================================
// PAGE 7 & 8: INVOICE PREVIEW & EDITING
// ===========================================================================
export function InvoicePreviewPage({
  state,
  invoiceId,
  setState,
  onNavigate,
  onOpenWhatsApp,
  onOpenPdf,
  showToast
}) {
  const inv = (state.invoices || []).find((i) => i.id === invoiceId) || (state.invoices || [])[0];
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  if (!inv) {
    return (
      <ErrorFallbackPage
        code="404"
        title="No Invoice Found"
        message="This invoice could not be found. Convert a saved quotation to generate a new Tax Invoice."
        actionLabel="View Invoices"
        onAction={() => onNavigate('admin-invoices')}
        secondaryLabel="View Quotations"
        onSecondary={() => onNavigate('admin-quotations')}
      />
    );
  }

  const customer = (state.customers || []).find((c) => c.id === inv.customerId);
  const paySum = getInvoicePaymentSummary(state.payments, inv);

  const openEdit = () => {
    setEditForm({
      date: inv.date,
      labourCharges: inv.labourCharges,
      installationCharges: inv.installationCharges,
      transportationCharges: inv.transportationCharges,
      discount: inv.discount,
      gstPercent: inv.gstPercent
    });
    setEditOpen(true);
  };

  const saveEdit = async () => {
    setSavingEdit(true);
    try {
      const updated = await api.updateInvoice(inv.id, { ...inv, ...editForm });
      setState((prev) => ({ ...prev, invoices: prev.invoices.map((x) => (x.id === updated.id ? updated : x)) }));
      setEditOpen(false);
      showToast(`Invoice ${updated.invoiceNumber} updated in MongoDB!`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not update invoice.', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <section className="section-sm">
      <div className="container">
        <div className="card mb-16 no-print">
          <div className="card-body flex-between">
            <div className="flex-gap">
              <strong className="text-sm">Invoice Actions:</strong>
              <StatusBadge status={paySum.status} />
              <span className="text-xs text-muted">Paid: {formatINR(paySum.paidAmount)} | Balance: <strong>{formatINR(paySum.balance)}</strong></span>
            </div>
            <div className="flex-gap">
              <button className="btn btn-primary btn-sm" onClick={() => onOpenPdf({ docType: 'Invoice', docNumber: inv.invoiceNumber })}>Download PDF</button>
              <button className="btn btn-outline btn-sm" onClick={() => window.print()}>Print Invoice</button>
              <button
                className="btn btn-whatsapp btn-sm"
                onClick={() => onOpenWhatsApp({
                  customerName: customer?.name || 'Customer',
                  customerPhone: customer?.whatsapp || customer?.mobile,
                  docType: 'Invoice',
                  docNumber: inv.invoiceNumber,
                  totalAmount: paySum.grandTotal,
                  summaryText: `${(inv.items || []).length} item(s). Paid: ${formatINR(paySum.paidAmount)}, Balance: ${formatINR(paySum.balance)}.`
                })}
              >
                Share on WhatsApp
              </button>
              {state.currentAdmin?.role === 'owner' && (
                <button className="btn btn-outline btn-sm" onClick={openEdit}>Edit Invoice</button>
              )}
              <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-invoices')}>All Invoices</button>
            </div>
          </div>
        </div>

        <A4DocumentSheet
          settings={state.settings}
          docType="TAX INVOICE"
          docNumber={inv.invoiceNumber}
          date={inv.date}
          secondaryLabel="Quotation Ref"
          secondaryValue={inv.quotationId || 'Direct Invoice'}
          statusBadgeText={paySum.status}
          customer={customer}
          doc={inv}
        />
      </div>

      {editOpen && editForm && (
        <div className="modal-backdrop open no-print" onClick={(e) => e.target === e.currentTarget && setEditOpen(false)}>
          <div className="modal-dialog">
            <div className="modal-header">
              <h3 className="card-title">Edit Invoice {inv.invoiceNumber}</h3>
              <button className="modal-close-btn" onClick={() => setEditOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Invoice Date</label>
                  <input type="date" className="form-control" value={editForm.date} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">GST (%)</label>
                  <NumericField value={editForm.gstPercent} onChange={(v) => setEditForm({ ...editForm, gstPercent: Number(v) })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Labour Charges (₹)</label>
                  <NumericField value={editForm.labourCharges} onChange={(v) => setEditForm({ ...editForm, labourCharges: Number(v) })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Installation Charges (₹)</label>
                  <NumericField value={editForm.installationCharges} onChange={(v) => setEditForm({ ...editForm, installationCharges: Number(v) })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Transportation (₹)</label>
                  <NumericField value={editForm.transportationCharges} onChange={(v) => setEditForm({ ...editForm, transportationCharges: Number(v) })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount (₹)</label>
                  <NumericField value={editForm.discount} onChange={(v) => setEditForm({ ...editForm, discount: Number(v) })} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setEditOpen(false)}>Cancel</button>
              <button className="btn btn-primary" disabled={savingEdit} onClick={saveEdit}>
                {savingEdit && <ButtonSpinner />}
                {savingEdit ? 'Saving...' : 'Save Invoice Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
