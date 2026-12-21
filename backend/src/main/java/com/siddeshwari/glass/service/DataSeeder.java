package com.siddeshwari.glass.service;

import com.siddeshwari.glass.model.CompanySettings;
import com.siddeshwari.glass.model.Customer;
import com.siddeshwari.glass.model.DocumentItem;
import com.siddeshwari.glass.model.Enquiry;
import com.siddeshwari.glass.model.Invoice;
import com.siddeshwari.glass.model.Payment;
import com.siddeshwari.glass.model.Product;
import com.siddeshwari.glass.model.Project;
import com.siddeshwari.glass.model.Quotation;
import com.siddeshwari.glass.repository.CompanySettingsRepository;
import com.siddeshwari.glass.repository.CustomerRepository;
import com.siddeshwari.glass.repository.EnquiryRepository;
import com.siddeshwari.glass.repository.InvoiceRepository;
import com.siddeshwari.glass.repository.PaymentRepository;
import com.siddeshwari.glass.repository.ProductRepository;
import com.siddeshwari.glass.repository.ProjectRepository;
import com.siddeshwari.glass.repository.QuotationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private static final String IMG_HERO = "assets/images/hero-architecture.jpg";
    private static final String IMG_GLASS_PRODUCTS = "assets/images/glass-products.jpg";
    private static final String IMG_GLASS_FROSTED = "assets/images/glass-frosted-reflective.jpg";
    private static final String IMG_ALU_SECTIONS = "assets/images/aluminium-sections.jpg";
    private static final String IMG_PROJ_OFFICE = "assets/images/project-office-partition.jpg";
    private static final String IMG_PROJ_SLIDING = "assets/images/project-residential-sliding.jpg";
    private static final String IMG_PROJ_SHOWER = "assets/images/project-shower-glass.jpg";
    private static final String IMG_ABOUT_WORKSHOP = "assets/images/about-workshop.jpg";

    private final CompanySettingsRepository settingsRepo;
    private final ProductRepository productRepo;
    private final ProjectRepository projectRepo;
    private final CustomerRepository customerRepo;
    private final QuotationRepository quotationRepo;
    private final InvoiceRepository invoiceRepo;
    private final PaymentRepository paymentRepo;
    private final EnquiryRepository enquiryRepo;

    public DataSeeder(
            CompanySettingsRepository settingsRepo,
            ProductRepository productRepo,
            ProjectRepository projectRepo,
            CustomerRepository customerRepo,
            QuotationRepository quotationRepo,
            InvoiceRepository invoiceRepo,
            PaymentRepository paymentRepo,
            EnquiryRepository enquiryRepo
    ) {
        this.settingsRepo = settingsRepo;
        this.productRepo = productRepo;
        this.projectRepo = projectRepo;
        this.customerRepo = customerRepo;
        this.quotationRepo = quotationRepo;
        this.invoiceRepo = invoiceRepo;
        this.paymentRepo = paymentRepo;
        this.enquiryRepo = enquiryRepo;
    }

    @Override
    public void run(String... args) {
        try {
            if (settingsRepo.count() == 0 && productRepo.count() == 0) {
                seedDemoData(false);
                log.info("Seeded initial Siddeshwari Glass & Aluminium demo dataset into MongoDB.");
            }
        } catch (Exception ex) {
            log.warn("Could not auto-seed MongoDB on startup (check connection string): {}", ex.getMessage());
        }
    }

    public void seedDemoData(boolean forceReset) {
        if (forceReset) {
            settingsRepo.deleteAll();
            productRepo.deleteAll();
            projectRepo.deleteAll();
            customerRepo.deleteAll();
            quotationRepo.deleteAll();
            invoiceRepo.deleteAll();
            paymentRepo.deleteAll();
            enquiryRepo.deleteAll();
        }

        if (settingsRepo.count() == 0) {
            settingsRepo.save(buildDefaultSettings());
        }
        if (productRepo.count() == 0) {
            productRepo.saveAll(buildDefaultProducts());
        }
        if (projectRepo.count() == 0) {
            projectRepo.saveAll(buildDefaultProjects());
        }
        if (customerRepo.count() == 0) {
            customerRepo.saveAll(buildDefaultCustomers());
        }
        if (quotationRepo.count() == 0) {
            quotationRepo.saveAll(buildDefaultQuotations());
        }
        if (invoiceRepo.count() == 0) {
            invoiceRepo.saveAll(buildDefaultInvoices());
        }
        if (paymentRepo.count() == 0) {
            paymentRepo.saveAll(buildDefaultPayments());
        }
        if (enquiryRepo.count() == 0) {
            enquiryRepo.saveAll(buildDefaultEnquiries());
        }
    }

    private CompanySettings buildDefaultSettings() {
        CompanySettings s = new CompanySettings();
        s.setId("DEFAULT");
        s.setCompanyName("Siddeshwari Glass & Aluminium Co.");
        s.setTagline("Architectural Glass & Precision Aluminium Solutions");
        s.setAddress("Plot 42, SG Highway Industrial Estate, Near Makarba Crossing, Ahmedabad, Gujarat 380054");
        s.setPhone("+91 98250 44120");
        s.setWhatsapp("919825044120");
        s.setEmail("sales@siddeshwariglassalu.demo");
        s.setGstin("24AABCA8492K1Z5");
        s.setBusinessHours("Mon – Sat: 9:00 AM – 7:00 PM | Sun : By Appointment");
        s.setUpiId("siddeshwariglass@okaxis");
        s.setBankDetails("HDFC Bank, SG Highway Branch | A/C: 50200048192034 | IFSC: HDFC0001245");
        s.setTerms("1. All dimensions verified on site prior to toughening/fabrication.\n" +
                "2. 50% advance with order confirmation; balance before dispatch.\n" +
                "3. Goods once cut or toughened to custom sizes cannot be returned.\n" +
                "4. Illustrative prototype terms for client presentation.");
        s.setDefaultGstPercent(18);
        s.setDefaultLabourCharge(1800);
        s.setDefaultInstallationCharge(2200);
        s.setDefaultTransportCharge(950);
        s.setCurrentRole("owner");

        CompanySettings.AdminCredentials creds = new CompanySettings.AdminCredentials();
        creds.setMobile("9537272718");
        creds.setEmail("tusharparekh222@gmail.com");
        creds.setPassword("Tushar@4262");
        s.setAdminCredentials(creds);

        s.addProductCategory("Glass Products", List.of(
                "Clear Glass", "Toughened Glass", "Frosted Glass", "Laminated Glass",
                "Reflective Glass", "Tinted Glass", "Other Glass Products"
        ));
        s.addProductCategory("Aluminium Sections", List.of(
                "Aluminium Sliding Sections", "Aluminium Frame Sections", "Aluminium Door Sections",
                "Aluminium Window Sections", "Aluminium Profiles", "Other Aluminium Sections"
        ));

        s.addProjectCategory("Glass Work", List.of(
                "Glass Partitions", "Toughened Glass Work", "Office Glass Work", "Shower Glass",
                "Glass Doors", "Glass Windows", "Decorative Glass", "Other Glass Projects"
        ));
        s.addProjectCategory("Aluminium Work", List.of(
                "Aluminium Sliding Windows", "Aluminium Doors", "Aluminium Partitions",
                "Aluminium Office Work", "Aluminium Window Frames", "Aluminium Fabrication",
                "Aluminium Structural Work", "Other Aluminium Projects"
        ));
        s.addProjectCategory("Combined Glass & Aluminium Work", List.of(
                "Commercial Projects", "Residential Projects", "Office Projects", "Custom Projects"
        ));
        return s;
    }

    private Product product(
            String id, String code, String name, String mainCat, String subCat, String desc,
            String img, List<Product.ThicknessOption> thicknesses, String defThick,
            List<String> sizes, String unit, double price, boolean featured, String createdAt,
            Map<String, String> specs
    ) {
        Product p = new Product();
        p.setId(id);
        p.setCode(code);
        p.setName(name);
        p.setMainCategory(mainCat);
        p.setSubcategory(subCat);
        p.setDescription(desc);
        p.setImage(img);
        p.setThicknesses(thicknesses);
        p.setDefaultThickness(defThick);
        p.setSizes(sizes);
        p.setUnit(unit);
        p.setPrice(price);
        p.setFeatured(featured);
        p.setStatus("Active");
        p.setCreatedAt(createdAt);
        p.setSpecs(new LinkedHashMap<>(specs));
        return p;
    }

    private List<Product> buildDefaultProducts() {
        return List.of(
                product("PRD-G01", "GLS-CLR-05", "Clear Glass 5mm", "Glass Products", "Clear Glass",
                        "High-clarity float clear glass ideal for residential windows, partitions, display cabinets, and interior glazing.",
                        IMG_GLASS_PRODUCTS,
                        List.of(
                                new Product.ThicknessOption("4mm", 68, null),
                                new Product.ThicknessOption("5mm", 80, null),
                                new Product.ThicknessOption("6mm", 95, null),
                                new Product.ThicknessOption("8mm", 125, null),
                                new Product.ThicknessOption("10mm", 155, null)
                        ),
                        "5mm", List.of("6ft x 4ft", "8ft x 4ft", "8ft x 6ft", "Custom Cut"),
                        "sq. ft.", 80, true, "2026-10-01",
                        Map.of("Light Transmission", "89%", "Edge Finish", "Flat / Pencil Polished",
                                "Grade", "Architectural Float (IS 14900)", "Application", "Windows, Shelves, Tabletops, Interiors")),
                product("PRD-G02", "GLS-TGH-08", "Toughened Glass 8mm", "Glass Products", "Toughened Glass",
                        "Heat-treated tempered safety glass with 4x–5x higher impact resistance. Shatters into blunt granules for maximum safety.",
                        IMG_PROJ_OFFICE,
                        List.of(
                                new Product.ThicknessOption("8mm", 180, null),
                                new Product.ThicknessOption("10mm", 220, null),
                                new Product.ThicknessOption("12mm", 265, null)
                        ),
                        "8mm", List.of("7ft x 3ft", "8ft x 4ft", "10ft x 4ft", "Custom Architectural"),
                        "sq. ft.", 180, true, "2026-10-05",
                        Map.of("Impact Resistance", "4x–5x Standard Float Glass", "Thermal Tolerance", "Up to 250°C gradient",
                                "Safety Standard", "EN 12150 / IS 2553", "Application", "Office Partitions, Frameless Doors, Shower Enclosures")),
                product("PRD-G03", "GLS-FRS-05", "Frosted Glass 5mm", "Glass Products", "Frosted Glass",
                        "Acid-etched translucent privacy glass diffusing harsh glare while maintaining soft natural daylight across cabins and bathrooms.",
                        IMG_GLASS_FROSTED,
                        List.of(
                                new Product.ThicknessOption("5mm", 130, null),
                                new Product.ThicknessOption("8mm", 195, null),
                                new Product.ThicknessOption("10mm", 235, null)
                        ),
                        "5mm", List.of("6ft x 4ft", "8ft x 4ft", "Custom Cut"),
                        "sq. ft.", 130, true, "2026-10-12",
                        Map.of("Finish", "Uniform Satin Acid-Etched", "Privacy Level", "High (Diffused Translucency)",
                                "Cleaning", "Anti-fingerprint matte surface", "Application", "Washrooms, Conference Rooms, Cabinet Doors")),
                product("PRD-G04", "GLS-LAM-08", "Laminated Glass", "Glass Products", "Laminated Glass",
                        "Multi-layer PVB-interlayered safety and acoustic glass engineered for skylights, balconies, facades, and sound-insulated offices.",
                        IMG_GLASS_PRODUCTS,
                        List.of(
                                new Product.ThicknessOption("8.76mm (4+4 PVB)", 220, null),
                                new Product.ThicknessOption("10.76mm (5+5 PVB)", 265, null),
                                new Product.ThicknessOption("12.76mm (6+6 PVB)", 310, null)
                        ),
                        "8.76mm (4+4 PVB)", List.of("8ft x 4ft", "10ft x 5ft", "Custom Architectural"),
                        "sq. ft.", 220, false, "2026-10-18",
                        Map.of("Interlayer", "0.76mm Clear / Acoustic PVB", "UV Block", "Up to 99%",
                                "Sound Reduction", "36 dB Rw", "Application", "Railings, Skylights, Acoustic Facades")),
                product("PRD-G05", "GLS-RFL-06", "Reflective Glass 6mm", "Glass Products", "Reflective Glass",
                        "Solar-control metallic coated glass reducing heat gain while providing sleek mirror-like exterior aesthetics.",
                        IMG_HERO,
                        List.of(
                                new Product.ThicknessOption("5mm", 145, null),
                                new Product.ThicknessOption("6mm", 165, null),
                                new Product.ThicknessOption("8mm", 205, null)
                        ),
                        "6mm", List.of("8ft x 4ft", "10ft x 6ft", "Custom Facade"),
                        "sq. ft.", 165, false, "2026-10-25",
                        Map.of("Shading Coefficient", "0.42", "Shades", "Cool Blue, Silver Grey, Bronze",
                                "Coating", "Pyrolytic Hard Coat", "Application", "Curtain Walls, Commercial Windows")),
                product("PRD-G06", "GLS-TNT-05", "Tinted Glass 5mm", "Glass Products", "Tinted Glass",
                        "Body-tinted architectural glass in Grey, Bronze, and Green hues to cut solar glare and elevate modern interiors.",
                        IMG_GLASS_FROSTED,
                        List.of(
                                new Product.ThicknessOption("5mm", 135, null),
                                new Product.ThicknessOption("8mm", 185, null),
                                new Product.ThicknessOption("10mm", 225, null)
                        ),
                        "5mm", List.of("6ft x 4ft", "8ft x 4ft", "Custom Cut"),
                        "sq. ft.", 135, false, "2026-11-02",
                        Map.of("Colours", "Euro Grey, Dark Bronze, Ocean Green", "Solar Heat Gain", "Reduced by ~35%",
                                "Application", "Wardrobes, Windows, Partitions")),
                product("PRD-G07", "GLS-DGU-24", "Double Glazed Insulated Unit (DGU)", "Glass Products", "Other Glass Products",
                        "Hermetically sealed 24mm double-glazed glass unit with argon-filled spacer for superior thermal and acoustic insulation.",
                        IMG_HERO,
                        List.of(
                                new Product.ThicknessOption("20mm DGU", 295, null),
                                new Product.ThicknessOption("24mm DGU", 320, null)
                        ),
                        "24mm DGU", List.of("Custom Factory Sealed"),
                        "sq. ft.", 320, false, "2026-11-10",
                        Map.of("U-Value", "1.8 W/m²K", "Spacer", "12mm Desiccant Aluminium Spacer",
                                "Application", "High-rise Facades, Acoustic Cabins")),
                product("PRD-A01", "ALU-SLD-27", "Aluminium Sliding Section", "Aluminium Sections", "Aluminium Sliding Sections",
                        "Heavy-duty 2-track and 3-track anodized & powder-coated sliding extrusions engineered for smooth, weather-tight roller operation.",
                        IMG_ALU_SECTIONS,
                        List.of(
                                new Product.ThicknessOption("1.5mm Wall (2-Track)", 180, null),
                                new Product.ThicknessOption("1.8mm Wall (3-Track)", 215, null),
                                new Product.ThicknessOption("2.2mm Heavy Series", 255, null)
                        ),
                        "1.5mm Wall (2-Track)", List.of("12 ft Standard Bar", "16 ft Standard Bar", "Custom Cut"),
                        "running ft.", 180, true, "2026-10-03",
                        Map.of("Alloy Grade", "6063-T5 / T6 Architectural", "Finishes", "Charcoal Grey, Metallic Silver, Matte Black",
                                "Glass Groove", "Supports 5mm to 12mm Glass", "Application", "Patio Sliders, Balcony Doors, Sliding Windows")),
                product("PRD-A02", "ALU-FRM-45", "Aluminium Frame Section", "Aluminium Sections", "Aluminium Frame Sections",
                        "Sleek slim-line architectural partition and glazing frame profile with concealed screw channels and EPDM gasket slots.",
                        IMG_ALU_SECTIONS,
                        List.of(
                                new Product.ThicknessOption("45mm Slim Frame", 150, null),
                                new Product.ThicknessOption("75mm Partition Frame", 185, null),
                                new Product.ThicknessOption("100mm Acoustic Frame", 225, null)
                        ),
                        "45mm Slim Frame", List.of("12 ft Bar", "16 ft Bar", "Custom Length"),
                        "running ft.", 150, true, "2026-10-09",
                        Map.of("Alloy Grade", "6063-T5 Precision Extruded", "Finish", "Anodized Silver / Powder Coated Charcoal",
                                "Application", "Office Glass Partitions, Fixed Glazing")),
                product("PRD-A03", "ALU-DOR-60", "Aluminium Door Section", "Aluminium Sections", "Aluminium Door Sections",
                        "Reinforced commercial and residential door stile & rail extrusions built for heavy traffic hinged and pivot doors.",
                        IMG_PROJ_OFFICE,
                        List.of(
                                new Product.ThicknessOption("1.8mm Standard Door", 220, null),
                                new Product.ThicknessOption("2.5mm Heavy Commercial", 275, null)
                        ),
                        "1.8mm Standard Door", List.of("12 ft Bar", "16 ft Bar", "Custom Cut"),
                        "running ft.", 220, true, "2026-10-15",
                        Map.of("Alloy Grade", "6063-T6 High Strength", "Hardware Compatibility", "Floor Springs, Mortise Locks, Concealed Hinges",
                                "Application", "Entrance Doors, Office Cabins, Showrooms")),
                product("PRD-A04", "ALU-WIN-50", "Aluminium Window Section", "Aluminium Sections", "Aluminium Window Sections",
                        "Weather-sealed casement, top-hung, and fixed window sections with multi-point locking groove and drainage slots.",
                        IMG_PROJ_SLIDING,
                        List.of(
                                new Product.ThicknessOption("1.6mm Casement Series", 190, null),
                                new Product.ThicknessOption("2.0mm Heavy Casement", 230, null)
                        ),
                        "1.6mm Casement Series", List.of("12 ft Bar", "16 ft Bar", "Custom Cut"),
                        "running ft.", 190, false, "2026-10-28",
                        Map.of("Sealing", "Dual EPDM Weatherstrip", "Acoustic Rating", "Up to 32 dB",
                                "Application", "Residential & Commercial Casement Windows")),
                product("PRD-A05", "ALU-PRF-25", "Aluminium Architectural Profiles", "Aluminium Sections", "Aluminium Profiles",
                        "U-channels, glazing beads, H-joiners, and corner angles for frameless toughened glass installations.",
                        IMG_ALU_SECTIONS,
                        List.of(
                                new Product.ThicknessOption("10mm Glass U-Channel", 165, null),
                                new Product.ThicknessOption("12mm Glass Heavy Channel", 195, null)
                        ),
                        "10mm Glass U-Channel", List.of("10 ft Bar", "12 ft Bar"),
                        "running ft.", 165, false, "2026-11-08",
                        Map.of("Finish", "Brushed SS Look, Matte Black, Anodized",
                                "Application", "Frameless Partitions, Shower Channels")),
                product("PRD-A06", "ALU-FAC-120", "Thermal Break Facade Mullion", "Aluminium Sections", "Other Aluminium Sections",
                        "Polyamide thermal-break structural curtain wall mullion section for high-rise commercial exteriors.",
                        IMG_HERO,
                        List.of(new Product.ThicknessOption("120mm Structural Series", 295, null)),
                        "120mm Structural Series", List.of("16 ft Bar", "20 ft Bar"),
                        "running ft.", 295, false, "2026-11-19",
                        Map.of("Thermal Barrier", "PA66 GF25 Polyamide Strip", "Wind Load", "2.4 kPa Certified",
                                "Application", "Commercial Curtain Walls"))
        );
    }

    private Project project(
            String id, String code, String name, String mainCat, String subCat, String type,
            String desc, String location, String date, List<String> images,
            boolean featured, boolean published, int order, String status, String customerId
    ) {
        Project p = new Project();
        p.setId(id);
        p.setCode(code);
        p.setName(name);
        p.setMainCategory(mainCat);
        p.setSubcategory(subCat);
        p.setProjectType(type);
        p.setDescription(desc);
        p.setLocation(location);
        p.setCompletionDate(date);
        p.setImages(images);
        p.setPrimaryImageIndex(0);
        p.setFeatured(featured);
        p.setPublished(published);
        p.setDisplayOrder(order);
        p.setStatus(status);
        p.setCustomerId(customerId);
        return p;
    }

    private List<Project> buildDefaultProjects() {
        return List.of(
                project("PRJ-001", "PRJ-2026-01", "Modern Office Glass Partition", "Glass Work", "Office Glass Work", "Commercial",
                        "Full-floor corporate workspace transformation featuring 12mm acoustic toughened glass partitions, slim charcoal aluminium channels, and hydraulic patch-fitted conference cabin doors.",
                        "Prahlad Nagar, Ahmedabad", "2026-09-18", List.of(IMG_PROJ_OFFICE, IMG_GLASS_FROSTED, IMG_GLASS_PRODUCTS),
                        true, true, 1, "Completed", "CUST-0002"),
                project("PRJ-002", "PRJ-2026-02", "Luxury Villa Panoramic Sliding Doors", "Combined Glass & Aluminium Work", "Residential Projects", "Residential",
                        "Three-track heavy-duty charcoal aluminium sliding system glazed with 10mm clear toughened safety glass opening seamlessly onto a landscaped garden terrace.",
                        "Bopal, Ahmedabad", "2026-10-12", List.of(IMG_PROJ_SLIDING, IMG_ALU_SECTIONS, IMG_HERO),
                        true, true, 2, "Completed", "CUST-0001"),
                project("PRJ-003", "PRJ-2026-03", "Frameless Walk-In Shower Enclosure", "Glass Work", "Shower Glass", "Residential",
                        "Minimalist 10mm ultra-clear toughened shower partition and pivot door fitted with brushed stainless steel 304 hardware and magnetic water seals.",
                        "Satellite, Ahmedabad", "2026-11-04", List.of(IMG_PROJ_SHOWER, IMG_GLASS_PRODUCTS),
                        true, true, 3, "Completed", "CUST-0001"),
                project("PRJ-004", "PRJ-2026-04", "Corporate Tower Curtain Wall & Lobby Glazing", "Aluminium Work", "Aluminium Structural Work", "Commercial",
                        "High-efficiency reflective double glazing paired with structural thermal-break metallic silver aluminium mullions across a 4-storey commercial atrium.",
                        "GIFT City, Gandhinagar", "2026-11-22", List.of(IMG_HERO, IMG_GLASS_FROSTED, IMG_ALU_SECTIONS),
                        false, true, 4, "Completed", "CUST-0003"),
                project("PRJ-005", "PRJ-2026-05", "Industrial Plant Casement & Louver Windows", "Aluminium Work", "Aluminium Window Frames", "Industrial",
                        "Heavy-gauge anodized silver aluminium casement and louver bays engineered for high ventilation and dust resistance in a precision manufacturing unit.",
                        "Sanand GIDC, Gujarat", "2026-12-28", List.of(IMG_ABOUT_WORKSHOP, IMG_ALU_SECTIONS),
                        false, false, 5, "In Progress", "CUST-0004")
        );
    }

    private List<Customer> buildDefaultCustomers() {
        Customer c1 = new Customer();
        c1.setId("CUST-0001");
        c1.setName("Rahul Patel");
        c1.setMobile("9876543210");
        c1.setWhatsapp("9876543210");
        c1.setEmail("rahul.patel@example.demo");
        c1.setAddress("B-402, Shivalik Residency, Satellite");
        c1.setCity("Ahmedabad");
        c1.setState("Gujarat");
        c1.setPincode("380015");
        c1.setType("Residential Customer");
        c1.setRegistrationDate("2026-09-10");
        c1.setNotes(List.of(
                new Customer.CustomerNote("N-1", "2026-09-12", "Owner", "Prefers charcoal grey powder-coated aluminium finish for living room sliders."),
                new Customer.CustomerNote("N-2", "2026-11-05", "Owner", "Follow up for balcony glass railing quotation next month.")
        ));

        Customer c2 = new Customer();
        c2.setId("CUST-0002");
        c2.setName("Vikram Desai (Desai Builders)");
        c2.setMobile("9825112233");
        c2.setWhatsapp("9825112233");
        c2.setEmail("procurement@desaibuilders.demo");
        c2.setAddress("301, Pinnacle Business Park, Prahlad Nagar");
        c2.setCity("Ahmedabad");
        c2.setState("Gujarat");
        c2.setPincode("380051");
        c2.setType("Builder");
        c2.setRegistrationDate("2026-08-14");
        c2.setNotes(List.of(
                new Customer.CustomerNote("N-3", "2026-09-20", "Owner", "Bulk commercial partition requirement across 3 floors.")
        ));

        Customer c3 = new Customer();
        c3.setId("CUST-0003");
        c3.setName("Meera Shah (Studio Axis)");
        c3.setMobile("9898776655");
        c3.setWhatsapp("9898776655");
        c3.setEmail("meera@studioaxis.demo");
        c3.setAddress("Sector 11, Infocity Commercial Complex");
        c3.setCity("Gandhinagar");
        c3.setState("Gujarat");
        c3.setPincode("382011");
        c3.setType("Contractor");
        c3.setRegistrationDate("2026-10-02");
        c3.setNotes(List.of(
                new Customer.CustomerNote("N-4", "2026-11-18", "Owner", "Architect partner; requires CAD-matched slim sections and reflective glass samples.")
        ));

        Customer c4 = new Customer();
        c4.setId("CUST-0004");
        c4.setName("Karan Mehta (Mehta Hardware)");
        c4.setMobile("9724098765");
        c4.setWhatsapp("9724098765");
        c4.setEmail("karan@mehtahardware.demo");
        c4.setAddress("48, GIDC Industrial Road, Makarpura");
        c4.setCity("Vadodara");
        c4.setState("Gujarat");
        c4.setPincode("390010");
        c4.setType("Dealer");
        c4.setRegistrationDate("2026-11-01");
        return List.of(c1, c2, c3, c4);
    }

    private DocumentItem item(
            String id, String productId, String cat, String name, String desc, String thick,
            double w, double h, double l, String unit, double qty, double mQty, String mUnit,
            double autoPrice, double unitPrice, boolean overridden, double total
    ) {
        DocumentItem it = new DocumentItem();
        it.setId(id);
        it.setProductId(productId);
        it.setCategory(cat);
        it.setName(name);
        it.setDescription(desc);
        it.setThickness(thick);
        it.setWidth(w);
        it.setHeight(h);
        it.setLength(l);
        it.setUnit(unit);
        it.setQuantity(qty);
        it.setMeasureQty(mQty);
        it.setMeasureUnit(mUnit);
        it.setAutoPrice(autoPrice);
        it.setUnitPrice(unitPrice);
        it.setOverridden(overridden);
        it.setTotal(total);
        return it;
    }

    private List<Quotation> buildDefaultQuotations() {
        Quotation q1 = new Quotation();
        q1.setId("QT-2026-001");
        q1.setQuotationNumber("QT-2026-001");
        q1.setCustomerId("CUST-0001");
        q1.setDate("2026-10-08");
        q1.setValidUntil("2026-10-23");
        q1.setStatus("Converted to Invoice");
        q1.setInvoiceId("INV-2026-001");
        q1.setItems(List.of(
                item("QI-1", "PRD-G02", "Glass Products", "Toughened Glass 8mm",
                        "8mm Clear Toughened Safety Glass with Pencil Polish", "8mm",
                        6, 4, 0, "Feet", 4, 96, "sq. ft.", 180, 180, false, 17280),
                item("QI-2", "PRD-A01", "Aluminium Sections", "Aluminium Sliding Section",
                        "2-Track Charcoal Anodized Aluminium Sliding Frame", "1.5mm Wall (2-Track)",
                        0, 0, 12, "Feet", 4, 48, "running ft.", 180, 180, false, 8640)
        ));
        q1.setLabourCharges(1800);
        q1.setInstallationCharges(2200);
        q1.setTransportationCharges(950);
        q1.setOtherCharges(0);
        q1.setDiscount(1000);
        q1.setGstPercent(18);

        Quotation q2 = new Quotation();
        q2.setId("QT-2026-002");
        q2.setQuotationNumber("QT-2026-002");
        q2.setCustomerId("CUST-0002");
        q2.setDate("2026-11-15");
        q2.setValidUntil("2026-11-30");
        q2.setStatus("Sent");
        q2.setItems(List.of(
                item("QI-3", "PRD-G02", "Glass Products", "Toughened Glass 8mm",
                        "10mm Toughened Partition Glass for Conference Bays", "10mm",
                        8, 4, 0, "Feet", 6, 192, "sq. ft.", 220, 210, true, 40320),
                item("QI-4", "PRD-A02", "Aluminium Sections", "Aluminium Frame Section",
                        "45mm Slim Charcoal Partition Frame", "45mm Slim Frame",
                        0, 0, 10, "Feet", 8, 80, "running ft.", 150, 150, false, 12000)
        ));
        q2.setLabourCharges(3500);
        q2.setInstallationCharges(4500);
        q2.setTransportationCharges(1500);
        q2.setOtherCharges(500);
        q2.setDiscount(2000);
        q2.setGstPercent(18);

        Quotation q3 = new Quotation();
        q3.setId("QT-2026-003");
        q3.setQuotationNumber("QT-2026-003");
        q3.setCustomerId("CUST-0003");
        q3.setDate("2026-12-06");
        q3.setValidUntil("2026-12-21");
        q3.setStatus("Draft");
        q3.setItems(List.of(
                item("QI-5", "PRD-G05", "Glass Products", "Reflective Glass 6mm",
                        "6mm Cool Blue Solar Reflective Facade Panels", "6mm",
                        5, 4, 0, "Feet", 5, 100, "sq. ft.", 165, 165, false, 16500)
        ));
        q3.setLabourCharges(1500);
        q3.setInstallationCharges(1800);
        q3.setTransportationCharges(800);
        q3.setOtherCharges(0);
        q3.setDiscount(0);
        q3.setGstPercent(18);

        return List.of(q1, q2, q3);
    }

    private List<Invoice> buildDefaultInvoices() {
        Invoice i1 = new Invoice();
        i1.setId("INV-2026-001");
        i1.setInvoiceNumber("INV-2026-001");
        i1.setQuotationId("QT-2026-001");
        i1.setCustomerId("CUST-0001");
        i1.setDate("2026-10-10");
        i1.setItems(List.of(
                item("II-1", "PRD-G02", "Glass Products", "Toughened Glass 8mm",
                        "8mm Clear Toughened Safety Glass with Pencil Polish", "8mm",
                        6, 4, 0, "Feet", 4, 96, "sq. ft.", 180, 180, false, 17280),
                item("II-2", "PRD-A01", "Aluminium Sections", "Aluminium Sliding Section",
                        "2-Track Charcoal Anodized Aluminium Sliding Frame", "1.5mm Wall (2-Track)",
                        0, 0, 12, "Feet", 4, 48, "running ft.", 180, 180, false, 8640)
        ));
        i1.setLabourCharges(1800);
        i1.setInstallationCharges(2200);
        i1.setTransportationCharges(950);
        i1.setOtherCharges(0);
        i1.setDiscount(1000);
        i1.setGstPercent(18);

        Invoice i2 = new Invoice();
        i2.setId("INV-2026-002");
        i2.setInvoiceNumber("INV-2026-002");
        i2.setCustomerId("CUST-0002");
        i2.setDate("2026-09-20");
        i2.setItems(List.of(
                item("II-3", "PRD-G03", "Glass Products", "Frosted Glass 5mm",
                        "5mm Satin Acid-Etched Privacy Partition Panels", "5mm",
                        7, 3, 0, "Feet", 10, 210, "sq. ft.", 130, 130, false, 27300)
        ));
        i2.setLabourCharges(2500);
        i2.setInstallationCharges(3000);
        i2.setTransportationCharges(1000);
        i2.setOtherCharges(0);
        i2.setDiscount(1500);
        i2.setGstPercent(18);

        return List.of(i1, i2);
    }

    private List<Payment> buildDefaultPayments() {
        Payment p1 = new Payment();
        p1.setId("PAY-1001");
        p1.setInvoiceId("INV-2026-001");
        p1.setCustomerId("CUST-0001");
        p1.setAmount(20000);
        p1.setMethod("UPI");
        p1.setDate("2026-10-10");
        p1.setReference("UPI/62839104421");
        p1.setNote("Advance 60% payment upon confirmation");

        Payment p2 = new Payment();
        p2.setId("PAY-1002");
        p2.setInvoiceId("INV-2026-002");
        p2.setCustomerId("CUST-0002");
        p2.setAmount(38114);
        p2.setMethod("Bank Transfer");
        p2.setDate("2026-09-25");
        p2.setReference("NEFT/HDFC990124");
        p2.setNote("Full and final settlement");

        return List.of(p1, p2);
    }

    private List<Enquiry> buildDefaultEnquiries() {
        Enquiry e = new Enquiry();
        e.setId("ENQ-01");
        e.setName("Sanjay Joshi");
        e.setMobile("9824011223");
        e.setEmail("sanjay.j@example.demo");
        e.setSubject("Office Glass Partition Estimate");
        e.setMessage("Looking for 10mm toughened glass partition for 1,200 sq ft office in Navrangpura.");
        e.setDate("2026-12-14");
        return List.of(e);
    }
}
