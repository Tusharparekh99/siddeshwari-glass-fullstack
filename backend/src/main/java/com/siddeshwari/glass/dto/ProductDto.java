package com.siddeshwari.glass.dto;

import com.siddeshwari.glass.model.Product;
import jakarta.validation.constraints.NotBlank;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class ProductDto {
    private String id;
    @NotBlank(message = "Product code is required.")
    private String code;
    @NotBlank(message = "Product name is required.")
    private String name;
    @NotBlank(message = "Main category is required.")
    private String mainCategory;
    private String subcategory;
    private String description;
    private String image;
    private List<Product.ThicknessOption> thicknesses = new ArrayList<>();
    private String defaultThickness;
    private List<String> sizes = new ArrayList<>();
    private String unit;
    private double price;
    private boolean featured;
    private String status;
    private String createdAt;
    private Map<String, String> specs = new LinkedHashMap<>();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getMainCategory() { return mainCategory; }
    public void setMainCategory(String mainCategory) { this.mainCategory = mainCategory; }
    public String getSubcategory() { return subcategory; }
    public void setSubcategory(String subcategory) { this.subcategory = subcategory; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public List<Product.ThicknessOption> getThicknesses() { return thicknesses; }
    public void setThicknesses(List<Product.ThicknessOption> thicknesses) { this.thicknesses = thicknesses; }
    public String getDefaultThickness() { return defaultThickness; }
    public void setDefaultThickness(String defaultThickness) { this.defaultThickness = defaultThickness; }
    public List<String> getSizes() { return sizes; }
    public void setSizes(List<String> sizes) { this.sizes = sizes; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    public Map<String, String> getSpecs() { return specs; }
    public void setSpecs(Map<String, String> specs) { this.specs = specs; }
}
