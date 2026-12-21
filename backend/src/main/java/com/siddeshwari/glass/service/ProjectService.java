package com.siddeshwari.glass.service;

import com.siddeshwari.glass.dto.ProjectDto;

import java.util.List;

public interface ProjectService {
    List<ProjectDto> getAllProjectsSorted();
    ProjectDto createProject(ProjectDto request);
    ProjectDto updateProject(String id, ProjectDto request);
    ProjectDto updateProjectStatus(String id, String status);
    ProjectDto toggleFeatured(String id);
    ProjectDto togglePublished(String id);
    List<ProjectDto> reorderProject(String id, int delta);
    void deleteProject(String id);
}
