package com.siddeshwari.glass.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "system_state")
public class SystemState {
    @Id
    private String id;
    private String value;
    private String updatedAt;

    public SystemState() {}
    public SystemState(String id, String value, String updatedAt) {
        this.id = id;
        this.value = value;
        this.updatedAt = updatedAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getValue() { return value; }
    public void setValue(String value) { this.value = value; }
    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
