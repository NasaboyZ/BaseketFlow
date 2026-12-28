package ch.basketflow.warehouse;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
record WarehouseApi(WarehouseRepository repository) {
    @GetMapping("/api/v1/warehouses")
    List<WarehouseView> list() {
        return repository.list();
    }
}
