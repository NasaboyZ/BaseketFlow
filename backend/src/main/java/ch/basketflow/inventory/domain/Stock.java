package ch.basketflow.inventory.domain;

public record Stock(long physical, long reserved, long safety) {
    public Stock {
        if (physical < 0 || reserved < 0 || safety < 0) {
            throw new IllegalArgumentException("Stock quantities must be nonnegative");
        }
    }

    public long available() {
        return availableAfter(0);
    }

    public long availableAfter(long expected) {
        if (expected < 0) throw new IllegalArgumentException("Expected quantity must be nonnegative");
        return Math.max(0, physical + expected - reserved - safety);
    }
}
