import React, { useState } from 'react';
import { StatusBadge, SkeletonTable, EmptyTableRow, ButtonSpinner } from './SharedUI';
import { api } from '../api/client';
import { getProductThicknessPrice, formatINR, IMG } from '../utils/calculations';

// ===========================================================================
// SCREEN 16 & 17: PRODUCT MANAGEMENT & ADD/EDIT PRODUCT FORM
// ===========================================================================
export function AdminProductsPage({ state, loading = false, setState, onEditProduct, onNavigate, showToast }) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('');

  const filtered = (state.products || []).filter((p) => {
    if (cat && p.mainCategory !== cat) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!`${p.name} ${p.code} ${p.subcategory}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const handleToggleStatus = async (id) => {
    try {
      const updated = await api.toggleProductStatus(id);
      setState((prev) => ({ ...prev, products: prev.products.map((p) => (p.id === updated.id ? updated : p)) }));
      showToast(`${updated.name} is now ${updated.status}`, 'info');
    } catch (err) {
      showToast(err.message || 'Failed to update status.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteProduct(id);
      setState((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== id) }));
      showToast('Product deleted from MongoDB.', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to delete product.', 'error');
    }
  };

  return (
    <>
      <div className="flex-between mb-16">
        <div className="flex-gap">
          <input className="form-control" style={{ width: 250 }} placeholder="Search name, code..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="form-control" style={{ width: 200 }} value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">All Categories</option>
            {Object.keys(state.productCategories || {}).map((c) => <option key={c}>{c}</option>)}
          </select>
          <button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setCat(''); }}>Reset</button>
        </div>
        <div className="flex-gap">
          <button className="btn btn-primary btn-sm" onClick={() => onEditProduct(null, 'Glass Products')}>+ Add Glass Product</button>
          <button className="btn btn-accent btn-sm" onClick={() => onEditProduct(null, 'Aluminium Sections')}>+ Add Aluminium Section</button>
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={5} cols={6} />
      ) : (
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Product</th><th>Category &amp; Subcategory</th><th>Thicknesses / Sizes</th><th>Base Rate</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <EmptyTableRow
                  colSpan={6}
                  title="No Products Found"
                  message="Add Glass Products or Aluminium Sections to display them in your catalogue and calculators."
                  actionLabel="+ Add Glass Product"
                  onAction={() => onEditProduct(null, 'Glass Products')}
                />
              ) : filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="flex-gap">
                      <img src={p.image} alt={p.name} style={{ width: 46, height: 46, borderRadius: 6, objectFit: 'cover' }} />
                      <div>
                        <strong>{p.name}</strong>
                        <div className="mono-code text-xs text-muted">{p.code}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-navy">{p.mainCategory}</span><div className="text-xs text-muted mt-8">{p.subcategory}</div></td>
                  <td className="text-xs">
                    {(p.thicknesses || []).map((t) => `${t.label} (${formatINR(getProductThicknessPrice(p, t.label))})`).join(', ')}
                    <div className="text-muted">Sizes: {(p.sizes || []).join(', ')}</div>
                  </td>
                  <td className="tabular-nums"><strong>{formatINR(getProductThicknessPrice(p, p.defaultThickness))}</strong> / {p.unit}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td>
                    <div className="flex-gap">
                      <button className="btn btn-outline btn-sm" onClick={() => onEditProduct(p.id)}>Edit</button>
                      <button className="btn btn-outline btn-sm" onClick={() => handleToggleStatus(p.id)}>
                        {p.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </>
  );
}

export function AdminProductFormPage({ state, setState, productDraft, onDone, showToast }) {
  const existing = productDraft?.id ? (state.products || []).find((p) => p.id === productDraft.id) : null;
  const mainCats = Object.keys(state.productCategories || {});
  const initialMain = existing?.mainCategory || productDraft?.defaultMain || mainCats[0] || 'Glass Products';

  const [name, setName] = useState(existing?.name || '');
  const [code, setCode] = useState(existing?.code || `PRD-${Math.floor(100 + Math.random() * 899)}`);
  const [mainCategory, setMainCategory] = useState(initialMain);
  const subs = (state.productCategories && state.productCategories[mainCategory]) || [];
  const [subcategory, setSubcategory] = useState(existing?.subcategory || subs[0] || '');
  const [unit, setUnit] = useState(existing?.unit || (initialMain === 'Glass Products' ? 'sq. ft.' : 'running ft.'));
  const [status, setStatus] = useState(existing?.status || 'Active');
  const [featured, setFeatured] = useState(Boolean(existing?.featured));
  const [image, setImage] = useState(existing?.image || (initialMain === 'Glass Products' ? IMG.glassProducts : IMG.aluSections));
  const [description, setDescription] = useState(existing?.description || '');
  const [thickText, setThickText] = useState(
    existing ? (existing.thicknesses || []).map((t) => `${t.label}:${t.price}`).join(', ')
      : (initialMain === 'Glass Products' ? '5mm:120, 8mm:185, 10mm:230' : '1.5mm Standard:180, 2.0mm Heavy:230')
  );
  const [sizesText, setSizesText] = useState(existing ? (existing.sizes || []).join(', ') : '6ft x 4ft, 8ft x 4ft, Custom Cut');
  const [saving, setSaving] = useState(false);

  const handleMainChange = (val) => {
    setMainCategory(val);
    const nextSubs = (state.productCategories && state.productCategories[val]) || [];
    setSubcategory(nextSubs[0] || '');
    setUnit(val === 'Glass Products' ? 'sq. ft.' : 'running ft.');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImage(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const thicknesses = thickText.split(',').map((pair) => {
      const [label, pr] = pair.split(':').map((s) => s.trim());
      return { label: label || 'Standard', price: Number(pr || 100), overridePrice: null };
    }).filter((t) => t.label);
    const sizes = sizesText.split(',').map((s) => s.trim()).filter(Boolean);

    const payload = {
      id: existing ? existing.id : `PRD-${Date.now()}`,
      code: code.trim(),
      name: name.trim(),
      mainCategory,
      subcategory,
      description: description.trim(),
      image,
      thicknesses,
      defaultThickness: thicknesses[0]?.label || '',
      sizes,
      unit,
      price: thicknesses[0]?.price || 100,
      featured,
      status,
      createdAt: existing ? existing.createdAt : new Date().toISOString().slice(0, 10),
      specs: existing ? existing.specs : { 'Price Status': 'Standard Rate', 'Unit': unit }
    };

    setSaving(true);
    try {
      const saved = existing
        ? await api.updateProduct(existing.id, payload)
        : await api.createProduct(payload);
      setState((prev) => ({
        ...prev,
        products: existing ? prev.products.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev.products]
      }));
      showToast(`Product "${saved.name}" saved to MongoDB!`, 'success');
      onDone();
    } catch (err) {
      showToast(err.message || 'Could not save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">{existing ? `Edit Product: ${existing.name}` : 'Add New Glass / Aluminium Product'}</h2>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Product Name <span className="req">*</span></label>
              <input className="form-control" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Product Code <span className="req">*</span></label>
              <input className="form-control" required value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Main Category</label>
              <select className="form-control" value={mainCategory} onChange={(e) => handleMainChange(e.target.value)}>
                {mainCats.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Subcategory</label>
              <select className="form-control" value={subcategory} onChange={(e) => setSubcategory(e.target.value)}>
                {subs.map((sc) => <option key={sc} value={sc}>{sc}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Measurement Unit</label>
              <select className="form-control" value={unit} onChange={(e) => setUnit(e.target.value)}>
                <option value="sq. ft.">sq. ft. (Glass)</option>
                <option value="running ft.">running ft. (Aluminium)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Product Status</label>
              <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Active">Active (Visible in Public Catalogue)</option>
                <option value="Inactive">Inactive (Hidden)</option>
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Thickness / Section Rates (Format: Label:Price, comma separated)</label>
              <input className="form-control" required value={thickText} onChange={(e) => setThickText(e.target.value)} />
            </div>
            <div className="form-group full">
              <label className="form-label">Available Sizes (comma separated)</label>
              <input className="form-control" value={sizesText} onChange={(e) => setSizesText(e.target.value)} />
            </div>
            <div className="form-group full">
              <label className="form-label">Product Description <span className="req">*</span></label>
              <textarea className="form-control" rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="form-group full">
              <label className="form-label">Product Image Upload (Kept Separate from Project Images)</label>
              <div className="flex-gap">
                <img src={image} alt="Preview" style={{ width: 92, height: 70, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--silver-300)' }} />
                <div>
                  <input type="file" accept="image/*" onChange={handleFileUpload} />
                  <div className="flex-gap mt-8">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setImage(IMG.glassProducts)}>Sample Glass Photo</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setImage(IMG.aluSections)}>Sample Aluminium Photo</button>
                  </div>
                </div>
              </div>
            </div>
            <div className="form-group">
              <label className="flex-gap" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                <span className="form-label" style={{ margin: 0 }}>Feature on Public Homepage</span>
              </label>
            </div>
          </div>
          <div className="flex-gap mt-24">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving && <ButtonSpinner />}
              {saving ? 'Saving Product...' : 'Save Product'}
            </button>
            <button type="button" className="btn btn-outline" onClick={onDone}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ===========================================================================
// SCREEN 18 & 19: PROJECT PORTFOLIO MANAGEMENT & MULTI-IMAGE FORM
// ===========================================================================
export function AdminProjectsPage({ state, loading = false, setState, onEditProject, onNavigate, showToast }) {
  const [search, setSearch] = useState('');
  const projects = [...(state.projects || [])]
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
    .filter((p) => !search || `${p.name} ${p.code} ${p.mainCategory} ${p.subcategory} ${p.location || ''}`.toLowerCase().includes(search.toLowerCase()));

  const handleToggleFeatured = async (id) => {
    try {
      const updated = await api.toggleProjectFeatured(id);
      setState((prev) => ({ ...prev, projects: prev.projects.map((p) => (p.id === updated.id ? updated : p)) }));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleTogglePublished = async (id) => {
    try {
      const updated = await api.toggleProjectPublished(id);
      setState((prev) => ({ ...prev, projects: prev.projects.map((p) => (p.id === updated.id ? updated : p)) }));
      showToast(`${updated.name} ${updated.published ? 'published to website' : 'unpublished'}.`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleReorder = async (id, delta) => {
    try {
      const reordered = await api.moveProjectOrder(id, delta);
      setState((prev) => ({ ...prev, projects: reordered }));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteProject(id);
      setState((prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== id) }));
      showToast('Project removed.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <>
      <div className="flex-between mb-16">
        <div className="flex-gap">
          <input className="form-control" style={{ width: 280 }} placeholder="Search projects..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="btn btn-outline btn-sm" onClick={() => setSearch('')}>Reset</button>
        </div>
        <div className="flex-gap">
          <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-categories')}>Manage Categories</button>
          <button className="btn btn-primary btn-sm" onClick={() => onEditProject(null)}>+ Add New Project</button>
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={5} cols={6} />
      ) : (
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Order</th><th>Project</th><th>Category &amp; Type</th><th>Images</th><th>Visibility &amp; Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {projects.length === 0 ? (
                <EmptyTableRow
                  colSpan={6}
                  title="No Portfolio Projects Yet"
                  message="Add completed Glass or Aluminium installations and publish them to the public gallery."
                  actionLabel="+ Add New Project"
                  onAction={() => onEditProject(null)}
                />
              ) : projects.map((p) => {
                const thumb = (p.images && (p.images[p.primaryImageIndex || 0] || p.images[0])) || IMG.projOffice;
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="flex-gap">
                        <span className="fw-700">{p.displayOrder}</span>
                        <button className="btn btn-outline btn-sm" onClick={() => handleReorder(p.id, -1)}>&uarr;</button>
                        <button className="btn btn-outline btn-sm" onClick={() => handleReorder(p.id, 1)}>&darr;</button>
                      </div>
                    </td>
                    <td>
                      <div className="flex-gap">
                        <img src={thumb} alt={p.name} style={{ width: 52, height: 42, objectFit: 'cover', borderRadius: 6 }} />
                        <div>
                          <strong>{p.name}</strong>
                          <div className="text-xs text-muted">{p.code} • {p.location || 'Ahmedabad'}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-navy">{p.mainCategory}</span>
                      <div className="text-xs text-muted mt-8">{p.subcategory} ({p.projectType})</div>
                    </td>
                    <td><span className="badge badge-silver">{(p.images || []).length} photos</span></td>
                    <td>
                      <div className="flex-gap">
                        <button className={`btn btn-sm ${p.published ? 'btn-primary' : 'btn-outline'}`} onClick={() => handleTogglePublished(p.id)}>
                          {p.published ? 'Published' : 'Unpublished'}
                        </button>
                        <button className={`btn btn-sm ${p.featured ? 'btn-accent' : 'btn-outline'}`} onClick={() => handleToggleFeatured(p.id)}>
                          {p.featured ? 'Featured' : 'Feature'}
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="flex-gap">
                        <button className="btn btn-outline btn-sm" onClick={() => onEditProject(p.id)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Delete</button>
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

export function AdminProjectFormPage({ state, setState, projectDraft, onDone, showToast }) {
  const existing = projectDraft?.id ? (state.projects || []).find((p) => p.id === projectDraft.id) : null;
  const mainCats = Object.keys(state.projectCategories || {});
  const initialMain = existing?.mainCategory || mainCats[0] || 'Glass Work';

  const [name, setName] = useState(existing?.name || '');
  const [code, setCode] = useState(existing?.code || `PRJ-2026-0${(state.projects || []).length + 1}`);
  const [mainCategory, setMainCategory] = useState(initialMain);
  const subs = (state.projectCategories && state.projectCategories[mainCategory]) || [];
  const [subcategory, setSubcategory] = useState(existing?.subcategory || subs[0] || '');
  const [projectType, setProjectType] = useState(existing?.projectType || 'Commercial');
  const [location, setLocation] = useState(existing?.location || '');
  const [completionDate, setCompletionDate] = useState(existing?.completionDate || new Date().toISOString().slice(0, 10));
  const [customerId, setCustomerId] = useState(existing?.customerId || projectDraft?.customerId || '');
  const [status, setStatus] = useState(existing?.status || 'Completed');
  const [description, setDescription] = useState(existing?.description || '');
  const [images, setImages] = useState(existing?.images ? [...existing.images] : [IMG.projOffice]);
  const [primaryIdx, setPrimaryIdx] = useState(existing?.primaryImageIndex || 0);
  const [featured, setFeatured] = useState(Boolean(existing?.featured));
  const [published, setPublished] = useState(existing ? Boolean(existing.published) : true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);

  const handleFiles = (files) => {
    const arr = Array.from(files || []);
    if (!arr.length) return;
    setUploadProgress(40);
    let loaded = 0;
    arr.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImages((prev) => [...prev, ev.target.result]);
        loaded++;
        setUploadProgress(Math.round((loaded / arr.length) * 100));
      };
      reader.readAsDataURL(f);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      id: existing ? existing.id : `PRJ-${Date.now()}`,
      code: code.trim(),
      name: name.trim(),
      mainCategory,
      subcategory,
      projectType,
      description: description.trim(),
      location: location.trim(),
      completionDate,
      images: images.length ? images : [IMG.projOffice],
      primaryImageIndex: Math.min(primaryIdx, Math.max(0, images.length - 1)),
      featured,
      published,
      displayOrder: existing ? existing.displayOrder : (state.projects || []).length + 1,
      status,
      customerId
    };

    setSaving(true);
    try {
      const saved = existing
        ? await api.updateProject(existing.id, payload)
        : await api.createProject(payload);
      setState((prev) => ({
        ...prev,
        projects: existing ? prev.projects.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev.projects]
      }));
      showToast(`Project "${saved.name}" saved to MongoDB!`, 'success');
      onDone();
    } catch (err) {
      showToast(err.message || 'Could not save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">{existing ? `Edit Project: ${existing.name}` : 'Add New Completed Work Project'}</h2>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Project Name <span className="req">*</span></label>
              <input className="form-control" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Project Code <span className="req">*</span></label>
              <input className="form-control" required value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Main Category</label>
              <select
                className="form-control"
                value={mainCategory}
                onChange={(e) => {
                  const v = e.target.value;
                  setMainCategory(v);
                  setSubcategory((state.projectCategories[v] || [])[0] || '');
                }}
              >
                {mainCats.map((mc) => <option key={mc} value={mc}>{mc}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Subcategory</label>
              <select className="form-control" value={subcategory} onChange={(e) => setSubcategory(e.target.value)}>
                {subs.map((sc) => <option key={sc} value={sc}>{sc}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Project Type</label>
              <select className="form-control" value={projectType} onChange={(e) => setProjectType(e.target.value)}>
                {['Commercial', 'Residential', 'Industrial'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Location (Optional)</label>
              <input className="form-control" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Completion Date</label>
              <input type="date" className="form-control" value={completionDate} onChange={(e) => setCompletionDate(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Link Customer (Private CRM Only)</label>
              <select className="form-control" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">-- Public Showcase (No Customer Link) --</option>
                {(state.customers || []).map((c) => <option key={c.id} value={c.id}>{c.id} – {c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Completion Status</label>
              <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
                {['Completed', 'In Progress', 'Pending'].map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Project Description <span className="req">*</span></label>
              <textarea className="form-control" rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>

          <div className="mt-20">
            <label className="form-label mb-8">Multiple Project Images (Independent from Product Images)</label>
            <div
              className="dropzone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
            >
              <div className="fw-700 mb-8">Drag &amp; Drop Completed Project Photos Here</div>
              <p className="text-xs text-muted mb-12">Select multiple JPG/PNG architectural images</p>
              <input type="file" multiple accept="image/*" onChange={(e) => handleFiles(e.target.files)} />
              <div className="flex-gap mt-12" style={{ justifyContent: 'center' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setImages((p) => [...p, IMG.projOffice])}>+ Office Sample</button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setImages((p) => [...p, IMG.projSliding])}>+ Sliding Sample</button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setImages((p) => [...p, IMG.projShower])}>+ Shower Sample</button>
              </div>
              {uploadProgress > 0 && (
                <div className="mt-12 text-xs" style={{ color: 'var(--success)' }}>Upload ready ({uploadProgress}%)</div>
              )}
            </div>

            <div className="upload-thumb-grid">
              {images.map((src, i) => (
                <div key={i} className="upload-thumb-item">
                  <img src={src} alt={`Upload ${i + 1}`} />
                  <div style={{ padding: 6 }}>
                    <div className="flex-between">
                      <button
                        type="button"
                        className={`btn btn-sm ${i === primaryIdx ? 'btn-primary' : 'btn-outline'}`}
                        style={{ padding: '3px 7px', fontSize: '0.7rem' }}
                        onClick={() => setPrimaryIdx(i)}
                      >
                        {i === primaryIdx ? 'Primary' : 'Set Main'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        style={{ padding: '3px 7px', fontSize: '0.7rem' }}
                        onClick={() => {
                          const next = images.filter((_, idx) => idx !== i);
                          setImages(next);
                          if (primaryIdx >= next.length) setPrimaryIdx(0);
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-gap mt-20">
            <label className="flex-gap" style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
              <span className="form-label" style={{ margin: 0 }}>Featured on Home Page</span>
            </label>
            <label className="flex-gap" style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
              <span className="form-label" style={{ margin: 0 }}>Publish to Public Website Gallery</span>
            </label>
          </div>

          <div className="flex-gap mt-24">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving && <ButtonSpinner />}
              {saving ? 'Saving Project...' : 'Save Project'}
            </button>
            <button type="button" className="btn btn-outline" onClick={onDone}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ===========================================================================
// SCREEN 20: DYNAMIC CATEGORY & SUBCATEGORY MANAGEMENT
// ===========================================================================
export function AdminCategoriesPage({ state, setState, showToast }) {
  const [newProjMain, setNewProjMain] = useState('');
  const [projSubMain, setProjSubMain] = useState(Object.keys(state.projectCategories || {})[0] || '');
  const [newProjSub, setNewProjSub] = useState('');
  const [prodSubMain, setProdSubMain] = useState(Object.keys(state.productCategories || {})[0] || '');
  const [newProdSub, setNewProdSub] = useState('');
  const [saving, setSaving] = useState(false);

  const persistCategories = async (nextProdCats, nextProjCats, toastText) => {
    setSaving(true);
    try {
      const updated = await api.updateCategories({ productCategories: nextProdCats, projectCategories: nextProjCats });
      setState((prev) => ({
        ...prev,
        productCategories: updated.productCategories || nextProdCats,
        projectCategories: updated.projectCategories || nextProjCats
      }));
      showToast(toastText, 'success');
    } catch (err) {
      showToast(err.message || 'Could not update categories.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const addProjMain = (e) => {
    e.preventDefault();
    const name = newProjMain.trim();
    if (!name || state.projectCategories[name]) return;
    const next = { ...state.projectCategories, [name]: [] };
    setNewProjMain('');
    persistCategories(state.productCategories, next, `Added project category "${name}".`);
  };

  const addProjSub = (e) => {
    e.preventDefault();
    const sub = newProjSub.trim();
    if (!projSubMain || !sub) return;
    const cur = state.projectCategories[projSubMain] || [];
    if (cur.includes(sub)) return;
    const next = { ...state.projectCategories, [projSubMain]: [...cur, sub] };
    setNewProjSub('');
    persistCategories(state.productCategories, next, `Added subcategory "${sub}".`);
  };

  const removeProjSub = (main, sub) => {
    const next = { ...state.projectCategories, [main]: (state.projectCategories[main] || []).filter((x) => x !== sub) };
    persistCategories(state.productCategories, next, `Removed subcategory "${sub}".`);
  };

  const addProdSub = (e) => {
    e.preventDefault();
    const sub = newProdSub.trim();
    if (!prodSubMain || !sub) return;
    const cur = state.productCategories[prodSubMain] || [];
    if (cur.includes(sub)) return;
    const next = { ...state.productCategories, [prodSubMain]: [...cur, sub] };
    setNewProdSub('');
    persistCategories(next, state.projectCategories, `Added product subcategory "${sub}".`);
  };

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header"><h2 className="card-title">Project Portfolio Categories</h2></div>
        <div className="card-body">
          <form onSubmit={addProjMain} className="flex-gap mb-16">
            <input className="form-control" style={{ flex: 1 }} placeholder="New Main Category (e.g. Facade Work)" value={newProjMain} onChange={(e) => setNewProjMain(e.target.value)} required />
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving && <ButtonSpinner />}
              + Add Main
            </button>
          </form>
          <form onSubmit={addProjSub} className="flex-gap mb-20">
            <select className="form-control" style={{ flex: 1 }} value={projSubMain} onChange={(e) => setProjSubMain(e.target.value)}>
              {Object.keys(state.projectCategories || {}).map((mc) => <option key={mc}>{mc}</option>)}
            </select>
            <input className="form-control" style={{ flex: 1 }} placeholder="New Subcategory" value={newProjSub} onChange={(e) => setNewProjSub(e.target.value)} required />
            <button type="submit" className="btn btn-accent btn-sm" disabled={saving}>+ Add Sub</button>
          </form>
          {Object.entries(state.projectCategories || {}).map(([main, subs]) => (
            <div key={main} className="mb-16" style={{ padding: 12, border: '1px solid var(--silver-200)', borderRadius: 8 }}>
              <div className="fw-700 mb-8">{main}</div>
              <div className="flex-gap">
                {subs.map((sc) => (
                  <span key={sc} className="badge badge-silver">
                    {sc}{' '}
                    <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }} onClick={() => removeProjSub(main, sc)}>
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2 className="card-title">Product Catalogue Categories</h2></div>
        <div className="card-body">
          <form onSubmit={addProdSub} className="flex-gap mb-20">
            <select className="form-control" style={{ flex: 1 }} value={prodSubMain} onChange={(e) => setProdSubMain(e.target.value)}>
              {Object.keys(state.productCategories || {}).map((mc) => <option key={mc}>{mc}</option>)}
            </select>
            <input className="form-control" style={{ flex: 1 }} placeholder="New Product Subcategory" value={newProdSub} onChange={(e) => setNewProdSub(e.target.value)} required />
            <button type="submit" className="btn btn-accent btn-sm" disabled={saving}>
              {saving && <ButtonSpinner />}
              + Add Sub
            </button>
          </form>
          {Object.entries(state.productCategories || {}).map(([main, subs]) => (
            <div key={main} className="mb-16" style={{ padding: 12, border: '1px solid var(--silver-200)', borderRadius: 8 }}>
              <div className="fw-700 mb-8">{main}</div>
              <div className="flex-gap">
                {subs.map((sc) => <span key={sc} className="badge badge-navy">{sc}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
