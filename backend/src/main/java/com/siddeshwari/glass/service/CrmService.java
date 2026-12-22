package com.siddeshwari.glass.service;

import com.siddeshwari.glass.dto.CustomerDto;

import java.util.List;

public interface CrmService {
    List<CustomerDto> getAllCustomers();
    CustomerDto createCustomer(CustomerDto request);
    CustomerDto updateCustomer(String id, CustomerDto request);
    CustomerDto addCustomerNote(String customerId, String text, String author);
    void deleteCustomer(String id);
    void deleteEnquiry(String id);
}
