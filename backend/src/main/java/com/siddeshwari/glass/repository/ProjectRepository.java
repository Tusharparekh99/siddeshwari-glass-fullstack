package com.siddeshwari.glass.repository;

import com.siddeshwari.glass.model.Project;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ProjectRepository extends MongoRepository<Project, String> {
    List<Project> findByPublishedTrueOrderByDisplayOrderAsc();
}
