package com.siddeshwari.glass.service.impl;

import com.siddeshwari.glass.dto.CustomerDto;
import com.siddeshwari.glass.exception.BadRequestException;
import com.siddeshwari.glass.exception.DuplicateResourceException;
import com.siddeshwari.glass.exception.ResourceNotFoundException;
import com.siddeshwari.glass.model.Customer;
import com.siddeshwari.glass.repository.CustomerRepository;
import com.siddeshwari.glass.repository.EnquiryRepository;
import com.siddeshwari.glass.service.CrmService;
import com.siddeshwari.glass.service.mapper.DtoMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class CrmServiceImpl implements CrmService {

    private final CustomerRepository customerRepo;
    private final EnquiryRepository enquiryRepo;

    public CrmServiceImpl(CustomerRepository customerRepo, EnquiryRepository enquiryRepo) {
        this.customerRepo = customerRepo;
        this.enquiryRepo = enquiryRepo;
    }

    @Override
    public List<CustomerDto> getAllCustomers() {
        return customerRepo.findAll().stream().map(DtoMapper::toCustomerDto).toList();
    }

    @Override
    public CustomerDto createCustomer(CustomerDto request) {
        String normMob = normalizeDigits(request.getMobile());
        boolean duplicate = !normMob.isEmpty() && customerRepo.findAll().stream()
                .anyMatch(c -> normalizeDigits(c.getMobile()).equals(normMob));
        if (duplicate) {
            throw new DuplicateResourceException("A customer with this mobile number already exists.");
        }

        Customer entity = DtoMapper.toCustomerEntity(request);
        if (entity.getId() == null || entity.getId().isBlank()) {
            int maxNum = customerRepo.findAll().stream()
                    .mapToInt(c -> {
                        try {
                            return Integer.parseInt(c.getId().replace("CUST-", ""));
                        } catch (Exception e) {
                            return 0;
                        }
                    }).max().orElse(0);
            entity.setId(String.format("CUST-%04d", maxNum + 1));
        }
        if (entity.getRegistrationDate() == null || entity.getRegistrationDate().isBlank()) {
            entity.setRegistrationDate(LocalDate.now().toString());
        }
        if (entity.getStatus() == null || entity.getStatus().isBlank()) {
            entity.setStatus("Active");
        }
        return DtoMapper.toCustomerDto(customerRepo.save(entity));
    }

    @Override
    public CustomerDto updateCustomer(String id, CustomerDto request) {
        Customer existing = customerRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));

        String normMob = normalizeDigits(request.getMobile());
        boolean duplicate = !normMob.isEmpty() && customerRepo.findAll().stream()
                .anyMatch(c -> !id.equals(c.getId()) && normalizeDigits(c.getMobile()).equals(normMob));
        if (duplicate) {
            throw new DuplicateResourceException("Another customer with this mobile number already exists.");
        }

        Customer entity = DtoMapper.toCustomerEntity(request);
        entity.setId(id);
        if (entity.getNotes() == null || entity.getNotes().isEmpty()) {
            entity.setNotes(existing.getNotes());
        }
        return DtoMapper.toCustomerDto(customerRepo.save(entity));
    }

    @Override
    public CustomerDto addCustomerNote(String customerId, String text, String author) {
        if (text == null || text.isBlank()) {
            throw new BadRequestException("Note text is required.");
        }
        Customer c = customerRepo.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + customerId));
        Customer.CustomerNote note = new Customer.CustomerNote(
                "N-" + System.currentTimeMillis(),
                LocalDate.now().toString(),
                (author != null && !author.isBlank()) ? author : "Owner",
                text.trim()
        );
        List<Customer.CustomerNote> list = new ArrayList<>(c.getNotes() != null ? c.getNotes() : List.of());
        list.add(0, note);
        c.setNotes(list);
        return DtoMapper.toCustomerDto(customerRepo.save(c));
    }

    @Override
    public void deleteCustomer(String id) {
        customerRepo.deleteById(id);
    }

    @Override
    public void deleteEnquiry(String id) {
        enquiryRepo.deleteById(id);
    }

    private String normalizeDigits(String raw) {
        return raw == null ? "" : raw.replaceAll("\\D", "");
    }
}
