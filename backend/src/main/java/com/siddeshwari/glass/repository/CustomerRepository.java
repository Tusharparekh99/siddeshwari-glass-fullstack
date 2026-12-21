package com.siddeshwari.glass.repository;

import com.siddeshwari.glass.model.Customer;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CustomerRepository extends MongoRepository<Customer, String> {
}
