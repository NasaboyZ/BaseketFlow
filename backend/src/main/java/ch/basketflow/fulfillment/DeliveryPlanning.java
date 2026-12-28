package ch.basketflow.fulfillment;

import ch.basketflow.fulfillment.domain.FulfillmentPolicy;
import ch.basketflow.fulfillment.domain.FulfillmentPolicy.*;
import ch.basketflow.inventory.domain.Stock;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeliveryPlanning {
    private static final ZoneId ZURICH = ZoneId.of("Europe/Zurich");
    public record Window(String slotId, String warehouseId, String zone, ZonedDateTime start, ZonedDateTime end) {}
    public record Option(String slotId, String warehouseId, ZonedDateTime start, ZonedDateTime end,
                         Availability availability, boolean preferred) {}
    public record Rejection(String slotId, String warehouseId, Reason reason, String sku) {}
    public record Result(Instant evaluatedAt, List<Option> options, List<Rejection> rejections) {}

    private final JdbcClient db;
    private final Instant scenarioTime;

    DeliveryPlanning(JdbcClient db, @Value("${basketflow.simulation.time}") Instant scenarioTime) {
        this.db = db;
        this.scenarioTime = scenarioTime;
    }

    public List<Window> windows() {
        return slots().stream().filter(s -> s.active() && scenarioTime.isBefore(s.cutoff())
                && s.freePickingUnits() > 0 && s.freeTransportOrders() > 0)
            .map(s -> new Window(s.id(), s.warehouseId(), s.zone(), s.start().atZone(ZURICH), s.end().atZone(ZURICH))).toList();
    }

    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public Result evaluate(String zone, Instant preferredStart, Map<String, Long> basket) {
        var supplies = suppliesBySlot(basket.keySet());
        var options = new ArrayList<Option>();
        var rejections = new ArrayList<Rejection>();
        for (var slot : slots()) {
            var decision = FulfillmentPolicy.evaluate(slot, scenarioTime, zone, basket, supplies.getOrDefault(slot.id(), Map.of()));
            switch (decision) {
                case Accepted a -> options.add(new Option(slot.id(), slot.warehouseId(), slot.start().atZone(ZURICH),
                    slot.end().atZone(ZURICH), a.availability(), slot.start().equals(preferredStart)));
                case Rejected r -> rejections.add(new Rejection(slot.id(), slot.warehouseId(), r.reason(), r.sku()));
            }
        }
        return new Result(scenarioTime, options, rejections);
    }

    private List<Slot> slots() {
        return db.sql("""
            select s.*, w.active from delivery_slot s join warehouse w on w.id=s.warehouse_id
            order by s.starts_at,s.warehouse_id,s.id
            """).query((r, i) -> new Slot(r.getString("id"), r.getString("warehouse_id"), r.getString("zone_id"),
                r.getTimestamp("cutoff").toInstant(), r.getTimestamp("starts_at").toInstant(), r.getTimestamp("ends_at").toInstant(),
                r.getBoolean("active"), r.getInt("picking_limit") - r.getInt("picking_booked"),
                r.getInt("transport_limit") - r.getInt("transport_booked"), Set.of((String[])r.getArray("temperatures").getArray())))
            .list();
    }

    private Map<String, Map<String, Supply>> suppliesBySlot(Set<String> skus) {
        return db.sql("""
            select s.id,p.sku,p.temperature,b.physical,b.reserved,b.safety,
                   (select coalesce(sum(i.quantity),0) from expected_inbound i
                    where i.warehouse_id=s.warehouse_id and i.sku=p.sku
                      and i.expected_at > :now and i.expected_at <= s.cutoff) as inbound
            from delivery_slot s cross join product p
            left join stock_balance b on b.warehouse_id=s.warehouse_id and b.sku=p.sku
            where p.sku in (:skus)
            """).param("now", Timestamp.from(scenarioTime)).param("skus", skus).query(r -> {
                Map<String, Map<String, Supply>> result = new HashMap<>();
                while (r.next()) {
                    var stock = new Stock(r.getLong("physical"), r.getLong("reserved"), r.getLong("safety"));
                    result.computeIfAbsent(r.getString("id"), id -> new HashMap<>()).put(r.getString("sku"),
                        new Supply(r.getString("temperature"), stock, r.getLong("inbound")));
                }
                return result;
            });
    }
}
