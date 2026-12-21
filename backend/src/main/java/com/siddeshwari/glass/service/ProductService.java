package com.siddeshwari.glass.service;

import com.siddeshwari.glass.dto.ProductDto;

import java.util.List;

public interface ProductService {
    List<ProductDto> getAllProducts();
    ProductDto createProduct(ProductDto request);
    ProductDto updateProduct(String id, ProductDto request);
    ProductDto toggleProductStatus(String id);
    void deleteProduct(String id);
}
