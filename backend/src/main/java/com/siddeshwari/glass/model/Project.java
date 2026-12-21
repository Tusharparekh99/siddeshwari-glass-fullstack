package com.siddeshwari.glass.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "projects")
public class Project {
    @Id
    private String id;
    private String code;
    private String name;
    private String mainCategory;
    private String subcategory;
    private String projectType;
    private String description;
    private String location;
    private String completionDate;
    private List<String> images = new ArrayList<>();
    private int primaryImageIndex;
    private boolean featured;
    private boolean published;
    private int displayOrder;
    private String status;
    private String customerId;

    /**
     * Public DTO projection: omits private CRM customerId.
     */
    public Project toPublicProjection() {
        Project copy = new Project();
        copy.id = this.id;
        copy.code = this.code;
        copy.name = this.name;
        copy.mainCategory = this.mainCategory;
        copy.subcategory = this.subcategory;
        copy.projectType = this.projectType;
        copy.description = this.description;
        copy.location = this.location;
        copy.completionDate = this.completionDate;
        copy.images = this.images != null ? new ArrayList<>(this.images) : new ArrayList<>();
        copy.primaryImageIndex = this.primaryImageIndex;
        copy.featured = this.featured;
        copy.published = this.published;
        copy.displayOrder = this.displayOrder;
        copy.status = this.status;
        copy.customerId = null;
        return copy;
    }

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
    public String getProjectType() { return projectType; }
    public void setProjectType(String projectType) { this.projectType = projectType; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getCompletionDate() { return completionDate; }
    public void setCompletionDate(String completionDate) { this.completionDate = completionDate; }
    public List<String> getImages() { return images; }
    public void setImages(List<String> images) { this.images = images; }
    public int getPrimaryImageIndex() { return primaryImageIndex; }
    public void setPrimaryImageIndex(int primaryImageIndex) { this.primaryImageIndex = primaryImageIndex; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
}
