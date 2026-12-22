import React, { useState, useEffect, useCallback, useRef } from 'react';
import { api, getStoredToken, setStoredToken } from './api/client';
import { getInitialEmptyState } from './utils/fallbackData';
import {
  OpeningCurtain,
  ScrollTopButton,
  ToastStack,
  LightboxModal,
  WhatsAppShareModal,
  PdfPrintModal,
  WorkflowGuideModal,
  TopProgressBar,
  ErrorFallbackPage
} from './components/SharedUI';
import {
  PublicHeader,
  PublicFooter,
  HomePage,
  ProductsCataloguePage,
  ProductDetailPage,
  ProjectsGalleryPage,
  ProjectDetailPage,
  AboutPage,
  ContactPage
} from './components/PublicPages';
import {
  GlassCalculatorView,
  AluminiumCalculatorView,
  CombinedQuotationGenerator,
  InvoicePreviewPage
} from './components/QuotationInvoiceModule';
import { AdminLoginPage, AdminShell, AdminDashboardOverview, AdminGuidePage, AdminEnquiriesPage } from './components/AdminCore';
import {
  AdminProductsPage,
  AdminProductFormPage,
  AdminProjectsPage,
  AdminProjectFormPage,
  AdminCategoriesPage
} from './components/AdminCatalogAndPortfolio';
import {
  AdminCustomersPage,
  AdminCustomerFormPage,
  AdminCustomerProfilePage,
  AdminQuotationsPage,
  AdminInvoicesPage,
  AdminPaymentsPage,
  AdminPricingPage,
  AdminSettingsPage
} from './components/AdminCRMAndFinance';

const KNOWN_PUBLIC_ROUTES = new Set([
  '', 'home', 'products', 'product-detail', 'projects', 'project-detail', 'about', 'contact'
]);

const ADMIN_ROUTES = new Set([
  'admin-login', 'admin-dashboard', 'admin-glass-calculator', 'admin-aluminium-calculator',
  'admin-quotation-edit', 'admin-quotations', 'admin-invoices', 'admin-payments',
  'admin-customers', 'admin-customer', 'admin-customer-new', 'admin-enquiries', 'admin-products',
  'admin-product-form', 'admin-projects', 'admin-project-form', 'admin-categories',
  'admin-pricing', 'admin-settings', 'admin-guide', 'invoice-preview',
  'glass-calculator', 'aluminium-calculator', 'quotation-generator'
]);

const ROUTE_TITLES = {
  'admin-dashboard': 'Dashboard Overview',
  'admin-glass-calculator': 'Glass Price Calculator',
  'admin-aluminium-calculator': 'Aluminium Price Calculator',
  'admin-quotation-edit': 'Combined Quotation Generator',
  'admin-quotations': 'Quotation Management',
  'admin-invoices': 'Invoice Management',
  'admin-payments': 'Payment Management',
  'admin-customers': 'Customer Management & CRM',
  'admin-customer': 'Customer Profile & History',
  'admin-customer-new': 'Customer Registration Form',
  'admin-enquiries': 'Website Enquiries Inbox',
  'admin-products': 'Product Management',
  'admin-product-form': 'Product Details Form',
  'admin-projects': 'Project Portfolio Management',
  'admin-project-form': 'Project Details & Image Upload',
  'admin-categories': 'Category & Subcategory Management',
  'admin-pricing': 'Pricing & Override Management',
  'admin-settings': 'Admin Settings & Credentials',
  'admin-guide': 'Step-by-Step Guide',
  'invoice-preview': 'Invoice Preview & Export',
  'glass-calculator': 'Glass Price Calculator',
  'aluminium-calculator': 'Aluminium Price Calculator',
  'quotation-generator': 'Combined Quotation Generator'
};

function parseHashRoute() {
  const raw = (window.location.hash || '').replace(/^#/, '');
  if (!raw) return { route: 'home', params: {} };
  const [route, id] = raw.split('/');
  return { route: route || 'home', params: id ? { id } : {} };
}

export default function App() {
  const initialHash = parseHashRoute();
  const [route, setRoute] = useState(initialHash.route);
  const [params, setParams] = useState(initialHash.params);
  const historyRef = useRef([]);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('siddeshwari_theme') === 'dark' ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  });

  const [state, setState] = useState(getInitialEmptyState);
  const [publicLoading, setPublicLoading] = useState(true);
  const [adminLoading, setAdminLoading] = useState(Boolean(getStoredToken()));
  const [publicError, setPublicError] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminAuthed, setAdminAuthed] = useState(Boolean(getStoredToken()));
  const [pendingAdminNav, setPendingAdminNav] = useState(null);

  const [curtainVisible, setCurtainVisible] = useState(true);
  const [curtainOpening, setCurtainOpening] = useState(false);

  const [toasts, setToasts] = useState([]);
  const [lightbox, setLightbox] = useState(null);
  const [whatsAppData, setWhatsAppData] = useState(null);
  const [pdfData, setPdfData] = useState(null);
  const [workflowModalOpen, setWorkflowModalOpen] = useState(false);

  const [catalogFilters, setCatalogFilters] = useState({ search: '', mainCategory: '', subcategory: '', thickness: '', size: '', sort: 'recent' });
  const [projectFilters, setProjectFilters] = useState({ search: '', mainCategory: '', subcategory: '', projectType: '' });
  const [contactSubject, setContactSubject] = useState('');

  const [productDraft, setProductDraft] = useState(null);
  const [projectDraft, setProjectDraft] = useState(null);
  const [customerDraftId, setCustomerDraftId] = useState(null);

  const [glassDraft, setGlassDraft] = useState({
    productId: '', thickness: '', width: 0, height: 0, unit: 'Feet', quantity: 0,
    additionalCharges: 0, discount: 0, items: [], editingIndex: null, touched: {}, submitted: false
  });
  const [aluDraft, setAluDraft] = useState({
    productId: '', sectionType: '', length: 0, unit: 'Feet', quantity: 0,
    additionalCharges: 0, discount: 0, items: [], editingIndex: null, touched: {}, submitted: false
  });
  const [quotDraft, setQuotDraft] = useState({
    editingId: null,
    quotationNumber: 'QT-2026-001',
    date: new Date().toISOString().slice(0, 10),
    validUntil: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
    status: 'Draft',
    customerId: '',
    items: [],
    labourCharges: 0,
    installationCharges: 0,
    transportationCharges: 0,
    otherCharges: 0,
    discount: 0,
    gstPercent: 18
  });

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, closing: true } : t)));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 350);
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type, closing: false }]);
    setTimeout(() => dismissToast(id), 4200);
  }, [dismissToast]);

  // Apply Dark/Light theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('siddeshwari_theme', theme); } catch (e) {}
  }, [theme]);

  // Opening glass curtain animation once on launch & ensure page opens cleanly at top
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    const t1 = setTimeout(() => setCurtainOpening(true), 800);
    const t2 = setTimeout(() => setCurtainVisible(false), 1750);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // Load Public & Admin data from Spring Boot + MongoDB
  const loadBackendData = useCallback(async () => {
    setPublicLoading(true);
    setPublicError('');
    try {
      const pub = await api.getPublicBootstrap();
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...(pub.settings || {}) },
        productCategories: pub.productCategories || prev.productCategories,
        projectCategories: pub.projectCategories || prev.projectCategories,
        products: pub.products || prev.products,
        projects: pub.projects || prev.projects
      }));
    } catch (err) {
      setPublicError(err.message || 'Unable to reach the backend server right now.');
    } finally {
      setPublicLoading(false);
    }

    if (getStoredToken()) {
      setAdminLoading(true);
      setAdminError('');
      try {
        const adm = await api.getAdminBootstrap();
        setState(adm);
        setAdminAuthed(true);
      } catch (err) {
        if (err.status === 401) {
          setStoredToken('');
          setAdminAuthed(false);
        } else {
          setAdminError(err.message || 'Could not sync Admin portal data from backend.');
        }
      } finally {
        setAdminLoading(false);
      }
    } else {
      setAdminLoading(false);
    }
  }, []);

  useEffect(() => { loadBackendData(); }, [loadBackendData]);

  // Sync admin-mode body class & scroll reveal observer
  const isAdminRoute = ADMIN_ROUTES.has(route);
  useEffect(() => {
    document.body.classList.toggle('admin-mode', isAdminRoute);
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('revealed'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px 40px 0px' });
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 60) {
        el.classList.add('revealed');
      } else {
        io.observe(el);
      }
    });
    return () => io.disconnect();
  }, [route, isAdminRoute, state.products, state.projects]);

  const navigate = useCallback((nextRoute, nextParams = {}, pushHistory = true) => {
    if (pushHistory && (route !== nextRoute || JSON.stringify(params) !== JSON.stringify(nextParams))) {
      historyRef.current.push({ route, params });
      if (historyRef.current.length > 30) historyRef.current.shift();
    }
    const wasAdmin = ADMIN_ROUTES.has(route);
    const willBeAdmin = ADMIN_ROUTES.has(nextRoute);
    if (wasAdmin && !willBeAdmin) {
      loadBackendData();
    }
    setRoute(nextRoute);
    setParams(nextParams);
    const hash = nextParams.id ? `#${nextRoute}/${nextParams.id}` : `#${nextRoute}`;
    if (window.location.hash !== hash) {
      try { window.history.replaceState(null, '', hash); } catch (e) { window.location.hash = hash; }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [route, params, loadBackendData]);

  const goBack = useCallback((fallbackRoute) => {
    if (historyRef.current.length > 0) {
      const prev = historyRef.current.pop();
      navigate(prev.route, prev.params || {}, false);
      return;
    }
    navigate(fallbackRoute || (ADMIN_ROUTES.has(route) ? 'admin-dashboard' : 'home'), {}, false);
  }, [navigate, route]);

  const handleLoginSuccess = async (token, adminProfile) => {
    setStoredToken(token);
    setAdminAuthed(true);
    setAdminLoading(true);
    try {
      const adm = await api.getAdminBootstrap();
      setState(adm);
    } catch (err) {
      if (adminProfile) {
        setState((prev) => ({ ...prev, currentAdmin: adminProfile }));
      }
      showToast('Signed in, syncing data...', 'info');
    } finally {
      setAdminLoading(false);
    }
    const target = pendingAdminNav || { route: 'admin-dashboard', params: {} };
    setPendingAdminNav(null);
    navigate(target.route, target.params || {});
  };

  const handleLogout = () => {
    setStoredToken('');
    setAdminAuthed(false);
    showToast('Signed out of Admin Portal.', 'info');
    navigate('home');
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const handleEnquireProduct = (productId) => {
    const p = (state.products || []).find((x) => x.id === productId);
    setContactSubject(p ? `Enquiry: ${p.name} (${p.code})` : '');
    navigate('contact');
  };

  const handleTransferCalcToQuote = (items) => {
    setQuotDraft((prev) => ({
      ...prev,
      editingId: null,
      quotationNumber: `QT-2026-${String((state.quotations || []).length + 1).padStart(3, '0')}`,
      items: [...(prev.items || []), ...items],
      customerId: prev.customerId || state.customers?.[0]?.id || '',
      labourCharges: state.settings.defaultLabourCharge ?? prev.labourCharges,
      installationCharges: state.settings.defaultInstallationCharge ?? prev.installationCharges,
      transportationCharges: state.settings.defaultTransportCharge ?? prev.transportationCharges,
      gstPercent: state.settings.defaultGstPercent ?? prev.gstPercent
    }));
    showToast(`${items.length} item(s) transferred to Combined Quotation Generator.`, 'success');
    navigate('admin-quotation-edit');
  };

  const handleLoadQuotationIntoDraft = (quotationId) => {
    const q = (state.quotations || []).find((x) => x.id === quotationId);
    if (!q) return;
    setQuotDraft({
      editingId: q.id,
      quotationNumber: q.quotationNumber,
      date: q.date,
      validUntil: q.validUntil,
      status: q.status,
      invoiceId: q.invoiceId || null,
      customerId: q.customerId,
      items: JSON.parse(JSON.stringify(q.items || [])),
      labourCharges: q.labourCharges,
      installationCharges: q.installationCharges,
      transportationCharges: q.transportationCharges,
      otherCharges: q.otherCharges,
      discount: q.discount,
      gstPercent: q.gstPercent
    });
    navigate('admin-quotation-edit');
  };

  const handleConvertQuotationById = async (quotationId) => {
    try {
      const res = await api.convertQuotationToInvoice(quotationId);
      setState((prev) => ({
        ...prev,
        quotations: prev.quotations.map((q) => (q.id === res.quotation.id ? res.quotation : q)),
        invoices: [res.invoice, ...prev.invoices.filter((i) => i.id !== res.invoice.id)]
      }));
      showToast(`Converted ${res.quotation.quotationNumber} into Invoice ${res.invoice.invoiceNumber}!`, 'success');
      navigate('invoice-preview', { id: res.invoice.id });
    } catch (err) {
      showToast(err.message || 'Conversion failed.', 'error');
    }
  };

  useEffect(() => {
    if (isAdminRoute && !adminAuthed && route !== 'admin-login') {
      setPendingAdminNav({ route, params });
    }
  }, [isAdminRoute, adminAuthed, route, params]);

  let content = null;
  if (isAdminRoute && (!adminAuthed || route === 'admin-login')) {
    content = (
      <AdminLoginPage
        settings={state.settings}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLoginSuccess={handleLoginSuccess}
        onNavigate={navigate}
        showToast={showToast}
      />
    );
  } else if (isAdminRoute) {
    let adminBody = null;
    if (route === 'admin-dashboard') adminBody = <AdminDashboardOverview state={state} loading={adminLoading} error={adminError} onRetry={loadBackendData} onNavigate={navigate} />;
    else if (route === 'admin-glass-calculator' || route === 'glass-calculator') {
      adminBody = <GlassCalculatorView state={state} draft={glassDraft} setDraft={setGlassDraft} onGenerateQuotation={handleTransferCalcToQuote} onNavigate={navigate} showToast={showToast} />;
    } else if (route === 'admin-aluminium-calculator' || route === 'aluminium-calculator') {
      adminBody = <AluminiumCalculatorView state={state} draft={aluDraft} setDraft={setAluDraft} onGenerateQuotation={handleTransferCalcToQuote} onNavigate={navigate} showToast={showToast} />;
    } else if (route === 'admin-quotation-edit' || route === 'quotation-generator') {
      adminBody = <CombinedQuotationGenerator state={state} draft={quotDraft} setDraft={setQuotDraft} setState={setState} onNavigate={navigate} onOpenWhatsApp={setWhatsAppData} onOpenPdf={setPdfData} showToast={showToast} />;
    } else if (route === 'invoice-preview') {
      adminBody = <InvoicePreviewPage key={params.id || 'default'} state={state} invoiceId={params.id} setState={setState} onNavigate={navigate} onOpenWhatsApp={setWhatsAppData} onOpenPdf={setPdfData} showToast={showToast} />;
    } else if (route === 'admin-products') {
      adminBody = <AdminProductsPage state={state} loading={adminLoading} setState={setState} onEditProduct={(id, defaultMain) => { setProductDraft({ id, defaultMain }); navigate('admin-product-form'); }} onNavigate={navigate} showToast={showToast} />;
    } else if (route === 'admin-product-form') {
      adminBody = <AdminProductFormPage key={productDraft?.id || 'new-prod'} state={state} setState={setState} productDraft={productDraft} onDone={() => navigate('admin-products')} showToast={showToast} />;
    } else if (route === 'admin-projects') {
      adminBody = <AdminProjectsPage state={state} loading={adminLoading} setState={setState} onEditProject={(id) => { setProjectDraft({ id }); navigate('admin-project-form'); }} onNavigate={navigate} showToast={showToast} />;
    } else if (route === 'admin-project-form') {
      adminBody = <AdminProjectFormPage key={projectDraft?.id || 'new-prj'} state={state} setState={setState} projectDraft={projectDraft} onDone={() => navigate('admin-projects')} showToast={showToast} />;
    } else if (route === 'admin-categories') {
      adminBody = <AdminCategoriesPage state={state} setState={setState} showToast={showToast} />;
    } else if (route === 'admin-customers') {
      adminBody = (
        <AdminCustomersPage
          state={state}
          loading={adminLoading}
          onNavigate={navigate}
          onNewCustomer={() => { setCustomerDraftId(null); navigate('admin-customer-new'); }}
          onEditCustomer={(id) => { setCustomerDraftId(id); navigate('admin-customer-new'); }}
          onCreateQuotationForCustomer={(cid) => {
            setQuotDraft((prev) => ({ ...prev, editingId: null, customerId: cid, items: [] }));
            navigate('admin-quotation-edit');
          }}
          onOpenWhatsApp={setWhatsAppData}
        />
      );
    } else if (route === 'admin-customer-new') {
      adminBody = <AdminCustomerFormPage key={customerDraftId || 'new-cust'} state={state} setState={setState} customerDraftId={customerDraftId} onDone={(cid) => navigate(cid ? 'admin-customer' : 'admin-customers', cid ? { id: cid } : {})} showToast={showToast} />;
    } else if (route === 'admin-customer') {
      adminBody = (
        <AdminCustomerProfilePage
          key={params.id || 'default-cust'}
          state={state}
          setState={setState}
          customerId={params.id}
          onNavigate={navigate}
          onEditCustomer={(id) => { setCustomerDraftId(id); navigate('admin-customer-new'); }}
          onCreateQuotationForCustomer={(cid) => { setQuotDraft((prev) => ({ ...prev, editingId: null, customerId: cid, items: [] })); navigate('admin-quotation-edit'); }}
          onLoadQuotation={handleLoadQuotationIntoDraft}
          onNewCustomerProject={(cid) => { setProjectDraft({ id: null, customerId: cid }); navigate('admin-project-form'); }}
          onOpenWhatsApp={setWhatsAppData}
          onOpenPdf={setPdfData}
          showToast={showToast}
        />
      );
    } else if (route === 'admin-enquiries') {
      adminBody = <AdminEnquiriesPage state={state} loading={adminLoading} setState={setState} onNavigate={navigate} showToast={showToast} />;
    } else if (route === 'admin-quotations') {
      adminBody = <AdminQuotationsPage state={state} loading={adminLoading} setState={setState} onLoadQuotation={handleLoadQuotationIntoDraft} onConvertQuotation={handleConvertQuotationById} onNavigate={navigate} onOpenWhatsApp={setWhatsAppData} onOpenPdf={setPdfData} showToast={showToast} />;
    } else if (route === 'admin-invoices') {
      adminBody = <AdminInvoicesPage state={state} loading={adminLoading} onNavigate={navigate} onOpenWhatsApp={setWhatsAppData} />;
    } else if (route === 'admin-payments') {
      adminBody = <AdminPaymentsPage state={state} loading={adminLoading} setState={setState} showToast={showToast} />;
    } else if (route === 'admin-pricing') {
      adminBody = <AdminPricingPage state={state} setState={setState} showToast={showToast} />;
    } else if (route === 'admin-settings') {
      adminBody = (
        <AdminSettingsPage
          state={state}
          setState={setState}
          currentAdmin={state.currentAdmin}
          onUpdateCurrentAdmin={(updatedAdmin) => setState((prev) => ({ ...prev, currentAdmin: updatedAdmin }))}
          showToast={showToast}
        />
      );
    } else if (route === 'admin-guide') {
      adminBody = <AdminGuidePage onNavigate={navigate} onOpenWorkflowModal={() => setWorkflowModalOpen(true)} />;
    } else {
      adminBody = <AdminDashboardOverview state={state} loading={adminLoading} onNavigate={navigate} />;
    }

    content = (
      <AdminShell
        activeRoute={route}
        pageTitle={ROUTE_TITLES[route] || 'Admin Dashboard'}
        settings={state.settings}
        currentAdmin={state.currentAdmin}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
        onGoBack={goBack}
        onLogout={handleLogout}
        onResetQuotationDraft={() => setQuotDraft((prev) => ({
          ...prev,
          editingId: null,
          quotationNumber: `QT-2026-${String((state.quotations || []).length + 1).padStart(3, '0')}`,
          items: [],
          customerId: state.customers?.[0]?.id || ''
        }))}
      >
        {adminBody}
      </AdminShell>
    );
  } else {
    let publicBody = null;
    if (route === 'products') {
      publicBody = <ProductsCataloguePage state={state} loading={publicLoading} error={publicError} onRetry={loadBackendData} filters={catalogFilters} setFilters={setCatalogFilters} onNavigate={navigate} onGoBack={goBack} onEnquireProduct={handleEnquireProduct} />;
    } else if (route === 'product-detail') {
      publicBody = <ProductDetailPage key={params.id || 'default-prd'} state={state} loading={publicLoading} error={publicError} onRetry={loadBackendData} productId={params.id} onNavigate={navigate} onGoBack={goBack} onEnquireProduct={handleEnquireProduct} onOpenLightbox={(imgs, i, cap) => setLightbox({ images: imgs, startIndex: i, caption: cap })} />;
    } else if (route === 'projects') {
      publicBody = <ProjectsGalleryPage state={state} loading={publicLoading} error={publicError} onRetry={loadBackendData} filters={projectFilters} setFilters={setProjectFilters} onNavigate={navigate} onGoBack={goBack} />;
    } else if (route === 'project-detail') {
      publicBody = <ProjectDetailPage key={params.id || 'default-prj'} state={state} loading={publicLoading} error={publicError} onRetry={loadBackendData} projectId={params.id} onNavigate={navigate} onGoBack={goBack} onContactSimilar={(name) => { setContactSubject(`Similar Work Enquiry: ${name}`); navigate('contact'); }} onOpenLightbox={(imgs, i, cap) => setLightbox({ images: imgs, startIndex: i, caption: cap })} />;
    } else if (route === 'about') {
      publicBody = <AboutPage settings={state.settings} onGoBack={goBack} />;
    } else if (route === 'contact') {
      publicBody = <ContactPage settings={state.settings} initialSubject={contactSubject} onGoBack={goBack} showToast={showToast} onEnquirySaved={(enq) => setState((prev) => ({ ...prev, enquiries: [enq, ...(prev.enquiries || [])] }))} />;
    } else if (!KNOWN_PUBLIC_ROUTES.has(route)) {
      publicBody = (
        <ErrorFallbackPage
          code="404"
          title="Page Not Found"
          message="The page you are looking for does not exist or may have moved."
          actionLabel="Go to Home"
          onAction={() => navigate('home')}
          secondaryLabel="Explore Products"
          onSecondary={() => navigate('products')}
        />
      );
    } else {
      publicBody = <HomePage state={state} loading={publicLoading} error={publicError} onRetry={loadBackendData} onNavigate={navigate} onEnquireProduct={handleEnquireProduct} />;
    }

    content = (
      <>
        <PublicHeader activeRoute={route} settings={state.settings} theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />
        <main className="public-page-enter" key={route}>{publicBody}</main>
        <PublicFooter
          settings={state.settings}
          onNavigate={navigate}
          onFilterProductsFromFooter={(mainCategory, subcategory = '') => {
            setCatalogFilters((prev) => ({ ...prev, mainCategory, subcategory }));
            navigate('products');
          }}
        />
      </>
    );
  }

  return (
    <>
      <TopProgressBar active={publicLoading || adminLoading} />
      <OpeningCurtain visible={curtainVisible} opening={curtainOpening} />
      <div className="glass-skyline-backdrop" aria-hidden="true" />
      <div id="app-viewport-shell">{content}</div>

      <ScrollTopButton />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <LightboxModal lightbox={lightbox} onClose={() => setLightbox(null)} />
      <WhatsAppShareModal data={whatsAppData} settings={state.settings} onClose={() => setWhatsAppData(null)} showToast={showToast} />
      <PdfPrintModal data={pdfData} onClose={() => setPdfData(null)} />
      <WorkflowGuideModal open={workflowModalOpen} onClose={() => setWorkflowModalOpen(false)} />
    </>
  );
}
