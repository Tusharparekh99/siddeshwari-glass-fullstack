package com.siddeshwari.glass.repository;

import com.siddeshwari.glass.model.Product;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ProductRepository extends MongoRepository<Product, String> {
    List<Product> findByStatus(String status);
}
