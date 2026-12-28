package ch.basketflow.warehouse;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
class Warehouse {
    @Id
    private String id;
    private String name;
    private boolean active;
}
