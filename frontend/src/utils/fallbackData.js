export function getInitialEmptyState() {
  return {
    settings: {
      companyName: 'Siddeshwari Glass & Aluminium Co.',
      tagline: 'Architectural Glass & Precision Aluminium Solutions',
      address: 'Ahmedabad, Gujarat',
      phone: '+91 9723618807',
      whatsapp: '919723618807',
      email: 'siddheshwariglass23@gmail.com',
      gstin: '',
      businessHours: 'Mon – Sat: 9:00 AM – 7:00 PM | Sun : By Appointment',
      upiId: '',
      bankDetails: '',
      terms: '',
      defaultGstPercent: 18,
      defaultLabourCharge: 0,
      defaultInstallationCharge: 0,
      defaultTransportCharge: 0
    },
    currentAdmin: null,
    productCategories: {},
    projectCategories: {},
    products: [],
    projects: [],
    customers: [],
    quotations: [],
    invoices: [],
    payments: [],
    enquiries: []
  };
}
