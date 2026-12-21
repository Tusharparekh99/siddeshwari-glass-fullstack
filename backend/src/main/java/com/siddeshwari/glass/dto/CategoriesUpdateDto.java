package com.siddeshwari.glass.dto;

import java.util.List;
import java.util.Map;

public class CategoriesUpdateDto {
    private Map<String, List<String>> productCategories;
    private Map<String, List<String>> projectCategories;

    public Map<String, List<String>> getProductCategories() { return productCategories; }
    public void setProductCategories(Map<String, List<String>> productCategories) { this.productCategories = productCategories; }
    public Map<String, List<String>> getProjectCategories() { return projectCategories; }
    public void setProjectCategories(Map<String, List<String>> projectCategories) { this.projectCategories = projectCategories; }
}
