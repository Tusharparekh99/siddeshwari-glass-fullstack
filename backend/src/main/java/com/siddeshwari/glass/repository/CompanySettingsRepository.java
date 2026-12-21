package com.siddeshwari.glass.repository;

import com.siddeshwari.glass.model.CompanySettings;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface CompanySettingsRepository extends MongoRepository<CompanySettings, String> {
}
