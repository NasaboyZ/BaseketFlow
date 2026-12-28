package ch.basketflow;

import ch.basketflow.inventory.InventoryLedger;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;

import static org.assertj.core.api.Assertions.*;

class InventoryIT extends PostgresIT {
    @Autowired InventoryLedger ledger;
    @Autowired JdbcClient sql;

    @Test
    void migratesAndSeedsExactlyThreeSitesAndThirtyProducts() {
        assertThat(count("product")).isEqualTo(30);
        assertThat(count("warehouse")).isEqualTo(3);
        assertThat(count("inventory_position")).isEqualTo(90);
    }

    @Test
    void bindsAndReleasesStockAtOneSite() {
        var before = ledger.position("A", "P01");
        var other = ledger.position("C", "P01");
        long id = ledger.reserve("A", "P01", 2);
        try {
            assertThat(ledger.position("A", "P01").stock().available()).isEqualTo(before.stock().available() - 2);
            assertThat(ledger.position("C", "P01")).isEqualTo(other);
            assertThatThrownBy(() -> ledger.reserve("A", "P01", 9999)).isInstanceOf(IllegalStateException.class);
        } finally {
            ledger.release(id);
        }
        assertThat(ledger.position("A", "P01")).isEqualTo(before);
    }

    @Test
    void databaseRejectsNegativeStock() {
        assertThatThrownBy(() -> sql.sql("update inventory_position set physical=-1 where warehouse_id='A' and sku='P01'").update())
            .isInstanceOf(DataIntegrityViolationException.class);
    }

    private int count(String relation) {
        return sql.sql("select count(*) from " + relation).query(Integer.class).single();
    }
}
