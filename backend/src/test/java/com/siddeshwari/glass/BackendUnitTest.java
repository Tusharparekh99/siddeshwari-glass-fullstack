package com.siddeshwari.glass;

import com.siddeshwari.glass.dto.EnquiryDto;
import com.siddeshwari.glass.dto.ForgotPasswordRequestDto;
import com.siddeshwari.glass.dto.LoginRequestDto;
import com.siddeshwari.glass.dto.LoginResponseDto;
import com.siddeshwari.glass.dto.ProjectDto;
import com.siddeshwari.glass.dto.UpdateAdminCredentialsDto;
import com.siddeshwari.glass.exception.BadRequestException;
import com.siddeshwari.glass.exception.DuplicateResourceException;
import com.siddeshwari.glass.model.AdminUser;
import com.siddeshwari.glass.model.Enquiry;
import com.siddeshwari.glass.model.Project;
import com.siddeshwari.glass.repository.AdminUserRepository;
import com.siddeshwari.glass.repository.CompanySettingsRepository;
import com.siddeshwari.glass.repository.EnquiryRepository;
import com.siddeshwari.glass.repository.PasswordResetTokenRepository;
import com.siddeshwari.glass.repository.ProductRepository;
import com.siddeshwari.glass.repository.ProjectRepository;
import com.siddeshwari.glass.security.TokenService;
import com.siddeshwari.glass.service.EmailService;
import com.siddeshwari.glass.service.impl.AuthServiceImpl;
import com.siddeshwari.glass.service.impl.PublicPortalServiceImpl;
import com.siddeshwari.glass.service.mapper.DtoMapper;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class BackendUnitTest {

    @Test
    void tokenServiceIssuesAndExtractsAdminId() {
        TokenService service = new TokenService("test-secret-key-2026", 1);
        String token = service.issueToken("ADM-01", "tusharparekh222@gmail.com");
        assertNotNull(token);
        assertTrue(service.validateToken(token));
        assertEquals("ADM-01", service.extractAdminId(token));
        assertNull(service.extractAdminId(token + "tampered"));
    }

    @Test
    void publicProjectDtoStripsPrivateCustomerId() {
        Project p = new Project();
        p.setId("PRJ-001");
        p.setName("Office Partition");
        p.setCustomerId("CUST-0002");
        p.setImages(List.of("assets/images/project-office-partition.jpg"));
        p.setPublished(true);

        ProjectDto pub = DtoMapper.toProjectDto(p, false);
        assertEquals("PRJ-001", pub.getId());
        assertEquals("Office Partition", pub.getName());
        assertNull(pub.getCustomerId());
    }

    @Test
    void twoAdminLoginAndPerAdminCredentialIsolation() {
        AdminUserRepository adminRepo = Mockito.mock(AdminUserRepository.class);
        PasswordResetTokenRepository tokenRepo = Mockito.mock(PasswordResetTokenRepository.class);
        EmailService emailService = Mockito.mock(EmailService.class);
        TokenService tokenService = new TokenService("test-secret-key-2026", 1);
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        AdminUser a1 = new AdminUser();
        a1.setId("ADM-01");
        a1.setName("Tushar Parekh");
        a1.setMobile("9537272718");
        a1.setEmail("tusharparekh222@gmail.com");
        a1.setPasswordHash(encoder.encode("Tushar@4262"));

        AdminUser a2 = new AdminUser();
        a2.setId("ADM-02");
        a2.setName("Siddeshwari Admin");
        a2.setMobile("9723618807");
        a2.setEmail("siddheshwariglass23@gmail.com");
        a2.setPasswordHash(encoder.encode("Rushabh@8807"));

        when(adminRepo.findByMobile("9537272718")).thenReturn(Optional.of(a1));
        when(adminRepo.findByEmailIgnoreCase("siddheshwariglass23@gmail.com")).thenReturn(Optional.of(a2));
        when(adminRepo.findById("ADM-01")).thenReturn(Optional.of(a1));
        when(adminRepo.findByMobile("9723618807")).thenReturn(Optional.of(a2));

        AuthServiceImpl auth = new AuthServiceImpl(adminRepo, tokenRepo, tokenService, emailService);

        LoginRequestDto req1 = new LoginRequestDto();
        req1.setIdentifier("9537272718");
        req1.setPassword("Tushar@4262");
        LoginResponseDto res1 = auth.login(req1);
        assertEquals("ADM-01", res1.getAdmin().getId());

        LoginRequestDto req2 = new LoginRequestDto();
        req2.setIdentifier("siddheshwariglass23@gmail.com");
        req2.setPassword("Rushabh@8807");
        LoginResponseDto res2 = auth.login(req2);
        assertEquals("ADM-02", res2.getAdmin().getId());

        // Admin 1 cannot steal Admin 2's mobile number
        UpdateAdminCredentialsDto badUpdate = new UpdateAdminCredentialsDto();
        badUpdate.setMobile("9723618807");
        badUpdate.setEmail("tusharparekh222@gmail.com");
        assertThrows(DuplicateResourceException.class, () -> auth.updateOwnCredentials("ADM-01", badUpdate));

        // Forgot password requests OTP strictly for requested admin
        ForgotPasswordRequestDto fp = new ForgotPasswordRequestDto();
        fp.setIdentifier("siddheshwariglass23@gmail.com");
        when(tokenRepo.findByAdminIdAndUsedFalse("ADM-02")).thenReturn(List.of());
        auth.requestPasswordReset(fp);
        verify(emailService, times(1)).sendPasswordResetOtp(eq("siddheshwariglass23@gmail.com"), eq("Siddeshwari Admin"), anyString());
    }

    @Test
    void enquiryValidationRejectsLettersInMobileAndInvalidEmails() {
        CompanySettingsRepository settingsRepo = Mockito.mock(CompanySettingsRepository.class);
        ProductRepository productRepo = Mockito.mock(ProductRepository.class);
        ProjectRepository projectRepo = Mockito.mock(ProjectRepository.class);
        EnquiryRepository enquiryRepo = Mockito.mock(EnquiryRepository.class);
        EmailService emailService = Mockito.mock(EmailService.class);
        when(enquiryRepo.save(any(Enquiry.class))).thenAnswer(inv -> inv.getArgument(0));
        when(settingsRepo.findById("DEFAULT")).thenReturn(Optional.empty());

        PublicPortalServiceImpl service = new PublicPortalServiceImpl(
                settingsRepo, productRepo, projectRepo, enquiryRepo, emailService
        );

        EnquiryDto badMobile = new EnquiryDto();
        badMobile.setName("Rohan Patel");
        badMobile.setMobile("98765abc10");
        badMobile.setEmail("rohan@gmail.com");
        badMobile.setSubject("Shower Partition");
        badMobile.setMessage("Need 10mm toughened glass quote.");
        assertThrows(BadRequestException.class, () -> service.submitEnquiry(badMobile));

        EnquiryDto typoEmail = new EnquiryDto();
        typoEmail.setName("Rohan Patel");
        typoEmail.setMobile("9876543210");
        typoEmail.setEmail("rohan@gamil.com");
        typoEmail.setSubject("Shower Partition");
        typoEmail.setMessage("Need 10mm toughened glass quote.");
        assertThrows(BadRequestException.class, () -> service.submitEnquiry(typoEmail));

        EnquiryDto validYmail = new EnquiryDto();
        validYmail.setName("Rohan Patel");
        validYmail.setMobile("+91 98765 43210");
        validYmail.setEmail("rohan@ymail.com");
        validYmail.setSubject("Shower Partition");
        validYmail.setMessage("Need 10mm toughened glass quote.");
        EnquiryDto saved = service.submitEnquiry(validYmail);
        assertEquals("rohan@ymail.com", saved.getEmail());
        assertEquals("+91 98765 43210", saved.getMobile());
    }
}
