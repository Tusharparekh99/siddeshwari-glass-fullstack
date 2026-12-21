package com.siddeshwari.glass.repository;

import com.siddeshwari.glass.model.SystemState;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SystemStateRepository extends MongoRepository<SystemState, String> {
}
