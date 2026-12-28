package ch.basketflow;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@AutoConfigureMockMvc
class FulfillmentIT extends PostgresIT {
    @Autowired MockMvc http;
    @Autowired JdbcClient db;

    private static final String BASKET = """
        {"zone":"Z1","preferredStart":"2030-01-15T08:00:00Z",
         "items":[{"sku":"P01","quantity":3},{"sku":"P01","quantity":3},{"sku":"P06","quantity":2}]}
        """;

    @Test
    @Transactional
    void evaluatesACompleteBasketAndReactsToInboundDelay() throws Exception {
        evaluate(BASKET)
            .andExpect(jsonPath("$.options[?(@.slotId=='A-AM' && @.availability=='CONFIRMED' && @.preferred==true)]").isNotEmpty())
            .andExpect(jsonPath("$.options[?(@.slotId=='B-PM' && @.availability=='FORECAST' && @.preferred==false)]").isNotEmpty())
            .andExpect(jsonPath("$.rejections[?(@.slotId=='B-AM' && @.reason=='INSUFFICIENT_STOCK')]").isNotEmpty())
            .andExpect(jsonPath("$.rejections[?(@.slotId=='A-PM' && @.reason=='TRANSPORT_CAPACITY')]").isNotEmpty())
            .andExpect(jsonPath("$.rejections[?(@.slotId=='C-AM' && @.reason=='OUTSIDE_DELIVERY_ZONE')]").isNotEmpty());
        db.sql("update expected_inbound set expected_at=expected_at + interval '1 day'").update();
        evaluate(BASKET)
            .andExpect(jsonPath("$.options[?(@.slotId=='B-PM')]").isEmpty())
            .andExpect(jsonPath("$.rejections[?(@.slotId=='B-PM' && @.sku=='P01')]").isNotEmpty());
        org.assertj.core.api.Assertions.assertThat(db.sql("select physical from stock_balance where warehouse_id='B' and sku='P01'").query(Integer.class).single()).isZero();
    }

    @Test
    void rejectsUnknownProductsAndInvalidQuantities() throws Exception {
        evaluate(BASKET.replace("P01","Missing"))
            .andExpect(jsonPath("$.options").isEmpty())
            .andExpect(jsonPath("$.rejections[?(@.reason=='UNKNOWN_PRODUCT')]").isNotEmpty());
        http.perform(post("/api/v1/fulfillment/options").contentType("application/json").content(BASKET.replace(":3}", ":0}")))
            .andExpect(status().isBadRequest()).andExpect(content().contentTypeCompatibleWith("application/problem+json"));
    }

    @Test
    @Transactional
    void enforcesOperatingStatusCutoffColdChainAndAggregatedPickingLoad() throws Exception {
        evaluate(BASKET.replace("P01","P21"))
            .andExpect(jsonPath("$.rejections[?(@.slotId=='B-PM' && @.reason=='TRANSPORT_TEMPERATURE')]").isNotEmpty());
        evaluate(BASKET.replace(":3}",":5}"))
            .andExpect(jsonPath("$.rejections[?(@.slotId=='A-AM' && @.reason=='PICKING_CAPACITY')]").isNotEmpty());
        db.sql("update delivery_slot set cutoff='2030-01-15 06:00Z' where id='A-AM'").update();
        evaluate(BASKET).andExpect(jsonPath("$.rejections[?(@.slotId=='A-AM' && @.reason=='CUTOFF_PASSED')]").isNotEmpty());
        db.sql("update warehouse set active=false where id='B'").update();
        evaluate(BASKET).andExpect(jsonPath("$.rejections[?(@.slotId=='B-PM' && @.reason=='WAREHOUSE_UNAVAILABLE')]").isNotEmpty());
    }

    @Test
    @Transactional
    void aggregatesDuplicateLinesAndIncludesInboundAtCutoff() throws Exception {
        db.sql("update expected_inbound set quantity=6, expected_at=(select cutoff from delivery_slot where id='B-PM')").update();
        evaluate(BASKET).andExpect(jsonPath("$.rejections[?(@.slotId=='B-PM' && @.reason=='INSUFFICIENT_STOCK')]").isNotEmpty());
        db.sql("update expected_inbound set quantity=7").update();
        evaluate(BASKET).andExpect(jsonPath("$.options[?(@.slotId=='B-PM' && @.availability=='FORECAST')]").isNotEmpty());
        db.sql("update expected_inbound set expected_at='2030-01-15 05:59Z'").update();
        evaluate(BASKET).andExpect(jsonPath("$.options[?(@.slotId=='B-PM')]").isEmpty());
    }

    private org.springframework.test.web.servlet.ResultActions evaluate(String basket) throws Exception {
        return http.perform(post("/api/v1/fulfillment/options").contentType("application/json").content(basket))
            .andExpect(status().isOk());
    }
}
