package ch.basketflow.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

interface ProductRepository extends Repository<Product, String> {
    @Query("select new ch.basketflow.catalog.ProductView(e.sku, e.name, e.category, e.temperature, e.priceChf) from Product e order by e.sku")
    List<ProductView> list();
}
