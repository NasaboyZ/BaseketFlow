package ch.basketflow.inventory;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
record AvailabilityApi(InventoryLedger ledger) {
    @GetMapping("/api/v1/availability")
    List<InventoryLedger.Position> availability() {
        return ledger.balances();
    }
}
