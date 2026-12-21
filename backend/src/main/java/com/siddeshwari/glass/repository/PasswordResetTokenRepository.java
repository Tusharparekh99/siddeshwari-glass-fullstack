package com.siddeshwari.glass.repository;

import com.siddeshwari.glass.model.PasswordResetToken;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PasswordResetTokenRepository extends MongoRepository<PasswordResetToken, String> {
    List<PasswordResetToken> findByAdminIdAndUsedFalse(String adminId);
}
