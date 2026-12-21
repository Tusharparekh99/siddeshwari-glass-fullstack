package com.siddeshwari.glass.service;

import com.siddeshwari.glass.dto.BootstrapResponseDto;
import com.siddeshwari.glass.dto.EnquiryDto;

public interface PublicPortalService {
    BootstrapResponseDto getPublicBootstrap();
    EnquiryDto submitEnquiry(EnquiryDto request);
}
