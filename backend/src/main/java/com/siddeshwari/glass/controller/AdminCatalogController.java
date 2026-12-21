package com.siddeshwari.glass.controller;

import com.siddeshwari.glass.dto.ProductDto;
import com.siddeshwari.glass.dto.ProjectDto;
import com.siddeshwari.glass.service.ProductService;
import com.siddeshwari.glass.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {

    private final ProductService productService;
    private final ProjectService projectService;

    public AdminCatalogController(ProductService productService, ProjectService projectService) {
        this.productService = productService;
        this.projectService = projectService;
    }

    @PostMapping("/products")
    public ResponseEntity<ProductDto> createProduct(@Valid @RequestBody ProductDto request) {
        return ResponseEntity.ok(productService.createProduct(request));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ProductDto> updateProduct(@PathVariable String id, @Valid @RequestBody ProductDto request) {
        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    @PatchMapping("/products/{id}/status")
    public ResponseEntity<ProductDto> toggleProductStatus(@PathVariable String id) {
        return ResponseEntity.ok(productService.toggleProductStatus(id));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Map<String, String>> deleteProduct(@PathVariable String id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }

    @PostMapping("/projects")
    public ResponseEntity<ProjectDto> createProject(@Valid @RequestBody ProjectDto request) {
        return ResponseEntity.ok(projectService.createProject(request));
    }

    @PutMapping("/projects/{id}")
    public ResponseEntity<ProjectDto> updateProject(@PathVariable String id, @Valid @RequestBody ProjectDto request) {
        return ResponseEntity.ok(projectService.updateProject(id, request));
    }

    @PatchMapping("/projects/{id}/status")
    public ResponseEntity<ProjectDto> updateProjectStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(projectService.updateProjectStatus(id, body.get("status")));
    }

    @PatchMapping("/projects/{id}/featured")
    public ResponseEntity<ProjectDto> toggleProjectFeatured(@PathVariable String id) {
        return ResponseEntity.ok(projectService.toggleFeatured(id));
    }

    @PatchMapping("/projects/{id}/published")
    public ResponseEntity<ProjectDto> toggleProjectPublished(@PathVariable String id) {
        return ResponseEntity.ok(projectService.togglePublished(id));
    }

    @PatchMapping("/projects/{id}/reorder")
    public ResponseEntity<List<ProjectDto>> moveProjectOrder(@PathVariable String id, @RequestBody Map<String, Integer> body) {
        return ResponseEntity.ok(projectService.reorderProject(id, body.getOrDefault("delta", 0)));
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<Map<String, String>> deleteProject(@PathVariable String id) {
        projectService.deleteProject(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }
}
