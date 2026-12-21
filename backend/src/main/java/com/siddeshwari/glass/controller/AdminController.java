package com.siddeshwari.glass.controller;

import com.siddeshwari.glass.model.*;
import com.siddeshwari.glass.repository.*;
import com.siddeshwari.glass.service.DataSeeder;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final CompanySettingsRepository settingsRepo;
    private final ProductRepository productRepo;
    private final ProjectRepository projectRepo;
    private final CustomerRepository customerRepo;
    private final QuotationRepository quotationRepo;
    private final InvoiceRepository invoiceRepo;
    private final PaymentRepository paymentRepo;
    private final EnquiryRepository enquiryRepo;
    private final DataSeeder dataSeeder;

    public AdminController(
            CompanySettingsRepository settingsRepo,
            ProductRepository productRepo,
            ProjectRepository projectRepo,
            CustomerRepository customerRepo,
            QuotationRepository quotationRepo,
            InvoiceRepository invoiceRepo,
            PaymentRepository paymentRepo,
            EnquiryRepository enquiryRepo,
            DataSeeder dataSeeder
    ) {
        this.settingsRepo = settingsRepo;
        this.productRepo = productRepo;
        this.projectRepo = projectRepo;
        this.customerRepo = customerRepo;
        this.quotationRepo = quotationRepo;
        this.invoiceRepo = invoiceRepo;
        this.paymentRepo = paymentRepo;
        this.enquiryRepo = enquiryRepo;
        this.dataSeeder = dataSeeder;
    }

    @GetMapping("/bootstrap")
    public Map<String, Object> getAdminBootstrap() {
        CompanySettings settings = settingsRepo.findById("DEFAULT").orElseGet(CompanySettings::new);
        Map<String, Object> safeSettings = new LinkedHashMap<>(settings.toPublicView());
        safeSettings.put("currentRole", settings.getCurrentRole());
        if (settings.getAdminCredentials() != null) {
            safeSettings.put("adminMobile", settings.getAdminCredentials().getMobile());
            safeSettings.put("adminEmail", settings.getAdminCredentials().getEmail());
        }

        List<Project> allProjects = projectRepo.findAll().stream()
                .sorted(Comparator.comparingInt(Project::getDisplayOrder))
                .toList();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("settings", safeSettings);
        res.put("productCategories", settings.getProductCategories());
        res.put("projectCategories", settings.getProjectCategories());
        res.put("products", productRepo.findAll());
        res.put("projects", allProjects);
        res.put("customers", customerRepo.findAll());
        res.put("quotations", quotationRepo.findAll());
        res.put("invoices", invoiceRepo.findAll());
        res.put("payments", paymentRepo.findAll());
        res.put("enquiries", enquiryRepo.findAll());
        return res;
    }

    // ---------------- PRODUCTS ----------------
    @PostMapping("/products")
    public Product createProduct(@RequestBody Product prod) {
        if (prod.getId() == null || prod.getId().isBlank()) {
            prod.setId("PRD-" + System.currentTimeMillis());
        }
        if (prod.getCreatedAt() == null || prod.getCreatedAt().isBlank()) {
            prod.setCreatedAt(LocalDate.now().toString());
        }
        if (prod.getStatus() == null || prod.getStatus().isBlank()) {
            prod.setStatus("Active");
        }
        return productRepo.save(prod);
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable String id, @RequestBody Product prod) {
        if (!productRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        prod.setId(id);
        return ResponseEntity.ok(productRepo.save(prod));
    }

    @PatchMapping("/products/{id}/status")
    public ResponseEntity<?> toggleProductStatus(@PathVariable String id) {
        return productRepo.findById(id).map(p -> {
            p.setStatus("Active".equals(p.getStatus()) ? "Inactive" : "Active");
            return ResponseEntity.ok(productRepo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable String id) {
        productRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }

    // ---------------- PROJECTS ----------------
    @PostMapping("/projects")
    public Project createProject(@RequestBody Project prj) {
        if (prj.getId() == null || prj.getId().isBlank()) {
            prj.setId("PRJ-" + System.currentTimeMillis());
        }
        if (prj.getDisplayOrder() <= 0) {
            prj.setDisplayOrder((int) projectRepo.count() + 1);
        }
        return projectRepo.save(prj);
    }

    @PutMapping("/projects/{id}")
    public ResponseEntity<?> updateProject(@PathVariable String id, @RequestBody Project prj) {
        if (!projectRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        prj.setId(id);
        return ResponseEntity.ok(projectRepo.save(prj));
    }

    @PatchMapping("/projects/{id}/status")
    public ResponseEntity<?> updateProjectStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        return projectRepo.findById(id).map(p -> {
            String nextStatus = body.get("status");
            if (nextStatus != null && !nextStatus.isBlank()) {
                p.setStatus(nextStatus);
            }
            return ResponseEntity.ok(projectRepo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/projects/{id}/featured")
    public ResponseEntity<?> toggleProjectFeatured(@PathVariable String id) {
        return projectRepo.findById(id).map(p -> {
            p.setFeatured(!p.isFeatured());
            return ResponseEntity.ok(projectRepo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/projects/{id}/published")
    public ResponseEntity<?> toggleProjectPublished(@PathVariable String id) {
        return projectRepo.findById(id).map(p -> {
            p.setPublished(!p.isPublished());
            return ResponseEntity.ok(projectRepo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/projects/{id}/reorder")
    public ResponseEntity<?> moveProjectOrder(@PathVariable String id, @RequestBody Map<String, Integer> body) {
        int delta = body.getOrDefault("delta", 0);
        List<Project> sorted = new ArrayList<>(projectRepo.findAll());
        sorted.sort(Comparator.comparingInt(Project::getDisplayOrder));
        int idx = -1;
        for (int i = 0; i < sorted.size(); i++) {
            if (id.equals(sorted.get(i).getId())) {
                idx = i;
                break;
            }
        }
        int target = idx + delta;
        if (idx < 0 || target < 0 || target >= sorted.size()) {
            return ResponseEntity.ok(sorted);
        }
        Collections.swap(sorted, idx, target);
        for (int i = 0; i < sorted.size(); i++) {
            sorted.get(i).setDisplayOrder(i + 1);
        }
        return ResponseEntity.ok(projectRepo.saveAll(sorted));
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<?> deleteProject(@PathVariable String id) {
        projectRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }

    // ---------------- CATEGORIES ----------------
    @PutMapping("/categories")
    public ResponseEntity<?> updateCategories(@RequestBody Map<String, Map<String, List<String>>> body) {
        CompanySettings s = settingsRepo.findById("DEFAULT").orElseGet(CompanySettings::new);
        if (body.containsKey("productCategories")) {
            s.setProductCategories(body.get("productCategories"));
        }
        if (body.containsKey("projectCategories")) {
            s.setProjectCategories(body.get("projectCategories"));
        }
        settingsRepo.save(s);
        return ResponseEntity.ok(Map.of(
                "productCategories", s.getProductCategories(),
                "projectCategories", s.getProjectCategories()
        ));
    }

    // ---------------- CUSTOMERS ----------------
    @PostMapping("/customers")
    public ResponseEntity<?> createCustomer(@RequestBody Customer cust) {
        String normMob = cust.getMobile() != null ? cust.getMobile().replaceAll("\\D", "") : "";
        boolean duplicate = customerRepo.findAll().stream()
                .anyMatch(c -> c.getMobile() != null && c.getMobile().replaceAll("\\D", "").equals(normMob) && !normMob.isEmpty());
        if (duplicate) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "A customer with this mobile number already exists."));
        }
        if (cust.getId() == null || cust.getId().isBlank()) {
            int maxNum = customerRepo.findAll().stream()
                    .mapToInt(c -> {
                        try {
                            return Integer.parseInt(c.getId().replace("CUST-", ""));
                        } catch (Exception e) {
                            return 0;
                        }
                    }).max().orElse(0);
            cust.setId(String.format("CUST-%04d", maxNum + 1));
        }
        if (cust.getRegistrationDate() == null || cust.getRegistrationDate().isBlank()) {
            cust.setRegistrationDate(LocalDate.now().toString());
        }
        if (cust.getStatus() == null || cust.getStatus().isBlank()) {
            cust.setStatus("Active");
        }
        return ResponseEntity.ok(customerRepo.save(cust));
    }

    @PutMapping("/customers/{id}")
    public ResponseEntity<?> updateCustomer(@PathVariable String id, @RequestBody Customer cust) {
        Optional<Customer> existing = customerRepo.findById(id);
        if (existing.isEmpty()) return ResponseEntity.notFound().build();

        String normMob = cust.getMobile() != null ? cust.getMobile().replaceAll("\\D", "") : "";
        boolean duplicate = customerRepo.findAll().stream()
                .anyMatch(c -> !id.equals(c.getId()) && c.getMobile() != null
                        && c.getMobile().replaceAll("\\D", "").equals(normMob) && !normMob.isEmpty());
        if (duplicate) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Another customer with this mobile number already exists."));
        }

        cust.setId(id);
        if (cust.getNotes() == null) {
            cust.setNotes(existing.get().getNotes());
        }
        return ResponseEntity.ok(customerRepo.save(cust));
    }

    @PostMapping("/customers/{id}/notes")
    public ResponseEntity<?> addCustomerNote(@PathVariable String id, @RequestBody Map<String, String> body) {
        return customerRepo.findById(id).map(c -> {
            String text = body.getOrDefault("text", "").trim();
            if (text.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Note text is required."));
            }
            Customer.CustomerNote note = new Customer.CustomerNote(
                    "N-" + System.currentTimeMillis(),
                    LocalDate.now().toString(),
                    body.getOrDefault("author", "Owner"),
                    text
            );
            List<Customer.CustomerNote> list = new ArrayList<>(c.getNotes() != null ? c.getNotes() : List.of());
            list.add(0, note);
            c.setNotes(list);
            return ResponseEntity.ok(customerRepo.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/customers/{id}")
    public ResponseEntity<?> deleteCustomer(@PathVariable String id) {
        customerRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }

    // ---------------- QUOTATIONS ----------------
    @PostMapping("/quotations")
    public Quotation saveNewQuotation(@RequestBody Quotation q) {
        if (q.getId() == null || q.getId().isBlank()) {
            long num = quotationRepo.count() + 1;
            String qNum = String.format("QT-2026-%03d", num);
            while (quotationRepo.existsById(qNum)) {
                num++;
                qNum = String.format("QT-2026-%03d", num);
            }
            q.setId(qNum);
            if (q.getQuotationNumber() == null || q.getQuotationNumber().isBlank()) {
                q.setQuotationNumber(qNum);
            }
        }
        if (q.getDate() == null || q.getDate().isBlank()) {
            q.setDate(LocalDate.now().toString());
        }
        return quotationRepo.save(q);
    }

    @PutMapping("/quotations/{id}")
    public ResponseEntity<?> updateQuotation(@PathVariable String id, @RequestBody Quotation q) {
        q.setId(id);
        if (q.getQuotationNumber() == null || q.getQuotationNumber().isBlank()) {
            q.setQuotationNumber(id);
        }
        return ResponseEntity.ok(quotationRepo.save(q));
    }

    @DeleteMapping("/quotations/{id}")
    public ResponseEntity<?> deleteDraftQuotation(@PathVariable String id) {
        Optional<Quotation> qOpt = quotationRepo.findById(id);
        if (qOpt.isPresent() && !"Draft".equals(qOpt.get().getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only Draft quotations can be deleted."));
        }
        quotationRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }

    @PostMapping("/quotations/{id}/convert")
    public ResponseEntity<?> convertQuotationToInvoice(@PathVariable String id) {
        Optional<Quotation> qOpt = quotationRepo.findById(id);
        if (qOpt.isEmpty()) return ResponseEntity.notFound().build();
        Quotation q = qOpt.get();

        if (q.getInvoiceId() != null && !q.getInvoiceId().isBlank() && invoiceRepo.existsById(q.getInvoiceId())) {
            return ResponseEntity.ok(Map.of("quotation", q, "invoice", invoiceRepo.findById(q.getInvoiceId()).orElse(null)));
        }

        long num = invoiceRepo.count() + 1;
        String invId = String.format("INV-2026-%03d", num);
        while (invoiceRepo.existsById(invId)) {
            num++;
            invId = String.format("INV-2026-%03d", num);
        }

        Invoice inv = new Invoice();
        inv.setId(invId);
        inv.setInvoiceNumber(invId);
        inv.setQuotationId(q.getId());
        inv.setCustomerId(q.getCustomerId());
        inv.setDate(LocalDate.now().toString());
        inv.setItems(q.getItems() != null ? new ArrayList<>(q.getItems()) : new ArrayList<>());
        inv.setLabourCharges(q.getLabourCharges());
        inv.setInstallationCharges(q.getInstallationCharges());
        inv.setTransportationCharges(q.getTransportationCharges());
        inv.setOtherCharges(q.getOtherCharges());
        inv.setDiscount(q.getDiscount());
        inv.setGstPercent(q.getGstPercent());
        invoiceRepo.save(inv);

        q.setStatus("Converted to Invoice");
        q.setInvoiceId(invId);
        quotationRepo.save(q);

        return ResponseEntity.ok(Map.of("quotation", q, "invoice", inv));
    }

    // ---------------- INVOICES ----------------
    @PutMapping("/invoices/{id}")
    public ResponseEntity<?> updateInvoice(@PathVariable String id, @RequestBody Invoice inv) {
        Optional<Invoice> existing = invoiceRepo.findById(id);
        if (existing.isEmpty()) return ResponseEntity.notFound().build();
        inv.setId(id);
        if (inv.getInvoiceNumber() == null || inv.getInvoiceNumber().isBlank()) {
            inv.setInvoiceNumber(existing.get().getInvoiceNumber());
        }
        return ResponseEntity.ok(invoiceRepo.save(inv));
    }

    // ---------------- PAYMENTS ----------------
    @PostMapping("/payments")
    public ResponseEntity<?> recordPayment(@RequestBody Payment pay) {
        if (pay.getInvoiceId() == null || pay.getInvoiceId().isBlank() || pay.getAmount() <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Valid invoiceId and positive amount are required."));
        }
        if (pay.getId() == null || pay.getId().isBlank()) {
            pay.setId("PAY-" + (1000 + paymentRepo.count() + 1));
        }
        if (pay.getDate() == null || pay.getDate().isBlank()) {
            pay.setDate(LocalDate.now().toString());
        }
        return ResponseEntity.ok(paymentRepo.save(pay));
    }

    // ---------------- SETTINGS ----------------
    @PutMapping("/settings")
    public ResponseEntity<?> updateSettings(@RequestBody Map<String, Object> body) {
        CompanySettings s = settingsRepo.findById("DEFAULT").orElseGet(CompanySettings::new);
        if (body.containsKey("companyName")) s.setCompanyName(String.valueOf(body.get("companyName")));
        if (body.containsKey("tagline")) s.setTagline(String.valueOf(body.get("tagline")));
        if (body.containsKey("address")) s.setAddress(String.valueOf(body.get("address")));
        if (body.containsKey("phone")) s.setPhone(String.valueOf(body.get("phone")));
        if (body.containsKey("whatsapp")) s.setWhatsapp(String.valueOf(body.get("whatsapp")));
        if (body.containsKey("email")) s.setEmail(String.valueOf(body.get("email")));
        if (body.containsKey("gstin")) s.setGstin(String.valueOf(body.get("gstin")));
        if (body.containsKey("businessHours")) s.setBusinessHours(String.valueOf(body.get("businessHours")));
        if (body.containsKey("upiId")) s.setUpiId(String.valueOf(body.get("upiId")));
        if (body.containsKey("bankDetails")) s.setBankDetails(String.valueOf(body.get("bankDetails")));
        if (body.containsKey("terms")) s.setTerms(String.valueOf(body.get("terms")));
        if (body.containsKey("currentRole")) s.setCurrentRole(String.valueOf(body.get("currentRole")));
        if (body.containsKey("defaultGstPercent")) s.setDefaultGstPercent(toDouble(body.get("defaultGstPercent"), s.getDefaultGstPercent()));
        if (body.containsKey("defaultLabourCharge")) s.setDefaultLabourCharge(toDouble(body.get("defaultLabourCharge"), s.getDefaultLabourCharge()));
        if (body.containsKey("defaultInstallationCharge")) s.setDefaultInstallationCharge(toDouble(body.get("defaultInstallationCharge"), s.getDefaultInstallationCharge()));
        if (body.containsKey("defaultTransportCharge")) s.setDefaultTransportCharge(toDouble(body.get("defaultTransportCharge"), s.getDefaultTransportCharge()));

        if (body.containsKey("adminMobile") && body.containsKey("adminEmail")) {
            CompanySettings.AdminCredentials creds = s.getAdminCredentials();
            if (creds == null) creds = new CompanySettings.AdminCredentials();
            creds.setMobile(String.valueOf(body.get("adminMobile")));
            creds.setEmail(String.valueOf(body.get("adminEmail")));
            Object newPwd = body.get("adminPassword");
            if (newPwd != null && !String.valueOf(newPwd).isBlank()) {
                creds.setPassword(String.valueOf(newPwd));
            }
            s.setAdminCredentials(creds);
        }

        settingsRepo.save(s);
        Map<String, Object> safeSettings = new LinkedHashMap<>(s.toPublicView());
        safeSettings.put("currentRole", s.getCurrentRole());
        if (s.getAdminCredentials() != null) {
            safeSettings.put("adminMobile", s.getAdminCredentials().getMobile());
            safeSettings.put("adminEmail", s.getAdminCredentials().getEmail());
        }
        return ResponseEntity.ok(safeSettings);
    }

    @PostMapping("/reset-demo")
    public ResponseEntity<?> resetDemo() {
        dataSeeder.seedDemoData(true);
        return ResponseEntity.ok(getAdminBootstrap());
    }

    private double toDouble(Object v, double fallback) {
        if (v == null) return fallback;
        try {
            return Double.parseDouble(String.valueOf(v));
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
