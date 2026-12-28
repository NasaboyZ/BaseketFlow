package ch.basketflow.inventory.domain;

public record Stock(long physical, long reserved, long safety) {
    public Stock {
        if (physical < 0 || reserved < 0 || safety < 0) {
            throw new IllegalArgumentException("Stock quantities must be nonnegative");
        }
    }

    public long available() {
        return Math.max(0, physical - reserved - safety);
    }
}
