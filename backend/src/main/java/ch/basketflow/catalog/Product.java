package ch.basketflow.catalog;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import java.math.BigDecimal;

@Entity
class Product {
    @Id
    private String sku;
    private String name;
    private String category;
    private String temperature;
    private BigDecimal priceChf;
}
