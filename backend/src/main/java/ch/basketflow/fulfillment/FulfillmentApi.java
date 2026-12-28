package ch.basketflow.fulfillment;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
record FulfillmentApi(DeliveryPlanning planning) {
    record Item(@NotBlank @Size(max = 64) String sku, @Positive int quantity) {}
    record Basket(@NotBlank @Size(max = 64) String zone, Instant preferredStart,
                  @NotEmpty @Size(max = 100) List<@NotNull @Valid Item> items) {}

    @GetMapping("/delivery-slots")
    List<DeliveryPlanning.Window> slots() {
        return planning.windows();
    }

    @PostMapping("/fulfillment/options")
    DeliveryPlanning.Result options(@Valid @RequestBody Basket request) {
        var basket = new LinkedHashMap<String, Long>();
        request.items().forEach(item -> basket.merge(item.sku(), (long)item.quantity(), Long::sum));
        return planning.evaluate(request.zone(), request.preferredStart(), basket);
    }
}
