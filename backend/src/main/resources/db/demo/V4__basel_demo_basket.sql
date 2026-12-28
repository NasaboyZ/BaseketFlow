-- Additional fictional fixtures for the local customer demo.
insert into product values ('P31','Rispentomaten','Gemüse','CHILLED',2.80);
insert into inventory_position
select id,'P31',12,1 from warehouse;
insert into inventory_reservation (warehouse_id,sku,quantity) values ('B','P16',22);
insert into delivery_zone values ('4051','Demo Basel');
insert into warehouse_zone values ('B','4051');

-- Align both local wall-clock windows to the reference scenario week.
with week as (
    select date_trunc('week', starts_at at time zone 'Europe/Zurich') as monday
    from delivery_slot where id='B-AM'
), windows(id, offset_time) as (
    values ('BS-FR', interval '4 days 17 hours'), ('BS-SA', interval '5 days 9 hours')
)
insert into delivery_slot
select id,'B','4051',(monday+offset_time-interval '2 hours') at time zone 'Europe/Zurich',
       (monday+offset_time) at time zone 'Europe/Zurich',
       (monday+offset_time+interval '2 hours') at time zone 'Europe/Zurich',
       80,10,12,2,'{AMBIENT,CHILLED}'::text[]
from week cross join windows;

insert into expected_inbound
select 'IN-B-MILK','B','P16',cutoff-interval '1 hour',5 from delivery_slot where id='BS-SA';
