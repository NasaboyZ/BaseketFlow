package ch.basketflow.fulfillment.domain;

import ch.basketflow.inventory.domain.Stock;
import java.time.Instant;
import java.util.Map;
import java.util.Set;

public final class FulfillmentPolicy {
    public record Slot(String id, String warehouseId, String zone, Instant cutoff, Instant start, Instant end,
                       boolean active, int freePickingUnits, int freeTransportOrders, Set<String> temperatures) {}
    public record Supply(String temperature, Stock stock, long inboundByCutoff) {}
    public enum Availability { CONFIRMED, FORECAST }
    public enum Reason {
        WAREHOUSE_UNAVAILABLE, OUTSIDE_DELIVERY_ZONE, CUTOFF_PASSED, PICKING_CAPACITY,
        TRANSPORT_CAPACITY, UNKNOWN_PRODUCT, TRANSPORT_TEMPERATURE, INSUFFICIENT_STOCK
    }
    public sealed interface Decision permits Accepted, Rejected {}
    public record Accepted(Availability availability) implements Decision {}
    public record Rejected(Reason reason, String sku) implements Decision {}

    public static Decision evaluate(Slot slot, Instant now, String zone, Map<String, Long> basket,
                                    Map<String, Supply> supplies) {
        if (!slot.active()) return new Rejected(Reason.WAREHOUSE_UNAVAILABLE, null);
        if (!slot.zone().equals(zone)) return new Rejected(Reason.OUTSIDE_DELIVERY_ZONE, null);
        if (!now.isBefore(slot.cutoff())) return new Rejected(Reason.CUTOFF_PASSED, null);
        long units = basket.values().stream().mapToLong(Long::longValue).sum();
        if (units > slot.freePickingUnits()) return new Rejected(Reason.PICKING_CAPACITY, null);
        if (slot.freeTransportOrders() < 1) return new Rejected(Reason.TRANSPORT_CAPACITY, null);

        var availability = Availability.CONFIRMED;
        for (var item : basket.entrySet()) {
            String sku = item.getKey();
            var supply = supplies.get(sku);
            if (supply == null) return new Rejected(Reason.UNKNOWN_PRODUCT, sku);
            if (!slot.temperatures().contains(supply.temperature())) return new Rejected(Reason.TRANSPORT_TEMPERATURE, sku);
            var stock = supply.stock();
            if (stock.available() >= item.getValue()) continue;
            if (stock.availableAfter(supply.inboundByCutoff()) < item.getValue()) {
                return new Rejected(Reason.INSUFFICIENT_STOCK, sku);
            }
            availability = Availability.FORECAST;
        }
        return new Accepted(availability);
    }

    private FulfillmentPolicy() {}
}
