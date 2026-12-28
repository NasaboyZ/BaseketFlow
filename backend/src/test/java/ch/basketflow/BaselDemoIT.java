package ch.basketflow;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@Testcontainers
@ActiveProfiles("demo")
@SpringBootTest(properties = "basketflow.simulation.time=2030-01-16T06:00:00Z")
@AutoConfigureMockMvc
class BaselDemoIT {
    @Container static final PostgreSQLContainer<?> database = new PostgreSQLContainer<>("postgres:17-alpine");
    @Autowired MockMvc http;

    @DynamicPropertySource
    static void configure(DynamicPropertyRegistry props) {
        props.add("spring.datasource.url", database::getJdbcUrl);
        props.add("spring.datasource.username", database::getUsername);
        props.add("spring.datasource.password", database::getPassword);
    }

    @Test
    void extraMilkMovesWholeBasketToForecastEvenOnFollowingScenarioDay() throws Exception {
        String basket = """
            {"zone":"4051","items":[{"sku":"P16","quantity":%d},{"sku":"P26","quantity":1},{"sku":"P31","quantity":1}]}
            """;
        http.perform(post("/api/v1/fulfillment/options").contentType("application/json").content(basket.formatted(1)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.options[0].slotId").value("BS-FR"))
            .andExpect(jsonPath("$.options[0].availability").value("CONFIRMED"));
        http.perform(post("/api/v1/fulfillment/options").contentType("application/json").content(basket.formatted(2)))
            .andExpect(status().isOk()).andExpect(jsonPath("$.options.length()").value(1))
            .andExpect(jsonPath("$.options[0].slotId").value("BS-SA"))
            .andExpect(jsonPath("$.options[0].availability").value("FORECAST"))
            .andExpect(jsonPath("$.rejections[?(@.slotId=='BS-FR' && @.reason=='INSUFFICIENT_STOCK' && @.sku=='P16')]").isNotEmpty());
    }
}
