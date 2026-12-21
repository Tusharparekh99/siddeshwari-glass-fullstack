package com.siddeshwari.glass.repository;

import com.siddeshwari.glass.model.AdminUser;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface AdminUserRepository extends MongoRepository<AdminUser, String> {
    Optional<AdminUser> findByEmailIgnoreCase(String email);
    Optional<AdminUser> findByMobile(String mobile);
}
