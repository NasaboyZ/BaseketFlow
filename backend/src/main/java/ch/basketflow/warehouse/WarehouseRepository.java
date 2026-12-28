package ch.basketflow.warehouse;

import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

interface WarehouseRepository extends Repository<Warehouse, String> {
    @Query("select new ch.basketflow.warehouse.WarehouseView(e.id, e.name, e.active) from Warehouse e order by e.id")
    List<WarehouseView> list();
}
