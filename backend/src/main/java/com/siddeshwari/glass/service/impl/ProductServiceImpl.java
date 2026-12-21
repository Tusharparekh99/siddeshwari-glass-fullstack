package com.siddeshwari.glass.service.impl;

import com.siddeshwari.glass.dto.ProductDto;
import com.siddeshwari.glass.exception.ResourceNotFoundException;
import com.siddeshwari.glass.model.Product;
import com.siddeshwari.glass.repository.ProductRepository;
import com.siddeshwari.glass.service.ProductService;
import com.siddeshwari.glass.service.mapper.DtoMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepo;

    public ProductServiceImpl(ProductRepository productRepo) {
        this.productRepo = productRepo;
    }

    @Override
    public List<ProductDto> getAllProducts() {
        return productRepo.findAll().stream().map(DtoMapper::toProductDto).toList();
    }

    @Override
    public ProductDto createProduct(ProductDto request) {
        Product entity = DtoMapper.toProductEntity(request);
        if (entity.getId() == null || entity.getId().isBlank()) {
            entity.setId("PRD-" + System.currentTimeMillis());
        }
        if (entity.getCreatedAt() == null || entity.getCreatedAt().isBlank()) {
            entity.setCreatedAt(LocalDate.now().toString());
        }
        if (entity.getStatus() == null || entity.getStatus().isBlank()) {
            entity.setStatus("Active");
        }
        return DtoMapper.toProductDto(productRepo.save(entity));
    }

    @Override
    public ProductDto updateProduct(String id, ProductDto request) {
        if (!productRepo.existsById(id)) {
            throw new ResourceNotFoundException("Product not found: " + id);
        }
        Product entity = DtoMapper.toProductEntity(request);
        entity.setId(id);
        return DtoMapper.toProductDto(productRepo.save(entity));
    }

    @Override
    public ProductDto toggleProductStatus(String id) {
        Product p = productRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        p.setStatus("Active".equals(p.getStatus()) ? "Inactive" : "Active");
        return DtoMapper.toProductDto(productRepo.save(p));
    }

    @Override
    public void deleteProduct(String id) {
        productRepo.deleteById(id);
    }
}
