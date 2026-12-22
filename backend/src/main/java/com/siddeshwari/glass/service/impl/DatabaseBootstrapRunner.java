package com.siddeshwari.glass.service.impl;

import com.siddeshwari.glass.model.AdminUser;
import com.siddeshwari.glass.model.CompanySettings;
import com.siddeshwari.glass.model.SystemState;
import com.siddeshwari.glass.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

/**
 * Clean startup initializer:
 * - Performs a one-time flush of earlier v1 dummy data if upgrading from prototype v1.
 * - Ensures ONLY the configured Admin accounts and minimal CompanySettings baseline exist in MongoDB.
 * - Never injects dummy products, projects, customers, quotations, invoices, or payments.
 */
@Component
public class DatabaseBootstrapRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseBootstrapRunner.class);
    private static final String CLEAN_BOOTSTRAP_KEY = "CLEAN_V2_INITIALIZED";
    private static final String PUBLIC_CONTACT_KEY = "PUBLIC_CONTACT_9723618807_V1";

    private final SystemStateRepository systemStateRepo;
    private final AdminUserRepository adminRepo;
    private final CompanySettingsRepository settingsRepo;
    private final ProductRepository productRepo;
    private final ProjectRepository projectRepo;
    private final CustomerRepository customerRepo;
    private final QuotationRepository quotationRepo;
    private final InvoiceRepository invoiceRepo;
    private final PaymentRepository paymentRepo;
    private final EnquiryRepository enquiryRepo;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Value("${app.seed.admin1.name}") private String admin1Name;
    @Value("${app.seed.admin1.mobile}") private String admin1Mobile;
    @Value("${app.seed.admin1.email}") private String admin1Email;
    @Value("${app.seed.admin1.password}") private String admin1Password;

    @Value("${app.seed.admin2.name}") private String admin2Name;
    @Value("${app.seed.admin2.mobile}") private String admin2Mobile;
    @Value("${app.seed.admin2.email}") private String admin2Email;
    @Value("${app.seed.admin2.password}") private String admin2Password;

    public DatabaseBootstrapRunner(
            SystemStateRepository systemStateRepo,
            AdminUserRepository adminRepo,
            CompanySettingsRepository settingsRepo,
            ProductRepository productRepo,
            ProjectRepository projectRepo,
            CustomerRepository customerRepo,
            QuotationRepository quotationRepo,
            InvoiceRepository invoiceRepo,
            PaymentRepository paymentRepo,
            EnquiryRepository enquiryRepo
    ) {
        this.systemStateRepo = systemStateRepo;
        this.adminRepo = adminRepo;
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
            if (!systemStateRepo.existsById(CLEAN_BOOTSTRAP_KEY)) {
                productRepo.deleteAll();
                projectRepo.deleteAll();
                customerRepo.deleteAll();
                quotationRepo.deleteAll();
                invoiceRepo.deleteAll();
                paymentRepo.deleteAll();
                enquiryRepo.deleteAll();
                settingsRepo.deleteAll();
                adminRepo.deleteAll();

                settingsRepo.save(buildMinimalSettings());
                ensureAdmin("ADM-01", admin1Name, admin1Mobile, admin1Email, admin1Password);
                ensureAdmin("ADM-02", admin2Name, admin2Mobile, admin2Email, admin2Password);

                systemStateRepo.save(new SystemState(CLEAN_BOOTSTRAP_KEY, "true", Instant.now().toString()));
                systemStateRepo.save(new SystemState(PUBLIC_CONTACT_KEY, "true", Instant.now().toString()));
                log.info("Initialized clean production schema: flushed dummy records and registered 2 Admin accounts.");
            } else {
                if (settingsRepo.count() == 0) {
                    settingsRepo.save(buildMinimalSettings());
                } else if (!systemStateRepo.existsById(PUBLIC_CONTACT_KEY)) {
                    settingsRepo.findById("DEFAULT").ifPresent(existing -> {
                        existing.setPhone("+91 9723618807");
                        existing.setWhatsapp("919723618807");
                        existing.setEmail("siddheshwariglass23@gmail.com");
                        settingsRepo.save(existing);
                    });
                    systemStateRepo.save(new SystemState(PUBLIC_CONTACT_KEY, "true", Instant.now().toString()));
                    log.info("Updated public business WhatsApp/Phone/Email defaults to 9723618807 & siddheshwariglass23@gmail.com.");
                }
                if (adminRepo.count() == 0) {
                    ensureAdmin("ADM-01", admin1Name, admin1Mobile, admin1Email, admin1Password);
                    ensureAdmin("ADM-02", admin2Name, admin2Mobile, admin2Email, admin2Password);
                }
            }
        } catch (Exception ex) {
            log.warn("Database bootstrap skipped or deferred: {}", ex.getMessage());
        }
    }

    private void ensureAdmin(String id, String name, String mobile, String email, String rawPassword) {
        AdminUser admin = new AdminUser();
        admin.setId(id);
        admin.setName(name);
        admin.setMobile(mobile.trim());
        admin.setEmail(email.trim().toLowerCase());
        admin.setPasswordHash(passwordEncoder.encode(rawPassword));
        admin.setRole("owner");
        admin.setUpdatedAt(Instant.now().toString());
        adminRepo.save(admin);
    }

    private CompanySettings buildMinimalSettings() {
        CompanySettings s = new CompanySettings();
        s.setId("DEFAULT");
        s.setCompanyName("Siddeshwari Glass & Aluminium Co.");
        s.setTagline("Architectural Glass & Precision Aluminium Solutions");
        s.setAddress("Ahmedabad, Gujarat");
        s.setPhone("+91 9723618807");
        s.setWhatsapp("919723618807");
        s.setEmail("siddheshwariglass23@gmail.com");
        s.setGstin("");
        s.setBusinessHours("Mon – Sat: 9:00 AM – 7:00 PM | Sun : By Appointment");
        s.setUpiId("");
        s.setBankDetails("");
        s.setTerms("1. All dimensions verified on site prior to toughening/fabrication.\n2. Goods once cut or toughened to custom sizes cannot be returned.");
        s.setDefaultGstPercent(18);
        s.setDefaultLabourCharge(0);
        s.setDefaultInstallationCharge(0);
        s.setDefaultTransportCharge(0);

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
}
