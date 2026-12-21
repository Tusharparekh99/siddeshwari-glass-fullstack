package com.siddeshwari.glass;

import com.siddeshwari.glass.model.Project;
import com.siddeshwari.glass.security.TokenService;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class BackendUnitTest {

    @Test
    void tokenServiceIssuesAndValidatesHmacToken() {
        TokenService service = new TokenService("test-secret-key-2026", 1);
        String token = service.issueToken("tusharparekh222@gmail.com");
        assertNotNull(token);
        assertTrue(service.validateToken(token));
        assertFalse(service.validateToken(token + "tampered"));
        assertFalse(service.validateToken("invalid"));
    }

    @Test
    void publicProjectProjectionStripsPrivateCustomerId() {
        Project p = new Project();
        p.setId("PRJ-001");
        p.setName("Office Partition");
        p.setCustomerId("CUST-0002");
        p.setImages(List.of("assets/images/project-office-partition.jpg"));
        p.setPublished(true);

        Project pub = p.toPublicProjection();
        assertEquals("PRJ-001", pub.getId());
        assertEquals("Office Partition", pub.getName());
        assertNull(pub.getCustomerId());
    }
}
