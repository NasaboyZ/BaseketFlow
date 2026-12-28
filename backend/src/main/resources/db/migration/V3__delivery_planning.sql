create table delivery_zone (id text primary key, name text not null);
create table warehouse_zone (
    warehouse_id text references warehouse,
    zone_id text references delivery_zone,
    primary key (warehouse_id,zone_id)
);
create table delivery_slot (
    id text primary key,
    warehouse_id text not null,
    zone_id text not null,
    cutoff timestamptz not null,
    starts_at timestamptz not null,
    ends_at timestamptz not null,
    picking_limit integer not null check (picking_limit >= 0),
    picking_booked integer not null check (picking_booked between 0 and picking_limit),
    transport_limit integer not null check (transport_limit >= 0),
    transport_booked integer not null check (transport_booked between 0 and transport_limit),
    temperatures text[] not null check (temperatures <@ array['AMBIENT','CHILLED','FROZEN']::text[]),
    check (cutoff < starts_at and starts_at < ends_at),
    foreign key (warehouse_id,zone_id) references warehouse_zone
);
create table expected_inbound (
    id text primary key,
    warehouse_id text not null,
    sku text not null,
    expected_at timestamptz not null,
    quantity integer not null check (quantity > 0),
    foreign key (warehouse_id,sku) references inventory_position
);
create index inbound_due on expected_inbound(warehouse_id,sku,expected_at);

insert into delivery_zone values ('Z1','Demo Seegebiet'),('Z2','Demo Berggebiet');
insert into warehouse_zone values ('A','Z1'),('B','Z1'),('C','Z2');
insert into delivery_slot values
('A-AM','A','Z1','2030-01-15 08:00+01','2030-01-15 09:00+01','2030-01-15 11:00+01',100,90,10,9,'{AMBIENT,CHILLED,FROZEN}'),
('A-PM','A','Z1','2030-01-15 13:00+01','2030-01-15 14:00+01','2030-01-15 16:00+01',100,85,10,10,'{AMBIENT,CHILLED,FROZEN}'),
('B-AM','B','Z1','2030-01-15 08:00+01','2030-01-15 09:00+01','2030-01-15 11:00+01',80,15,12,2,'{AMBIENT,CHILLED}'),
('B-PM','B','Z1','2030-01-15 13:00+01','2030-01-15 14:00+01','2030-01-15 16:00+01',80,10,12,2,'{AMBIENT,CHILLED}'),
('C-AM','C','Z2','2030-01-15 08:00+01','2030-01-15 09:00+01','2030-01-15 11:00+01',60,30,8,4,'{AMBIENT,CHILLED,FROZEN}');
insert into expected_inbound values ('IN-B-01','B','P01','2030-01-15 10:00+01',16);
