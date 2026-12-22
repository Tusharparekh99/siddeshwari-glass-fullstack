import React, { useState } from 'react';
import {
  LogoSVG,
  ThemeIconButton,
  SkeletonCardGrid,
  SkeletonDetailView,
  ButtonSpinner,
  ErrorFallbackPage,
  EnquirySuccessModal
} from './SharedUI';
import { api } from '../api/client';
import {
  formatINR,
  getProductThicknessPrice,
  splitBusinessHours,
  getWhatsAppHref,
  getMailtoHref,
  PUBLIC_DEFAULT_EMAIL,
  IMG,
  validateContactMobile,
  validateContactEmail
} from '../utils/calculations';

function BusinessHoursLines({ raw }) {
  const lines = splitBusinessHours(raw);
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} style={{ display: 'block' }}>{line}</span>
      ))}
    </>
  );
}

export function PublicHeader({ activeRoute, settings, theme, onToggleTheme, onNavigate }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'products', label: 'Products' },
    { id: 'projects', label: 'Our Previous Work' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact Us' }
  ];

  const waUrl = getWhatsAppHref(settings.whatsapp, 'Hello, I would like to enquire about Glass & Aluminium solutions.');
  const effectiveNav = activeRoute === 'product-detail' ? 'products' : activeRoute === 'project-detail' ? 'projects' : activeRoute;

  return (
    <div className="site-header-wrap no-print">
      <header className="site-header">
        <div className="header-inner">
          <div className="brand-logo" onClick={() => onNavigate('home')}>
            <LogoSVG light={false} />
            <div>
              <div className="brand-logo-title">{settings.companyName}</div>
              <div className="brand-logo-sub">Glass &amp; Aluminium Systems</div>
            </div>
          </div>

          <nav className="desktop-nav" aria-label="Main Navigation">
            {navItems.map((item) => (
              <a
                key={item.id}
                className={`nav-link ${effectiveNav === item.id ? 'active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions-desktop">
            <ThemeIconButton theme={theme} onToggle={onToggleTheme} />
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-dashboard')}>Admin Portal</button>
            <a className="btn btn-whatsapp btn-sm" href={waUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>

          <div className="header-mobile-controls">
            <ThemeIconButton theme={theme} onToggle={onToggleTheme} />
            <button className="mobile-menu-btn" onClick={() => setDrawerOpen((v) => !v)} aria-label="Toggle Menu">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div className={`mobile-drawer ${drawerOpen ? 'open' : ''}`} id="mobile-nav-drawer">
          <div className="mobile-drawer-links">
            {navItems.map((item) => (
              <a
                key={item.id}
                className={`nav-link ${effectiveNav === item.id ? 'active' : ''}`}
                onClick={() => { setDrawerOpen(false); onNavigate(item.id); }}
              >
                {item.label}
              </a>
            ))}
            <a className="nav-link" onClick={() => { setDrawerOpen(false); onToggleTheme(); }}>
              {theme === 'dark' ? '☀ Switch to Light Mode' : '☾ Switch to Dark Mode'}
            </a>
            <a className="nav-link" onClick={() => { setDrawerOpen(false); onNavigate('admin-dashboard'); }}>Admin &amp; CRM Portal</a>
            <a className="btn btn-whatsapp btn-sm mt-8" href={waUrl} target="_blank" rel="noopener noreferrer">Contact on WhatsApp</a>
          </div>
        </div>
      </header>
    </div>
  );
}

export function PublicFooter({ settings, onNavigate, onFilterProductsFromFooter }) {
  const waUrl = getWhatsAppHref(settings.whatsapp);
  const mailUrl = getMailtoHref(settings.email, 'Enquiry for Siddeshwari Glass & Aluminium Co.');
  const emailDisplay = settings.email || PUBLIC_DEFAULT_EMAIL;
  return (
    <footer className="site-footer no-print">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="flex-gap mb-12">
              <LogoSVG light />
              <div>
                <div style={{ fontWeight: 800, color: '#fff', fontSize: '1.05rem' }}>{settings.companyName}</div>
                <div className="text-xs text-muted">Architectural Glass &amp; Aluminium</div>
              </div>
            </div>
            <p className="text-sm" style={{ color: '#9AA5B4', maxWidth: 300 }}>
              Delivering precision architectural glass, toughened safety glazing, and custom aluminium extrusions for residential, commercial, and industrial spaces.
            </p>
            <div className="mt-16 flex-gap">
              <a className="btn btn-whatsapp btn-sm" href={waUrl} target="_blank" rel="noopener noreferrer">WhatsApp Us</a>
              <a className="btn btn-outline-light btn-sm" href={mailUrl}>Email Us</a>
              <button className="btn btn-outline-light btn-sm" onClick={() => onNavigate('admin-login')}>Admin Portal</button>
            </div>
          </div>

          <div>
            <div className="footer-heading">Quick Links</div>
            <a className="footer-link" onClick={() => onNavigate('home')}>Home</a>
            <a className="footer-link" onClick={() => onNavigate('products')}>Product Catalogue</a>
            <a className="footer-link" onClick={() => onNavigate('projects')}>Our Previous Work</a>
            <a className="footer-link" onClick={() => onNavigate('about')}>About Us</a>
            <a className="footer-link" onClick={() => onNavigate('contact')}>Contact Us</a>
          </div>

          <div>
            <div className="footer-heading">Product Categories</div>
            <a className="footer-link" onClick={() => onFilterProductsFromFooter('Glass Products')}>Clear &amp; Float Glass</a>
            <a className="footer-link" onClick={() => onFilterProductsFromFooter('Glass Products', 'Toughened Glass')}>Toughened Safety Glass</a>
            <a className="footer-link" onClick={() => onFilterProductsFromFooter('Glass Products', 'Laminated Glass')}>Laminated Acoustic Glass</a>
            <a className="footer-link" onClick={() => onFilterProductsFromFooter('Aluminium Sections', 'Aluminium Sliding Sections')}>Aluminium Sliding Sections</a>
            <a className="footer-link" onClick={() => onFilterProductsFromFooter('Aluminium Sections', 'Aluminium Door Sections')}>Aluminium Door &amp; Window</a>
            <a className="footer-link" onClick={() => onFilterProductsFromFooter('Aluminium Sections', 'Aluminium Profiles')}>Architectural Profiles</a>
          </div>

          <div>
            <div className="footer-heading">Contact Information</div>
            <p className="text-sm mb-8" style={{ color: '#CBD5E1' }}>{settings.address}</p>
            <p className="text-sm mb-8">Phone: <strong style={{ color: '#fff' }}>{settings.phone}</strong></p>
            <p className="text-sm mb-8">
              Email: <a href={mailUrl} style={{ color: '#fff', fontWeight: 700, textDecoration: 'underline' }}>{emailDisplay}</a>
            </p>
            <p className="text-xs text-muted mb-12"><BusinessHoursLines raw={settings.businessHours} /></p>
            <div className="flex-gap">
              <a className="badge badge-silver" onClick={() => onNavigate('contact')}>LinkedIn</a>
              <a className="badge badge-silver" onClick={() => onNavigate('contact')}>Instagram</a>
              <a className="badge badge-silver" onClick={() => onNavigate('contact')}>Facebook</a>
            </div>
          </div>
        </div>

        <div className="flex-between mt-24 text-xs" style={{ color: '#7C8A9B' }}>
          <span>&copy; 2020–2026 {settings.companyName} All rights reserved.</span>
          <span>Designed &amp; Developed By Tushar Parekh</span>
        </div>
      </div>
    </footer>
  );
}

function ProductCard({ product, onNavigate, onEnquire }) {
  const rate = getProductThicknessPrice(product, product.defaultThickness);
  const desc = product.description || '';
  return (
    <div className="card card-hover">
      <div className="card-img-wrap">
        <img src={product.image || IMG.glassProducts} alt={product.name} className="product-card-img" />
      </div>
      <div className="card-body">
        <div className="flex-between mb-8">
          <span className="badge badge-navy">{product.subcategory}</span>
          <span className="mono-code text-xs text-muted">{product.code}</span>
        </div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 6 }}>{product.name}</h3>
        <p className="text-sm text-secondary" style={{ minHeight: 42 }}>
          {desc.slice(0, 95)}{desc.length > 95 ? '...' : ''}
        </p>
        <div className="text-xs text-muted mt-12">
          <strong>Available:</strong> {(product.thicknesses || []).map((t) => t.label).join(', ')}
        </div>
        <div className="price-row">
          <span className="price-value tabular-nums">{formatINR(rate)}</span>
          <span className="price-unit">per {product.unit}</span>
        </div>
        <div className="illustrative-note mb-12">Illustrative Price – Actual Price May Vary.</div>
        <div className="flex-gap">
          <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => onNavigate('product-detail', { id: product.id })}>
            View Details
          </button>
          <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => onEnquire(product.id)}>
            Enquire Now
          </button>
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project, onNavigate }) {
  const imgs = project.images || [];
  const mainImg = imgs[project.primaryImageIndex || 0] || imgs[0] || IMG.projOffice;
  const desc = project.description || '';
  return (
    <div className="card card-hover">
      <div className="card-img-wrap">
        <img src={mainImg} alt={project.name} className="project-card-img" />
      </div>
      <div className="card-body">
        <div className="flex-between mb-8">
          <span className="badge badge-navy">{project.mainCategory}</span>
          <span className="badge badge-silver">{project.projectType}</span>
        </div>
        <div className="text-xs text-muted mb-8">{project.subcategory}</div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 6 }}>{project.name}</h3>
        <p className="text-sm text-secondary mb-16">
          {desc.slice(0, 105)}{desc.length > 105 ? '...' : ''}
        </p>
        <div className="flex-between">
          <span className="text-xs text-muted">{project.location || 'Completed Site'}</span>
          <button className="btn btn-primary btn-sm" onClick={() => onNavigate('project-detail', { id: project.id })}>
            View Project Details
          </button>
        </div>
      </div>
    </div>
  );
}

const ADVANTAGES = [
  {
    title: 'Quality Products',
    desc: 'IS-certified architectural float, toughened, and laminated glass paired with 6063-T5/T6 anodized aluminium extrusions.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" />
      </svg>
    )
  },
  {
    title: 'Professional Workmanship',
    desc: 'Precision laser measurement, CNC profile cutting, and clean site installation by trained fabrication specialists.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z" />
        <path d="m14.5 12.5 2-2" /><path d="m11.5 9.5 2-2" /><path d="m8.5 6.5 2-2" /><path d="m17.5 15.5 2-2" />
      </svg>
    )
  },
  {
    title: 'Competitive Pricing',
    desc: 'Transparent square-foot and running-foot calculations with clear itemised quotations and zero hidden surprises.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 8h10" /><path d="M7 12h4" /><path d="M15 12h2" /><path d="M7 16h4" /><path d="M15 16h2" />
      </svg>
    )
  },
  {
    title: 'Customised Solutions',
    desc: 'Tailor-made partitions, acoustic cabins, sliding systems, and shower enclosures engineered for your exact dimensions.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="8" rx="1" /><rect x="3" y="13" width="8" height="8" rx="1" /><path d="M13 17h8" /><path d="M17 13v8" />
      </svg>
    )
  },
  {
    title: 'Experienced Team',
    desc: 'Over 15 years serving homeowners, architects, interior designers, and commercial builders across Gujarat.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />
      </svg>
    )
  },
  {
    title: 'Customer Satisfaction',
    desc: 'Dedicated after-sales support, timely delivery schedules, and documented warranty assurance.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    )
  }
];

const SERVICES = [
  { title: 'Glass Supply', desc: 'Direct supply of Clear, Toughened, Frosted, Laminated, Reflective, and Tinted glass in custom sizes.' },
  { title: 'Glass Installation', desc: 'End-to-end site glazing for facades, railings, skylights, and frameless interior enclosures.' },
  { title: 'Aluminium Fabrication', desc: 'Precision mitered cutting, powder coating, and assembly of structural and architectural sections.' },
  { title: 'Aluminium Doors & Windows', desc: '2-track/3-track sliders, casement windows, top-hung ventilators, and heavy commercial entrance doors.' },
  { title: 'Glass Partitions', desc: 'Acoustic toughened glass cabin walls with slim aluminium channels and hydraulic patch fittings.' },
  { title: 'Repair & Maintenance', desc: 'Floor spring replacement, roller servicing, glass panel replacement, and weather-seal restoration.' },
  { title: 'Custom Glass & Aluminium Work', desc: 'Bespoke architectural projects developed in close coordination with architects and contractors.' }
];

export function HomePage({ state, loading = false, error = '', onRetry, onNavigate, onEnquireProduct }) {
  const s = state.settings || {};
  const featuredProducts = (state.products || []).filter((p) => p.status === 'Active' && p.featured).slice(0, 6);
  const allActiveProducts = (state.products || []).filter((p) => p.status === 'Active');
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : allActiveProducts.slice(0, 6);
  const featuredProjects = (state.projects || [])
    .filter((p) => p.published)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
    .slice(0, 3);

  return (
    <>
      <section className="hero-section">
        <img src={IMG.hero} alt="Modern architectural glass and aluminium building facade" className="hero-bg" />
        <div className="hero-overlay" />
        <div className="hero-content">
          <div className="hero-grid">
            <div>
              <div className="hero-tag"><span className="hero-tag-dot" /> Architectural Glass &amp; Aluminium Studio</div>
              <h1 className="hero-title">Premium Glass &amp; Aluminium Solutions for Every Space</h1>
              <p className="hero-desc">
                Delivering quality glass products, aluminium sections, and customised solutions for residential and commercial spaces.
              </p>
              <div className="hero-cta-group">
                <button className="btn btn-accent btn-lg" onClick={() => onNavigate('products')}>Explore Products &rarr;</button>
                <button className="btn btn-outline-light btn-lg" onClick={() => onNavigate('projects')}>View Our Previous Work</button>
                <button className="btn btn-outline-light btn-lg" onClick={() => onNavigate('contact')}>Contact Us</button>
              </div>
            </div>

            <div className="hero-spec-panel">
              <div className="flex-between">
                <span className="text-xs fw-700" style={{ letterSpacing: '0.08em', textTransform: 'uppercase', color: '#93C5FD' }}>Architectural Standards</span>
                <span className="mono-code text-xs" style={{ color: '#CBD5E1' }}>IS 2553 / 6063-T6</span>
              </div>
              <div className="mt-8" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>Precision Glass &amp; Extrusion Engineering</div>
              <p className="text-sm mt-8" style={{ color: '#CBD5E1' }}>
                Certified toughened, laminated, and acoustic glazing paired with heavy-duty anodized aluminium profiles.
              </p>
              <div className="hero-stat-grid">
                <div className="hero-stat">
                  <div className="hero-stat-val tabular-nums">{loading ? '—' : allActiveProducts.length}</div>
                  <div className="hero-stat-lbl">Active Product Lines</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-val tabular-nums">{loading ? '—' : (state.projects || []).filter((p) => p.published).length}</div>
                  <div className="hero-stat-lbl">Published Projects</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-val">4–24mm</div>
                  <div className="hero-stat-lbl">Glass Thicknesses</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-val">15+ Yrs</div>
                  <div className="hero-stat-lbl">Industry Legacy</div>
                </div>
              </div>
              <div className="flex-gap mt-16">
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => onNavigate('products')}>Browse Catalogue</button>
                <a className="btn btn-whatsapp btn-sm" style={{ flex: 1 }} href={getWhatsAppHref(s.whatsapp)} target="_blank" rel="noopener noreferrer">WhatsApp Us</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header" data-reveal>
            <div>
              <span className="section-eyebrow">Product Range</span>
              <h2 className="section-title">Featured Glass &amp; Aluminium Products</h2>
              <p className="section-subtitle">Translucent architectural glazing and precision-extruded profiles managed live from the Admin Catalogue.</p>
            </div>
            <button className="btn btn-outline" onClick={() => onNavigate('products')}>View Full Catalogue &rarr;</button>
          </div>
          {loading ? (
            <SkeletonCardGrid count={3} />
          ) : error && displayProducts.length === 0 ? (
            <ErrorFallbackPage
              code="CONNECTION ISSUE"
              title="Unable to Load Products"
              message={error}
              actionLabel="Retry Loading"
              loading={loading}
              onAction={onRetry}
            />
          ) : displayProducts.length === 0 ? (
            <div className="card" data-reveal>
              <div className="card-body" style={{ textAlign: 'center', padding: 36 }}>
                <div className="fw-700 mb-8">No Products Published Yet</div>
                <p className="text-sm text-muted">Products added in the Admin Portal &rarr; Product Management will appear here automatically.</p>
              </div>
            </div>
          ) : (
            <div className="grid-3" data-reveal>
              {displayProducts.map((p) => (
                <ProductCard key={p.id} product={p} onNavigate={onNavigate} onEnquire={onEnquireProduct} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-glass">
        <div className="container">
          <div className="section-header" data-reveal>
            <div>
              <span className="section-eyebrow">Portfolio</span>
              <h2 className="section-title">Our Previous Work</h2>
              <p className="section-subtitle">Inspected installations delivered across commercial offices, luxury residences, and industrial facilities.</p>
            </div>
            <button className="btn btn-primary" onClick={() => onNavigate('projects')}>View All Projects &rarr;</button>
          </div>
          {loading ? (
            <SkeletonCardGrid count={3} />
          ) : error && featuredProjects.length === 0 ? (
            <ErrorFallbackPage
              code="CONNECTION ISSUE"
              title="Unable to Load Portfolio"
              message={error}
              actionLabel="Retry Loading"
              loading={loading}
              onAction={onRetry}
            />
          ) : featuredProjects.length === 0 ? (
            <div className="card" data-reveal>
              <div className="card-body" style={{ textAlign: 'center', padding: 36 }}>
                <div className="fw-700 mb-8">No Portfolio Projects Published Yet</div>
                <p className="text-sm text-muted">Completed projects published in the Admin Portal &rarr; Project Portfolio will appear here automatically.</p>
              </div>
            </div>
          ) : (
            <div className="grid-3" data-reveal>
              {featuredProjects.map((prj) => (
                <ProjectCard key={prj.id} project={prj} onNavigate={onNavigate} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header" data-reveal>
            <div>
              <span className="section-eyebrow">Why Choose Us</span>
              <h2 className="section-title">Engineered for Clarity &amp; Structural Precision</h2>
            </div>
          </div>
          <div className="bento-grid" data-reveal>
            {ADVANTAGES.map((a, idx) => {
              const spans = ['bento-span-7', 'bento-span-5', 'bento-span-4', 'bento-span-4', 'bento-span-4', 'bento-span-12'];
              return (
                <div key={a.title} className={`bento-tile ${spans[idx] || 'bento-span-4'}`}>
                  <div className="bento-heading-row">
                    <div className="bento-icon-wrap" aria-hidden="true">{a.icon}</div>
                    <h3 className="bento-heading-title">{a.title}</h3>
                  </div>
                  <p className="text-sm text-secondary">{a.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-dark-glass">
        <div className="container">
          <div className="section-header" data-reveal>
            <div>
              <span className="section-eyebrow">What We Do</span>
              <h2 className="section-title">Our Core Services</h2>
              <p className="section-subtitle" style={{ color: '#CBD5E1' }}>Complete supply, fabrication, installation, and maintenance under one roof.</p>
            </div>
            <button className="btn btn-outline-light" onClick={() => onNavigate('contact')}>Enquire for Custom Work &rarr;</button>
          </div>
          <div className="grid-3" data-reveal>
            {SERVICES.map((srv, idx) => (
              <div key={srv.title} className="bento-dark-tile" style={idx === 6 ? { gridColumn: '1 / -1' } : undefined}>
                <h3 style={{ fontSize: '1.06rem', fontWeight: 700, color: '#fff', marginBottom: 8 }}>{srv.title}</h3>
                <p className="text-sm" style={{ color: '#CBD5E1' }}>{srv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" data-reveal>
        <div className="container">
          <div className="card">
            <div className="card-body" style={{ padding: 32 }}>
              <div className="contact-grid">
                <div>
                  <span className="section-eyebrow">Get In Touch</span>
                  <h2 className="section-title">Visit Our Showroom &amp; Fabrication Unit</h2>
                  <p className="text-sm text-secondary mt-8 mb-24">Discuss your architectural drawings, inspect sample sections, or schedule a site measurement.</p>
                  <div className="grid-2" style={{ gap: 16 }}>
                    <div>
                      <div className="text-xs fw-700 text-muted">BUSINESS ADDRESS</div>
                      <div className="text-sm fw-600 mt-8">{s.address || 'Update address in Admin Settings'}</div>
                    </div>
                    <div>
                      <div className="text-xs fw-700 text-muted">BUSINESS HOURS</div>
                      <div className="text-sm fw-600 mt-8" style={{ lineHeight: 1.55 }}><BusinessHoursLines raw={s.businessHours} /></div>
                    </div>
                    <div>
                      <div className="text-xs fw-700 text-muted">PHONE &amp; WHATSAPP</div>
                      <div className="text-sm fw-600 mt-8">{s.phone || 'Update phone in Admin Settings'}</div>
                    </div>
                    <div>
                      <div className="text-xs fw-700 text-muted">EMAIL ADDRESS</div>
                      <div className="text-sm fw-600 mt-8">
                        <a href={getMailtoHref(s.email, 'Enquiry for Siddeshwari Glass & Aluminium Co.')} style={{ color: 'inherit', textDecoration: 'underline' }}>
                          {s.email || PUBLIC_DEFAULT_EMAIL}
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="flex-gap mt-24">
                    <button className="btn btn-primary" onClick={() => onNavigate('contact')}>Send Enquiry</button>
                    <a className="btn btn-whatsapp" href={getWhatsAppHref(s.whatsapp)} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
                    <a className="btn btn-outline" href={getMailtoHref(s.email, 'Enquiry for Siddeshwari Glass & Aluminium Co.')}>Email Us</a>
                  </div>
                </div>

                <div style={{ background: 'rgba(241,245,250,0.72)', border: '1px solid var(--silver-300)', borderRadius: 12, padding: 24, minHeight: 240, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                  <div className="badge badge-navy mb-12">Showroom Location</div>
                  <div className="fw-700">{s.companyName || 'Siddeshwari Glass & Aluminium Co.'}</div>
                  <p className="text-xs text-muted mt-8" style={{ maxWidth: 320 }}>{s.address || 'Business address configured in Admin Settings renders here.'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function ProductsCataloguePage({ state, loading = false, error = '', onRetry, filters, setFilters, onNavigate, onGoBack, onEnquireProduct }) {
  const activeProducts = (state.products || []).filter((p) => p.status === 'Active');
  const mainCats = Object.keys(state.productCategories || {});
  const subCats = filters.mainCategory
    ? (state.productCategories[filters.mainCategory] || [])
    : mainCats.flatMap((mc) => state.productCategories[mc] || []);

  const allThicknesses = [...new Set(activeProducts.flatMap((p) => (p.thicknesses || []).map((t) => t.label)))];
  const allSizes = [...new Set(activeProducts.flatMap((p) => p.sizes || []))];

  const filtered = activeProducts
    .filter((p) => {
      if (filters.mainCategory && p.mainCategory !== filters.mainCategory) return false;
      if (filters.subcategory && p.subcategory !== filters.subcategory) return false;
      if (filters.thickness && !(p.thicknesses || []).some((t) => t.label === filters.thickness)) return false;
      if (filters.size && !(p.sizes || []).includes(filters.size)) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match = `${p.name} ${p.description} ${p.code} ${p.subcategory}`.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const pa = getProductThicknessPrice(a, a.defaultThickness);
      const pb = getProductThicknessPrice(b, b.defaultThickness);
      if (filters.sort === 'price-asc') return pa - pb;
      if (filters.sort === 'price-desc') return pb - pa;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });

  const resetFilters = () => setFilters({ search: '', mainCategory: '', subcategory: '', thickness: '', size: '', sort: 'recent' });

  return (
    <section className="section-sm">
      <div className="container">
        <div className="mb-12">
          <button className="btn btn-outline btn-sm" onClick={() => onGoBack('home')}>&larr; Back</button>
        </div>
        <div className="section-header mb-16">
          <div>
            <span className="section-eyebrow">Catalogue</span>
            <h1 className="section-title">Glass Products &amp; Aluminium Sections</h1>
            <p className="section-subtitle">Browse architectural glazing and precision aluminium sections managed live from our catalogue.</p>
          </div>
          <div className="illustrative-note">Illustrative Price – Actual Price May Vary.</div>
        </div>

        <div className="card mb-24">
          <div className="card-body">
            <div className="grid-4" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Search Products</label>
                <input
                  className="form-control"
                  placeholder="Name, code, keyword..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Main Category</label>
                <select
                  className="form-control"
                  value={filters.mainCategory}
                  onChange={(e) => setFilters({ ...filters, mainCategory: e.target.value, subcategory: '' })}
                >
                  <option value="">All Categories</option>
                  {mainCats.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Subcategory</label>
                <select
                  className="form-control"
                  value={filters.subcategory}
                  onChange={(e) => setFilters({ ...filters, subcategory: e.target.value })}
                >
                  <option value="">All Subcategories</option>
                  {subCats.map((sc) => <option key={sc} value={sc}>{sc}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Sort By</label>
                <select
                  className="form-control"
                  value={filters.sort}
                  onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                >
                  <option value="recent">Recently Added</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Thickness / Series</label>
                <select
                  className="form-control"
                  value={filters.thickness}
                  onChange={(e) => setFilters({ ...filters, thickness: e.target.value })}
                >
                  <option value="">All Thicknesses</option>
                  {allThicknesses.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Available Size</label>
                <select
                  className="form-control"
                  value={filters.size}
                  onChange={(e) => setFilters({ ...filters, size: e.target.value })}
                >
                  <option value="">All Sizes</option>
                  {allSizes.map((sz) => <option key={sz} value={sz}>{sz}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={resetFilters}>Reset Filters</button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-between mb-16">
          <span className="text-sm text-muted">Showing <strong>{filtered.length}</strong> active product(s)</span>
        </div>

        {loading ? (
          <SkeletonCardGrid count={6} />
        ) : error && activeProducts.length === 0 ? (
          <ErrorFallbackPage
            code="SERVER UNAVAILABLE"
            title="Could Not Load Catalogue"
            message={error}
            actionLabel="Retry Connection"
            loading={loading}
            onAction={onRetry}
            secondaryLabel="Back to Home"
            onSecondary={() => onNavigate('home')}
          />
        ) : filtered.length ? (
          <div className="grid-3">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} onNavigate={onNavigate} onEnquire={onEnquireProduct} />
            ))}
          </div>
        ) : (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: 48 }}>
              <div className="fw-700 mb-8">No products found</div>
              <p className="text-sm text-muted mb-16">{activeProducts.length === 0 ? 'Products published in the Admin Portal will appear here.' : 'No active products matched your selected filters.'}</p>
              {activeProducts.length > 0 && <button className="btn btn-outline btn-sm" onClick={resetFilters}>Clear Filters</button>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function ProductDetailPage({ state, loading = false, error = '', onRetry, productId, onNavigate, onGoBack, onEnquireProduct, onOpenLightbox }) {
  const p = (state.products || []).find((item) => item.id === productId) || (state.products || [])[0];
  const [selThick, setSelThick] = useState((p && (p.defaultThickness || (p.thicknesses && p.thicknesses[0]?.label))) || '');

  if (loading && !p) return <SkeletonDetailView />;
  if (!p) {
    return error ? (
      <ErrorFallbackPage
        code="SERVER UNAVAILABLE"
        title="Unable to Load Product"
        message={error}
        actionLabel="Retry Loading"
        loading={loading}
        onAction={onRetry}
        secondaryLabel="Back to Catalogue"
        onSecondary={() => onNavigate('products')}
      />
    ) : (
      <ErrorFallbackPage
        code="404"
        title="Product Not Found"
        message="This product has not been published yet or may have been removed."
        actionLabel="Browse Catalogue"
        onAction={() => onNavigate('products')}
        secondaryLabel="Back"
        onSecondary={() => onGoBack('products')}
      />
    );
  }
  const activeThick = (p.thicknesses || []).some((t) => t.label === selThick)
    ? selThick
    : (p.defaultThickness || (p.thicknesses && p.thicknesses[0]?.label) || '');
  const activeRate = getProductThicknessPrice(p, activeThick);
  const related = (state.products || []).filter((r) => r.id !== p.id && r.mainCategory === p.mainCategory && r.status === 'Active').slice(0, 3);
  const waText = encodeURIComponent(`Hello, I am interested in ${p.name} (${activeThick}) listed at illustrative rate ${formatINR(activeRate)} per ${p.unit}.`);

  return (
    <section className="section-sm">
      <div className="container">
        <div className="mb-16">
          <button className="btn btn-outline btn-sm" onClick={() => onGoBack('products')}>&larr; Back</button>
        </div>

        <div className="card">
          <div className="card-body" style={{ padding: 28 }}>
            <div className="project-detail-grid">
              <div>
                <img
                  src={p.image}
                  alt={p.name}
                  className="gallery-main"
                  onClick={() => onOpenLightbox([p.image], 0, p.name)}
                />
                <div className="text-xs text-muted mt-8">Click image to enlarge • Product Code: {p.code}</div>
              </div>

              <div>
                <div className="flex-gap mb-8">
                  <span className="badge badge-navy">{p.mainCategory}</span>
                  <span className="badge badge-silver">{p.subcategory}</span>
                </div>
                <h1 className="section-title">{p.name}</h1>
                <p className="text-secondary mt-12">{p.description}</p>

                <div className="mt-24">
                  <div className="form-label mb-8">Select Thickness / Series</div>
                  <div className="flex-gap">
                    {(p.thicknesses || []).map((t) => (
                      <button
                        key={t.label}
                        className={`btn btn-sm ${t.label === activeThick ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setSelThick(t.label)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-24" style={{ padding: 16, background: 'var(--silver-100)', borderRadius: 8, border: '1px solid var(--silver-200)' }}>
                  <div className="flex-between">
                    <div>
                      <div className="text-xs text-muted">Illustrative Base Price ({activeThick})</div>
                      <div className="price-value" style={{ fontSize: '1.7rem' }}>
                        {formatINR(activeRate)} <span className="text-sm fw-600 text-muted">per {p.unit}</span>
                      </div>
                    </div>
                    <span className="illustrative-note">Illustrative Price – Actual Price May Vary.</span>
                  </div>
                </div>

                <div className="mt-16">
                  <div className="form-label mb-8">Available Standard Sizes</div>
                  <div className="flex-gap">
                    {(p.sizes || []).map((sz) => <span key={sz} className="badge badge-silver">{sz}</span>)}
                  </div>
                </div>

                <div className="mt-24">
                  <div className="form-label mb-8">Technical Specifications</div>
                  <div className="table-wrap">
                    <table className="data-table">
                      <tbody>
                        {Object.entries(p.specs || {}).map(([k, v]) => (
                          <tr key={k}><th style={{ width: '38%' }}>{k}</th><td>{v}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex-gap mt-24">
                  <button className="btn btn-primary btn-lg" onClick={() => onEnquireProduct(p.id)}>Request Custom Quote</button>
                  <a className="btn btn-whatsapp btn-lg" href={getWhatsAppHref(state.settings?.whatsapp, decodeURIComponent(waText))} target="_blank" rel="noopener noreferrer">
                    WhatsApp Enquiry
                  </a>
                  <a className="btn btn-outline btn-lg" href={getMailtoHref(state.settings?.email, `Product Enquiry: ${p.name}`)}>
                    Email Enquiry
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-24">
            <h2 className="section-title mb-16" style={{ fontSize: '1.35rem' }}>Related Products</h2>
            <div className="grid-3">
              {related.map((r) => (
                <ProductCard key={r.id} product={r} onNavigate={onNavigate} onEnquire={onEnquireProduct} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function ProjectsGalleryPage({ state, loading = false, error = '', onRetry, filters, setFilters, onNavigate, onGoBack }) {
  const publishedProjects = (state.projects || [])
    .filter((p) => p.published)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  const mainCats = Object.keys(state.projectCategories || {});
  const subCats = filters.mainCategory
    ? (state.projectCategories[filters.mainCategory] || [])
    : mainCats.flatMap((mc) => state.projectCategories[mc] || []);

  const filtered = publishedProjects.filter((p) => {
    if (filters.mainCategory && p.mainCategory !== filters.mainCategory) return false;
    if (filters.subcategory && p.subcategory !== filters.subcategory) return false;
    if (filters.projectType && p.projectType !== filters.projectType) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!`${p.name} ${p.description} ${p.location || ''} ${p.subcategory}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const resetFilters = () => setFilters({ search: '', mainCategory: '', subcategory: '', projectType: '' });

  return (
    <section className="section-sm">
      <div className="container">
        <div className="mb-12">
          <button className="btn btn-outline btn-sm" onClick={() => onGoBack('home')}>&larr; Back</button>
        </div>
        <div className="section-header mb-16">
          <div>
            <span className="section-eyebrow">Project Portfolio</span>
            <h1 className="section-title">Our Previous Work</h1>
            <p className="section-subtitle">Explore completed Glass Work, Aluminium Work, and Combined Architectural installations.</p>
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => onNavigate('admin-projects')}>Manage Portfolio (Admin)</button>
        </div>

        <div className="flex-gap mb-16">
          <button
            className={`btn btn-sm ${!filters.mainCategory ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFilters({ ...filters, mainCategory: '', subcategory: '' })}
          >
            All Work
          </button>
          {mainCats.map((mc) => (
            <button
              key={mc}
              className={`btn btn-sm ${filters.mainCategory === mc ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilters({ ...filters, mainCategory: mc, subcategory: '' })}
            >
              {mc}
            </button>
          ))}
        </div>

        <div className="card mb-24">
          <div className="card-body">
            <div className="grid-4" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Search Projects</label>
                <input
                  className="form-control"
                  placeholder="Name, location, keyword..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Subcategory</label>
                <select
                  className="form-control"
                  value={filters.subcategory}
                  onChange={(e) => setFilters({ ...filters, subcategory: e.target.value })}
                >
                  <option value="">All Subcategories</option>
                  {subCats.map((sc) => <option key={sc} value={sc}>{sc}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Project Type</label>
                <select
                  className="form-control"
                  value={filters.projectType}
                  onChange={(e) => setFilters({ ...filters, projectType: e.target.value })}
                >
                  <option value="">All Types</option>
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Industrial">Industrial</option>
                </select>
              </div>
              <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={resetFilters}>Reset Filters</button>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <SkeletonCardGrid count={6} />
        ) : error && publishedProjects.length === 0 ? (
          <ErrorFallbackPage
            code="SERVER UNAVAILABLE"
            title="Could Not Load Projects"
            message={error}
            actionLabel="Retry Connection"
            loading={loading}
            onAction={onRetry}
            secondaryLabel="Back to Home"
            onSecondary={() => onNavigate('home')}
          />
        ) : filtered.length ? (
          <div className="grid-3">
            {filtered.map((prj) => <ProjectCard key={prj.id} project={prj} onNavigate={onNavigate} />)}
          </div>
        ) : (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: 48 }}>
              <div className="fw-700 mb-8">{publishedProjects.length === 0 ? 'No portfolio projects published yet' : 'No published projects match the selected filters'}</div>
              {publishedProjects.length > 0 && <button className="btn btn-outline btn-sm" onClick={resetFilters}>Show All Published Projects</button>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function ProjectDetailPage({ state, loading = false, error = '', onRetry, projectId, onNavigate, onGoBack, onContactSimilar, onOpenLightbox }) {
  const published = (state.projects || []).filter((p) => p.published);
  const prj = published.find((p) => p.id === projectId) || published[0];
  const [imgIdx, setImgIdx] = useState(0);

  if (loading && !prj) return <SkeletonDetailView />;
  if (!prj) {
    return error ? (
      <ErrorFallbackPage
        code="SERVER UNAVAILABLE"
        title="Unable to Load Project"
        message={error}
        actionLabel="Retry Loading"
        loading={loading}
        onAction={onRetry}
        secondaryLabel="View Portfolio"
        onSecondary={() => onNavigate('projects')}
      />
    ) : (
      <ErrorFallbackPage
        code="404"
        title="Project Not Found"
        message="This portfolio project is not published or does not exist."
        actionLabel="View Portfolio"
        onAction={() => onNavigate('projects')}
        secondaryLabel="Back"
        onSecondary={() => onGoBack('projects')}
      />
    );
  }
  const imgs = prj.images && prj.images.length ? prj.images : [IMG.projOffice];
  const safeIdx = Math.min(imgIdx, imgs.length - 1);
  const related = published.filter((p) => p.id !== prj.id).slice(0, 3);

  return (
    <section className="section-sm">
      <div className="container">
        <div className="mb-16">
          <button className="btn btn-outline btn-sm" onClick={() => onGoBack('projects')}>&larr; Back</button>
        </div>

        <div className="card">
          <div className="card-body" style={{ padding: 28 }}>
            <div className="project-detail-grid">
              <div>
                <img
                  src={imgs[safeIdx]}
                  alt={prj.name}
                  className="gallery-main"
                  onClick={() => onOpenLightbox(imgs, safeIdx, prj.name)}
                />
                <div className="flex-between mt-8">
                  <span className="text-xs text-muted">Click image for full-screen gallery view</span>
                  <button className="btn btn-outline btn-sm" onClick={() => onOpenLightbox(imgs, safeIdx, prj.name)}>Full Screen</button>
                </div>
                {imgs.length > 1 && (
                  <div className="gallery-thumbs">
                    {imgs.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt={`Thumbnail ${i + 1}`}
                        className={`gallery-thumb ${i === safeIdx ? 'active' : ''}`}
                        onClick={() => setImgIdx(i)}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="flex-gap mb-8">
                  <span className="badge badge-navy">{prj.mainCategory}</span>
                  <span className="badge badge-silver">{prj.subcategory}</span>
                  <span className="badge badge-success">{prj.projectType}</span>
                </div>
                <h1 className="section-title">{prj.name}</h1>
                <p className="text-secondary mt-12">{prj.description}</p>

                <div className="table-wrap mt-24">
                  <table className="data-table">
                    <tbody>
                      <tr><th>Category</th><td>{prj.mainCategory} &rarr; {prj.subcategory}</td></tr>
                      <tr><th>Project Type</th><td>{prj.projectType}</td></tr>
                      {prj.location && <tr><th>Location</th><td>{prj.location}</td></tr>}
                      {prj.completionDate && <tr><th>Completion Date</th><td>{prj.completionDate}</td></tr>}
                    </tbody>
                  </table>
                </div>

                <div className="demo-banner mt-16">
                  <span><strong>Privacy Safeguard:</strong> Private customer records and billing details are strictly confidential and never displayed in the public portfolio.</span>
                </div>

                <div className="flex-gap mt-24">
                  <button className="btn btn-primary btn-lg" onClick={() => onContactSimilar(prj.name)}>Contact Us for Similar Work</button>
                  <button className="btn btn-outline btn-lg" onClick={() => onNavigate('projects')}>Explore All Projects</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-24">
            <h2 className="section-title mb-16" style={{ fontSize: '1.35rem' }}>Related Projects</h2>
            <div className="grid-3">
              {related.map((r) => <ProjectCard key={r.id} project={r} onNavigate={onNavigate} />)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function AboutPage({ settings, onGoBack }) {
  return (
    <section className="section-sm">
      <div className="container">
        <div className="mb-12">
          <button className="btn btn-outline btn-sm" onClick={() => onGoBack('home')}>&larr; Back</button>
        </div>
        <div className="section-header mb-24">
          <div>
            <span className="section-eyebrow">About Our Company</span>
            <h1 className="section-title">Crafting Modern Architectural Spaces Since 2011</h1>
            <p className="section-subtitle">Precision glass processing and custom aluminium fabrication engineered for longevity, acoustic comfort, and refined aesthetics.</p>
          </div>
        </div>

        <div className="card mb-24">
          <div className="card-body" style={{ padding: 28 }}>
            <div className="product-detail-grid" style={{ alignItems: 'center' }}>
              <div>
                <img src={IMG.aboutWorkshop} alt="Siddeshwari Glass and Aluminium Fabrication Facility" style={{ borderRadius: 8, width: '100%', height: 360, objectFit: 'cover' }} />
              </div>
              <div>
                <h2 className="card-title mb-12" style={{ fontSize: '1.35rem' }}>Company Introduction &amp; History</h2>
                <p className="text-secondary mb-12">
                  Founded in Ahmedabad in 2011, <strong>{settings.companyName}</strong> has evolved from a specialised glass trading house into an integrated architectural glass and aluminium fabrication partner.
                </p>
                <p className="text-secondary mb-16">
                  With a dedicated 14,000 sq. ft. processing unit equipped with CNC aluminium miter saws, edge-polishing lines, and quality testing benches, we deliver reliable turn-key execution for residences, corporate offices, showrooms, and industrial facilities.
                </p>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="stat-card"><div className="stat-label">Industry Experience</div><div className="stat-value">15+ Years</div></div>
                  <div className="stat-card"><div className="stat-label">Projects Delivered</div><div className="stat-value">650+ Sites</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid-2 mb-24">
          <div className="card"><div className="card-body">
            <span className="badge badge-navy mb-12">Our Mission</span>
            <h3 className="card-title mb-8">Transparent Precision in Every Square Foot</h3>
            <p className="text-sm text-secondary">To deliver certified glass and aluminium systems with accurate upfront estimation, superior hardware integration, and punctual site handover.</p>
          </div></div>
          <div className="card"><div className="card-body">
            <span className="badge badge-navy mb-12">Our Vision</span>
            <h3 className="card-title mb-8">Preferred Architectural Glazing Partner</h3>
            <p className="text-sm text-secondary">To set the regional benchmark for sustainable, energy-efficient facades, modern workspaces, and bespoke residential glazing.</p>
          </div></div>
        </div>

        <div className="grid-3">
          <div className="feature-card">
            <h3 className="card-title mb-8">Quality Assurance</h3>
            <p className="text-sm text-secondary">Every glass batch is checked for optical clarity, thickness tolerance, and edge finish; aluminium sections use certified 6063-T5/T6 alloy profiles.</p>
          </div>
          <div className="feature-card">
            <h3 className="card-title mb-8">Our Expertise</h3>
            <p className="text-sm text-secondary">Structural curtain walls, acoustic toughened partitions, thermal-break windows, frameless shower enclosures, and custom fabrication.</p>
          </div>
          <div className="feature-card">
            <h3 className="card-title mb-8">Commitment to Quality</h3>
            <p className="text-sm text-secondary">Site verification prior to fabrication, branded SS-304 hardware, EPDM weather-sealing, and dedicated post-installation support.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactPage({ settings, initialSubject, onGoBack, showToast, onEnquirySaved }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(initialSubject || '');
  const [message, setMessage] = useState('');
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedName, setSubmittedName] = useState('');
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  const waUrl = getWhatsAppHref(settings.whatsapp, 'Hello, I would like to discuss a Glass & Aluminium requirement.');
  const mailUrl = getMailtoHref(settings.email, 'Project Enquiry — Siddeshwari Glass & Aluminium Co.');

  const getFieldError = (field, val) => {
    const v = String(val || '').trim();
    if (field === 'name') {
      if (!v) return 'Customer name is required.';
      if (v.length < 2) return 'Enter at least 2 characters for customer name.';
      return '';
    }
    if (field === 'mobile') return validateContactMobile(val);
    if (field === 'email') return validateContactEmail(val);
    if (field === 'subject') {
      if (!v) return 'Subject is required.';
      if (v.length < 3) return 'Enter a brief subject (at least 3 characters).';
      return '';
    }
    if (field === 'message') {
      if (!v) return 'Message is required.';
      if (v.length < 5) return 'Please describe your requirement (at least 5 characters).';
      return '';
    }
    return '';
  };

  const errors = {
    name: getFieldError('name', name),
    mobile: getFieldError('mobile', mobile),
    email: getFieldError('email', email),
    subject: getFieldError('subject', subject),
    message: getFieldError('message', message)
  };

  const showError = (field) => Boolean((touched[field] || submittedOnce) && errors[field]);
  const markTouched = (field) => setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));

  const formMessageParts = [];
  if (name.trim()) formMessageParts.push(`Name: ${name.trim()}`);
  if (mobile.trim()) formMessageParts.push(`Mobile: ${mobile.trim()}`);
  if (email.trim()) formMessageParts.push(`Email: ${email.trim()}`);
  if (subject.trim()) formMessageParts.push(`Subject: ${subject.trim()}`);
  if (message.trim()) formMessageParts.push(`Message: ${message.trim()}`);
  const directFormWaText = formMessageParts.length > 0
    ? `Hello, New Website Enquiry:\n\n${formMessageParts.join('\n')}`
    : 'Hello, I would like to discuss a Glass & Aluminium requirement.';
  const directFormWaUrl = getWhatsAppHref(settings.whatsapp, directFormWaText);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmittedOnce(true);

    if (Object.values(errors).some(Boolean)) {
      showToast('Please fix the highlighted fields before submitting.', 'error');
      return;
    }

    setSubmitting(true);
    const trimmed = {
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim()
    };

    try {
      const saved = await api.submitEnquiry(trimmed);
      if (onEnquirySaved && saved) onEnquirySaved(saved);
      setSubmittedName(trimmed.name);
      setName('');
      setMobile('');
      setEmail('');
      setSubject('');
      setMessage('');
      setTouched({});
      setSubmittedOnce(false);
      setSuccessModalOpen(true);
    } catch (err) {
      showToast(err.message || 'Could not send enquiry right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section-sm">
      <div className="container">
        <div className="mb-12">
          <button className="btn btn-outline btn-sm" onClick={() => onGoBack('home')}>&larr; Back</button>
        </div>
        <div className="section-header mb-24">
          <div>
            <span className="section-eyebrow">Contact Us</span>
            <h1 className="section-title">Request a Site Visit or Consultation</h1>
            <p className="section-subtitle">Share your dimensions or project requirements and our technical team will respond promptly.</p>
          </div>
        </div>

        <div className="contact-grid">
          <div className="card">
            <div className="card-header"><h2 className="card-title">Send an Enquiry</h2></div>
            <div className="card-body">
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Customer Name <span className="req">*</span></label>
                    <input
                      className={`form-control${showError('name') ? ' error' : ''}`}
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onBlur={() => markTouched('name')}
                      aria-invalid={showError('name')}
                    />
                    {showError('name') && <div className="field-error">{errors.name}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mobile Number <span className="req">*</span></label>
                    <input
                      type="tel"
                      inputMode="tel"
                      className={`form-control${showError('mobile') ? ' error' : ''}`}
                      placeholder="10-digit mobile number (digits only)"
                      value={mobile}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setMobile(nextVal);
                        if (/[a-zA-Z\p{L}]/u.test(nextVal)) markTouched('mobile');
                      }}
                      onBlur={() => markTouched('mobile')}
                      aria-invalid={showError('mobile')}
                    />
                    {showError('mobile') && <div className="field-error">{errors.mobile}</div>}
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Email Address <span className="req">*</span></label>
                    <input
                      type="email"
                      inputMode="email"
                      className={`form-control${showError('email') ? ' error' : ''}`}
                      placeholder="name@gmail.com, @yahoo.com, @ymail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => markTouched('email')}
                      aria-invalid={showError('email')}
                    />
                    {showError('email') && <div className="field-error">{errors.email}</div>}
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Subject <span className="req">*</span></label>
                    <input
                      className={`form-control${showError('subject') ? ' error' : ''}`}
                      placeholder="E.g. Office Glass Partition / Sliding Window"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      onBlur={() => markTouched('subject')}
                      aria-invalid={showError('subject')}
                    />
                    {showError('subject') && <div className="field-error">{errors.subject}</div>}
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Message <span className="req">*</span></label>
                    <textarea
                      className={`form-control${showError('message') ? ' error' : ''}`}
                      rows={4}
                      placeholder="Describe approximate dimensions, location, and timeline..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onBlur={() => markTouched('message')}
                      aria-invalid={showError('message')}
                    />
                    {showError('message') && <div className="field-error">{errors.message}</div>}
                  </div>
                </div>
                <div className="flex-gap mt-16">
                  <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                    {submitting && <ButtonSpinner />}
                    {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
                  </button>
                  <a className="btn btn-whatsapp btn-lg" href={directFormWaUrl} target="_blank" rel="noopener noreferrer">WhatsApp Direct</a>
                </div>
              </form>
            </div>
          </div>

          <div>
            <div className="card mb-24">
              <div className="card-body">
                <h3 className="card-title mb-16">Direct Contact Details</h3>
                <div className="mb-12"><div className="text-xs text-muted fw-700">BUSINESS ADDRESS</div><div className="text-sm fw-600">{settings.address}</div></div>
                <div className="mb-12"><div className="text-xs text-muted fw-700">MOBILE / PHONE</div><div className="text-sm fw-600">{settings.phone}</div></div>
                <div className="mb-12">
                  <div className="text-xs text-muted fw-700">EMAIL ADDRESS</div>
                  <div className="text-sm fw-600">
                    <a href={mailUrl} style={{ color: 'inherit', textDecoration: 'underline' }}>{settings.email || PUBLIC_DEFAULT_EMAIL}</a>
                  </div>
                </div>
                <div className="mb-12"><div className="text-xs text-muted fw-700">BUSINESS HOURS</div><div className="text-sm fw-600" style={{ lineHeight: 1.55 }}><BusinessHoursLines raw={settings.businessHours} /></div></div>
                <div className="flex-gap mt-8">
                  <a className="btn btn-whatsapp btn-sm" href={waUrl} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
                  <a className="btn btn-outline btn-sm" href={mailUrl}>Email Directly</a>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-body" style={{ textAlign: 'center', padding: 36, background: 'var(--silver-100)' }}>
                <div className="badge badge-navy mb-12">Showroom Location</div>
                <div className="fw-700 mb-8">{settings.companyName || 'Siddeshwari Glass & Aluminium Co.'}</div>
                <p className="text-xs text-muted">{settings.address || 'Configure business address in Admin Settings'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <EnquirySuccessModal
        open={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
      />
    </section>
  );
}
