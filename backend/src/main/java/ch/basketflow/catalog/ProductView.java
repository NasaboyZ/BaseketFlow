package ch.basketflow.catalog;

import java.math.BigDecimal;

public record ProductView(String sku, String name, String category, String temperature, BigDecimal priceChf) {}
