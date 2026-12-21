package com.siddeshwari.glass.model;

public class DocumentItem {
    private String id;
    private String productId;
    private String category;
    private String name;
    private String description;
    private String thickness;
    private double width;
    private double height;
    private double length;
    private String unit;
    private double quantity;
    private double measureQty;
    private String measureUnit;
    private double autoPrice;
    private double unitPrice;
    private boolean isOverridden;
    private double total;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getThickness() { return thickness; }
    public void setThickness(String thickness) { this.thickness = thickness; }
    public double getWidth() { return width; }
    public void setWidth(double width) { this.width = width; }
    public double getHeight() { return height; }
    public void setHeight(double height) { this.height = height; }
    public double getLength() { return length; }
    public void setLength(double length) { this.length = length; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public double getQuantity() { return quantity; }
    public void setQuantity(double quantity) { this.quantity = quantity; }
    public double getMeasureQty() { return measureQty; }
    public void setMeasureQty(double measureQty) { this.measureQty = measureQty; }
    public String getMeasureUnit() { return measureUnit; }
    public void setMeasureUnit(String measureUnit) { this.measureUnit = measureUnit; }
    public double getAutoPrice() { return autoPrice; }
    public void setAutoPrice(double autoPrice) { this.autoPrice = autoPrice; }
    public double getUnitPrice() { return unitPrice; }
    public void setUnitPrice(double unitPrice) { this.unitPrice = unitPrice; }
    public boolean isOverridden() { return isOverridden; }
    public void setOverridden(boolean overridden) { isOverridden = overridden; }
    public double getTotal() { return total; }
    public void setTotal(double total) { this.total = total; }
}
