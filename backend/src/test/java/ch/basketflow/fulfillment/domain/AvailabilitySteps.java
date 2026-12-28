package ch.basketflow.fulfillment.domain;

import ch.basketflow.inventory.domain.Stock;
import io.cucumber.java.en.*;
import java.time.Instant;
import java.util.Map;
import java.util.Set;

import static ch.basketflow.fulfillment.domain.FulfillmentPolicy.*;
import static org.assertj.core.api.Assertions.assertThat;

public class AvailabilitySteps {
    private Stock stock;
    private int inbound;
    private Decision decision;

    @Given("a site has {int} physical units, {int} reserved unit and {int} safety units")
    public void stock(int physical, int reserved, int safety) {
        stock = new Stock(physical, reserved, safety);
    }

    @Given("{int} units are expected before picking")
    public void inbound(int quantity) {
        inbound = quantity;
    }

    @When("a customer requests {long} units for that site")
    public void request(long quantity) {
        var now = Instant.EPOCH;
        var slot = new Slot("AM", "A", "Z1", now.plusSeconds(60), now.plusSeconds(120),
            now.plusSeconds(180), true, 10, 1, Set.of("CHILLED"));
        decision = evaluate(slot, now, "Z1", Map.of("milk", quantity), Map.of("milk", new Supply("CHILLED", stock, inbound)));
    }

    @Then("the decision is {word}")
    public void decision(String expected) {
        String actual = switch (decision) {
            case Accepted a -> a.availability().name();
            case Rejected r -> r.reason().name();
        };
        assertThat(actual).isEqualTo(expected);
    }
}
