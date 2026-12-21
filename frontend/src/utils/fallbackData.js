import { IMG } from './calculations';

export function getInitialFallbackState() {
  return {
    settings: {
      companyName: 'Siddeshwari Glass & Aluminium Co.',
      tagline: 'Architectural Glass & Precision Aluminium Solutions',
      address: 'Plot 42, SG Highway Industrial Estate, Near Makarba Crossing, Ahmedabad, Gujarat 380054',
      phone: '+91 98250 44120',
      whatsapp: '919825044120',
      email: 'sales@siddeshwariglassalu.demo',
      gstin: '24AABCA8492K1Z5',
      businessHours: 'Mon – Sat: 9:00 AM – 7:00 PM | Sun : By Appointment',
      upiId: 'siddeshwariglass@okaxis',
      bankDetails: 'HDFC Bank, SG Highway Branch | A/C: 50200048192034 | IFSC: HDFC0001245',
      terms: '1. All dimensions verified on site prior to toughening/fabrication.\n2. 50% advance with order confirmation; balance before dispatch.\n3. Goods once cut or toughened to custom sizes cannot be returned.\n4. Illustrative prototype terms for client presentation.',
      defaultGstPercent: 18,
      defaultLabourCharge: 1800,
      defaultInstallationCharge: 2200,
      defaultTransportCharge: 950,
      currentRole: 'owner'
    },
    productCategories: {
      'Glass Products': ['Clear Glass', 'Toughened Glass', 'Frosted Glass', 'Laminated Glass', 'Reflective Glass', 'Tinted Glass', 'Other Glass Products'],
      'Aluminium Sections': ['Aluminium Sliding Sections', 'Aluminium Frame Sections', 'Aluminium Door Sections', 'Aluminium Window Sections', 'Aluminium Profiles', 'Other Aluminium Sections']
    },
    projectCategories: {
      'Glass Work': ['Glass Partitions', 'Toughened Glass Work', 'Office Glass Work', 'Shower Glass', 'Glass Doors', 'Glass Windows', 'Decorative Glass', 'Other Glass Projects'],
      'Aluminium Work': ['Aluminium Sliding Windows', 'Aluminium Doors', 'Aluminium Partitions', 'Aluminium Office Work', 'Aluminium Window Frames', 'Aluminium Fabrication', 'Aluminium Structural Work', 'Other Aluminium Projects'],
      'Combined Glass & Aluminium Work': ['Commercial Projects', 'Residential Projects', 'Office Projects', 'Custom Projects']
    },
    products: [
      {
        id: 'PRD-G01', code: 'GLS-CLR-05', name: 'Clear Glass 5mm', mainCategory: 'Glass Products', subcategory: 'Clear Glass',
        description: 'High-clarity float clear glass ideal for residential windows, partitions, display cabinets, and interior glazing.',
        image: IMG.glassProducts,
        thicknesses: [{ label: '4mm', price: 68, overridePrice: null }, { label: '5mm', price: 80, overridePrice: null }, { label: '6mm', price: 95, overridePrice: null }],
        defaultThickness: '5mm', sizes: ['6ft x 4ft', '8ft x 4ft', 'Custom Cut'], unit: 'sq. ft.', price: 80, featured: true, status: 'Active', createdAt: '2026-10-01',
        specs: { 'Light Transmission': '89%', 'Grade': 'Architectural Float (IS 14900)' }
      },
      {
        id: 'PRD-G02', code: 'GLS-TGH-08', name: 'Toughened Glass 8mm', mainCategory: 'Glass Products', subcategory: 'Toughened Glass',
        description: 'Heat-treated tempered safety glass with 4x–5x higher impact resistance.',
        image: IMG.projOffice,
        thicknesses: [{ label: '8mm', price: 180, overridePrice: null }, { label: '10mm', price: 220, overridePrice: null }, { label: '12mm', price: 265, overridePrice: null }],
        defaultThickness: '8mm', sizes: ['7ft x 3ft', '8ft x 4ft', 'Custom Architectural'], unit: 'sq. ft.', price: 180, featured: true, status: 'Active', createdAt: '2026-10-05',
        specs: { 'Safety Standard': 'EN 12150 / IS 2553' }
      },
      {
        id: 'PRD-G03', code: 'GLS-FRS-05', name: 'Frosted Glass 5mm', mainCategory: 'Glass Products', subcategory: 'Frosted Glass',
        description: 'Acid-etched translucent privacy glass diffusing harsh glare while maintaining soft natural daylight.',
        image: IMG.glassFrosted,
        thicknesses: [{ label: '5mm', price: 130, overridePrice: null }, { label: '8mm', price: 195, overridePrice: null }],
        defaultThickness: '5mm', sizes: ['6ft x 4ft', '8ft x 4ft'], unit: 'sq. ft.', price: 130, featured: true, status: 'Active', createdAt: '2026-10-12',
        specs: { 'Finish': 'Uniform Satin Acid-Etched' }
      },
      {
        id: 'PRD-A01', code: 'ALU-SLD-27', name: 'Aluminium Sliding Section', mainCategory: 'Aluminium Sections', subcategory: 'Aluminium Sliding Sections',
        description: 'Heavy-duty 2-track and 3-track anodized & powder-coated sliding extrusions.',
        image: IMG.aluSections,
        thicknesses: [{ label: '1.5mm Wall (2-Track)', price: 180, overridePrice: null }, { label: '1.8mm Wall (3-Track)', price: 215, overridePrice: null }],
        defaultThickness: '1.5mm Wall (2-Track)', sizes: ['12 ft Bar', '16 ft Bar'], unit: 'running ft.', price: 180, featured: true, status: 'Active', createdAt: '2026-10-03',
        specs: { 'Alloy Grade': '6063-T5 / T6 Architectural' }
      },
      {
        id: 'PRD-A02', code: 'ALU-FRM-45', name: 'Aluminium Frame Section', mainCategory: 'Aluminium Sections', subcategory: 'Aluminium Frame Sections',
        description: 'Sleek slim-line architectural partition and glazing frame profile.',
        image: IMG.aluSections,
        thicknesses: [{ label: '45mm Slim Frame', price: 150, overridePrice: null }, { label: '75mm Partition Frame', price: 185, overridePrice: null }],
        defaultThickness: '45mm Slim Frame', sizes: ['12 ft Bar', '16 ft Bar'], unit: 'running ft.', price: 150, featured: true, status: 'Active', createdAt: '2026-10-09',
        specs: { 'Alloy Grade': '6063-T5 Precision Extruded' }
      },
      {
        id: 'PRD-A03', code: 'ALU-DOR-60', name: 'Aluminium Door Section', mainCategory: 'Aluminium Sections', subcategory: 'Aluminium Door Sections',
        description: 'Reinforced commercial and residential door stile & rail extrusions built for heavy traffic doors.',
        image: IMG.projOffice,
        thicknesses: [{ label: '1.8mm Standard Door', price: 220, overridePrice: null }, { label: '2.5mm Heavy Commercial', price: 275, overridePrice: null }],
        defaultThickness: '1.8mm Standard Door', sizes: ['12 ft Bar', '16 ft Bar'], unit: 'running ft.', price: 220, featured: true, status: 'Active', createdAt: '2026-10-15',
        specs: { 'Alloy Grade': '6063-T6 High Strength' }
      }
    ],
    projects: [
      {
        id: 'PRJ-001', code: 'PRJ-2026-01', name: 'Modern Office Glass Partition', mainCategory: 'Glass Work', subcategory: 'Office Glass Work', projectType: 'Commercial',
        description: 'Full-floor corporate workspace featuring 12mm acoustic toughened glass partitions and slim charcoal aluminium channels.',
        location: 'Prahlad Nagar, Ahmedabad', completionDate: '2026-09-18',
        images: [IMG.projOffice, IMG.glassFrosted, IMG.glassProducts], primaryImageIndex: 0, featured: true, published: true, displayOrder: 1, status: 'Completed'
      },
      {
        id: 'PRJ-002', code: 'PRJ-2026-02', name: 'Luxury Villa Panoramic Sliding Doors', mainCategory: 'Combined Glass & Aluminium Work', subcategory: 'Residential Projects', projectType: 'Residential',
        description: 'Three-track heavy-duty charcoal aluminium sliding system glazed with 10mm clear toughened safety glass.',
        location: 'Bopal, Ahmedabad', completionDate: '2026-10-12',
        images: [IMG.projSliding, IMG.aluSections, IMG.hero], primaryImageIndex: 0, featured: true, published: true, displayOrder: 2, status: 'Completed'
      },
      {
        id: 'PRJ-003', code: 'PRJ-2026-03', name: 'Frameless Walk-In Shower Enclosure', mainCategory: 'Glass Work', subcategory: 'Shower Glass', projectType: 'Residential',
        description: 'Minimalist 10mm ultra-clear toughened shower partition and pivot door fitted with SS 304 hardware.',
        location: 'Satellite, Ahmedabad', completionDate: '2026-11-04',
        images: [IMG.projShower, IMG.glassProducts], primaryImageIndex: 0, featured: true, published: true, displayOrder: 3, status: 'Completed'
      }
    ],
    customers: [],
    quotations: [],
    invoices: [],
    payments: [],
    enquiries: []
  };
}
