package ch.basketflow;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class HealthContractIT extends PostgresIT {
    @Autowired MockMvc http;

    @Test
    void exposesOnlyTheOverallHealth() throws Exception {
        http.perform(get("/actuator/health"))
            .andExpect(status().isOk())
            .andExpect(content().json("{\"status\":\"UP\"}", true));
    }

    @Test
    void deniesAccessToEnvironment() throws Exception {
        http.perform(get("/actuator/env")).andExpect(status().isForbidden());
    }
}
