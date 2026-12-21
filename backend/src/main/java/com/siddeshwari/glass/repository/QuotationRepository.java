package com.siddeshwari.glass.repository;

import com.siddeshwari.glass.model.Quotation;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface QuotationRepository extends MongoRepository<Quotation, String> {
}
