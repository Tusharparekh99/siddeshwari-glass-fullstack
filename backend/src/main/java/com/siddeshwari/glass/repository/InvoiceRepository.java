package com.siddeshwari.glass.repository;

import com.siddeshwari.glass.model.Invoice;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface InvoiceRepository extends MongoRepository<Invoice, String> {
}
