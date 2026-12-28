create table product (
    sku text primary key,
    name text not null,
    category text not null,
    temperature text not null check (temperature in ('AMBIENT','CHILLED','FROZEN')),
    price_chf numeric(10,2) not null check (price_chf >= 0)
);
create table warehouse (
    id text primary key,
    name text not null,
    active boolean not null
);
create table inventory_position (
    warehouse_id text references warehouse,
    sku text references product,
    physical integer not null check (physical >= 0),
    safety integer not null check (safety >= 0),
    primary key (warehouse_id, sku)
);
create table inventory_reservation (
    id bigint generated always as identity primary key,
    warehouse_id text not null,
    sku text not null,
    quantity integer not null check (quantity > 0),
    foreign key (warehouse_id, sku) references inventory_position
);
create index inventory_reservation_position on inventory_reservation(warehouse_id, sku);
create view stock_balance as
select p.warehouse_id, p.sku, p.physical, p.safety, coalesce(sum(r.quantity),0) as reserved
from inventory_position p left join inventory_reservation r using (warehouse_id,sku)
group by p.warehouse_id,p.sku;
