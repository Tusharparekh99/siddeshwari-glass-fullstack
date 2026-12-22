package com.siddeshwari.glass.service.impl;

import com.siddeshwari.glass.dto.BootstrapResponseDto;
import com.siddeshwari.glass.dto.EnquiryDto;
import com.siddeshwari.glass.exception.BadRequestException;
import com.siddeshwari.glass.model.CompanySettings;
import com.siddeshwari.glass.model.Enquiry;
import com.siddeshwari.glass.repository.CompanySettingsRepository;
import com.siddeshwari.glass.repository.EnquiryRepository;
import com.siddeshwari.glass.repository.ProductRepository;
import com.siddeshwari.glass.repository.ProjectRepository;
import com.siddeshwari.glass.service.EmailService;
import com.siddeshwari.glass.service.PublicPortalService;
import com.siddeshwari.glass.service.mapper.DtoMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.regex.Pattern;

@Service
public class PublicPortalServiceImpl implements PublicPortalService {

    private static final Pattern HAS_LETTER_PATTERN = Pattern.compile(".*\\p{L}.*");
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\\.)+[A-Za-z]{2,12}$"
    );
    private static final Map<String, String> EMAIL_TYPO_DOMAINS = Map.ofEntries(
            Map.entry("gamil.com", "gmail.com"),
            Map.entry("gmial.com", "gmail.com"),
            Map.entry("gmal.com", "gmail.com"),
            Map.entry("gmai.com", "gmail.com"),
            Map.entry("gmail.cm", "gmail.com"),
            Map.entry("gmail.co", "gmail.com"),
            Map.entry("gmail.con", "gmail.com"),
            Map.entry("yaho.com", "yahoo.com"),
            Map.entry("yahooo.com", "yahoo.com"),
            Map.entry("yhoo.com", "yahoo.com"),
            Map.entry("yahoo.cm", "yahoo.com"),
            Map.entry("yahoo.con", "yahoo.com"),
            Map.entry("ymil.com", "ymail.com"),
            Map.entry("ymail.cm", "ymail.com"),
            Map.entry("ymail.con", "ymail.com"),
            Map.entry("ymail.co", "ymail.com"),
            Map.entry("hotmal.com", "hotmail.com"),
            Map.entry("hotnail.com", "hotmail.com"),
            Map.entry("outlok.com", "outlook.com"),
            Map.entry("outllok.com", "outlook.com")
    );

    private final CompanySettingsRepository settingsRepo;
    private final ProductRepository productRepo;
    private final ProjectRepository projectRepo;
    private final EnquiryRepository enquiryRepo;
    private final EmailService emailService;

    public PublicPortalServiceImpl(
            CompanySettingsRepository settingsRepo,
            ProductRepository productRepo,
            ProjectRepository projectRepo,
            EnquiryRepository enquiryRepo,
            EmailService emailService
    ) {
        this.settingsRepo = settingsRepo;
        this.productRepo = productRepo;
        this.projectRepo = projectRepo;
        this.enquiryRepo = enquiryRepo;
        this.emailService = emailService;
    }

    @Override
    public BootstrapResponseDto getPublicBootstrap() {
        CompanySettings settings = settingsRepo.findById("DEFAULT").orElseGet(CompanySettings::new);
        BootstrapResponseDto res = new BootstrapResponseDto();
        res.setSettings(DtoMapper.toSettingsDto(settings));
        res.setProductCategories(settings.getProductCategories());
        res.setProjectCategories(settings.getProjectCategories());
        res.setProducts(productRepo.findByStatus("Active").stream().map(DtoMapper::toProductDto).toList());
        res.setProjects(projectRepo.findByPublishedTrueOrderByDisplayOrderAsc().stream()
                .map(p -> DtoMapper.toProjectDto(p, false))
                .toList());
        return res;
    }

    @Override
    public EnquiryDto submitEnquiry(EnquiryDto request) {
        String mobile = request.getMobile() != null ? request.getMobile().trim() : "";
        if (mobile.isEmpty() || HAS_LETTER_PATTERN.matcher(mobile).matches()) {
            throw new BadRequestException("Mobile number must not contain any alphabets (letters). Enter digits only.");
        }
        String digits = mobile.replaceAll("\\D", "");
        if (digits.length() < 10 || digits.length() > 15 || digits.matches("^0+$")) {
            throw new BadRequestException("Enter a valid 10 to 15 digit mobile number.");
        }

        String email = request.getEmail() != null ? request.getEmail().trim() : "";
        if (email.isEmpty() || email.contains("..") || !EMAIL_PATTERN.matcher(email).matches()) {
            throw new BadRequestException("Enter a valid email address (e.g. name@gmail.com, @yahoo.com, @ymail.com).");
        }
        String domain = email.substring(email.indexOf('@') + 1).toLowerCase();
        String suggestedDomain = EMAIL_TYPO_DOMAINS.get(domain);
        if (suggestedDomain != null) {
            throw new BadRequestException("Invalid email domain '@" + domain + "'. Did you mean '@" + suggestedDomain + "'?");
        }

        Enquiry e = new Enquiry();
        e.setId("ENQ-" + System.currentTimeMillis());
        e.setName(request.getName().trim());
        e.setMobile(mobile);
        e.setEmail(email);
        e.setSubject(request.getSubject() != null ? request.getSubject().trim() : "");
        e.setMessage(request.getMessage().trim());
        e.setDate(LocalDate.now().toString());
        Enquiry saved = enquiryRepo.save(e);
        CompanySettings settings = settingsRepo.findById("DEFAULT").orElse(null);
        CompletableFuture.runAsync(() -> emailService.sendEnquiryNotification(settings, saved));
        return DtoMapper.toEnquiryDto(saved);
    }
}
