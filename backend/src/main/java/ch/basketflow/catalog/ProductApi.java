package ch.basketflow.catalog;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
record ProductApi(ProductRepository repository) {
    @GetMapping("/api/v1/products")
    List<ProductView> list() {
        return repository.list();
    }
}
