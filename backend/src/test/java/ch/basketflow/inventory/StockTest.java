package ch.basketflow.inventory;

import ch.basketflow.inventory.domain.Stock;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class StockTest {
    @Test
    void subtractsReservationsAndSafetyFloor() {
        assertThat(new Stock(10, 4, 2).available()).isEqualTo(4);
        assertThat(new Stock(2, 1, 3).available()).isZero();
        assertThatThrownBy(() -> new Stock(-1, 0, 0)).isInstanceOf(IllegalArgumentException.class);
    }
}
