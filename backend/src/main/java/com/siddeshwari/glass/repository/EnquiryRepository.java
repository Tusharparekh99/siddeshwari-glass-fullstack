package com.siddeshwari.glass.repository;

import com.siddeshwari.glass.model.Enquiry;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface EnquiryRepository extends MongoRepository<Enquiry, String> {
}
