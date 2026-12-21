package com.siddeshwari.glass.service.impl;

import com.siddeshwari.glass.dto.ProjectDto;
import com.siddeshwari.glass.exception.ResourceNotFoundException;
import com.siddeshwari.glass.model.Project;
import com.siddeshwari.glass.repository.ProjectRepository;
import com.siddeshwari.glass.service.ProjectService;
import com.siddeshwari.glass.service.mapper.DtoMapper;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

@Service
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepo;

    public ProjectServiceImpl(ProjectRepository projectRepo) {
        this.projectRepo = projectRepo;
    }

    @Override
    public List<ProjectDto> getAllProjectsSorted() {
        return projectRepo.findAll().stream()
                .sorted(Comparator.comparingInt(Project::getDisplayOrder))
                .map(p -> DtoMapper.toProjectDto(p, true))
                .toList();
    }

    @Override
    public ProjectDto createProject(ProjectDto request) {
        Project entity = DtoMapper.toProjectEntity(request);
        if (entity.getId() == null || entity.getId().isBlank()) {
            entity.setId("PRJ-" + System.currentTimeMillis());
        }
        if (entity.getDisplayOrder() <= 0) {
            entity.setDisplayOrder((int) projectRepo.count() + 1);
        }
        return DtoMapper.toProjectDto(projectRepo.save(entity), true);
    }

    @Override
    public ProjectDto updateProject(String id, ProjectDto request) {
        if (!projectRepo.existsById(id)) {
            throw new ResourceNotFoundException("Project not found: " + id);
        }
        Project entity = DtoMapper.toProjectEntity(request);
        entity.setId(id);
        return DtoMapper.toProjectDto(projectRepo.save(entity), true);
    }

    @Override
    public ProjectDto updateProjectStatus(String id, String status) {
        Project p = projectRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + id));
        if (status != null && !status.isBlank()) {
            p.setStatus(status);
        }
        return DtoMapper.toProjectDto(projectRepo.save(p), true);
    }

    @Override
    public ProjectDto toggleFeatured(String id) {
        Project p = projectRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + id));
        p.setFeatured(!p.isFeatured());
        return DtoMapper.toProjectDto(projectRepo.save(p), true);
    }

    @Override
    public ProjectDto togglePublished(String id) {
        Project p = projectRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + id));
        p.setPublished(!p.isPublished());
        return DtoMapper.toProjectDto(projectRepo.save(p), true);
    }

    @Override
    public List<ProjectDto> reorderProject(String id, int delta) {
        List<Project> sorted = new ArrayList<>(projectRepo.findAll());
        sorted.sort(Comparator.comparingInt(Project::getDisplayOrder));
        int idx = -1;
        for (int i = 0; i < sorted.size(); i++) {
            if (id.equals(sorted.get(i).getId())) {
                idx = i;
                break;
            }
        }
        int target = idx + delta;
        if (idx >= 0 && target >= 0 && target < sorted.size()) {
            Collections.swap(sorted, idx, target);
            for (int i = 0; i < sorted.size(); i++) {
                sorted.get(i).setDisplayOrder(i + 1);
            }
            projectRepo.saveAll(sorted);
        }
        return sorted.stream().map(p -> DtoMapper.toProjectDto(p, true)).toList();
    }

    @Override
    public void deleteProject(String id) {
        projectRepo.deleteById(id);
    }
}
