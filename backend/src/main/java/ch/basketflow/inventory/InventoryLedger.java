package ch.basketflow.inventory;

import ch.basketflow.inventory.domain.Stock;

import java.util.List;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InventoryLedger {
    public record Position(String warehouseId, String sku, Stock stock, long available) {}

    private static final RowMapper<Position> POSITION = (row, index) -> {
        var stock = new Stock(row.getInt("physical"), row.getLong("reserved"), row.getInt("safety"));
        return new Position(row.getString("warehouse_id"), row.getString("sku"), stock, stock.available());
    };

    private final JdbcClient db;

    public InventoryLedger(JdbcClient db) {
        this.db = db;
    }

    public List<Position> balances() {
        return db.sql("select * from stock_balance order by warehouse_id,sku").query(POSITION).list();
    }

    public Position position(String warehouse, String sku) {
        return db.sql("select * from stock_balance where warehouse_id=? and sku=?")
            .params(warehouse, sku).query(POSITION).single();
    }

    @Transactional
    public long reserve(String warehouse, String sku, int quantity) {
        if (quantity <= 0) throw new IllegalArgumentException("Reservation quantity must be positive");
        db.sql("select physical from inventory_position where warehouse_id=? and sku=? for update")
            .params(warehouse, sku).query(Integer.class).single();
        if (quantity > position(warehouse, sku).available()) throw new IllegalStateException("Insufficient stock");
        return db.sql("insert into inventory_reservation (warehouse_id,sku,quantity) values (?,?,?) returning id")
            .params(warehouse, sku, quantity).query(Long.class).single();
    }

    public void release(long reservationId) {
        db.sql("delete from inventory_reservation where id=?").param(reservationId).update();
    }
}
