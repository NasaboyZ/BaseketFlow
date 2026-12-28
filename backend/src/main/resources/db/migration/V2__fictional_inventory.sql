-- Fiktiver, deterministischer Demodatenbestand. Preise in CHF.
insert into product values
('P01', 'Äpfel', 'Obst', 'AMBIENT', 1.07),
('P02', 'Birnen', 'Obst', 'AMBIENT', 1.14),
('P03', 'Bananen', 'Obst', 'AMBIENT', 1.21),
('P04', 'Orangen', 'Obst', 'AMBIENT', 1.28),
('P05', 'Pflaumen', 'Obst', 'AMBIENT', 2.35),
('P06', 'Karotten', 'Gemüse', 'CHILLED', 2.42),
('P07', 'Brokkoli', 'Gemüse', 'CHILLED', 2.49),
('P08', 'Lauch', 'Gemüse', 'CHILLED', 2.56),
('P09', 'Peperoni', 'Gemüse', 'CHILLED', 2.63),
('P10', 'Zucchini', 'Gemüse', 'CHILLED', 3.70),
('P11', 'Haferflocken', 'Vorrat', 'AMBIENT', 3.77),
('P12', 'Linsen', 'Vorrat', 'AMBIENT', 3.84),
('P13', 'Reis', 'Vorrat', 'AMBIENT', 3.91),
('P14', 'Polenta', 'Vorrat', 'AMBIENT', 3.98),
('P15', 'Kichererbsen', 'Vorrat', 'AMBIENT', 4.05),
('P16', 'Vollmilch', 'Molkerei', 'CHILLED', 4.12),
('P17', 'Naturjoghurt', 'Molkerei', 'CHILLED', 4.19),
('P18', 'Butter', 'Molkerei', 'CHILLED', 4.26),
('P19', 'Quark', 'Molkerei', 'CHILLED', 4.33),
('P20', 'Bergkäse', 'Molkerei', 'CHILLED', 5.40),
('P21', 'Erbsen', 'Tiefkühl', 'FROZEN', 5.47),
('P22', 'Blattspinat', 'Tiefkühl', 'FROZEN', 5.54),
('P23', 'Beerenmischung', 'Tiefkühl', 'FROZEN', 5.61),
('P24', 'Bohnen', 'Tiefkühl', 'FROZEN', 5.68),
('P25', 'Himbeeren', 'Tiefkühl', 'FROZEN', 6.75),
('P26', 'Ruchbrot', 'Backwaren', 'AMBIENT', 6.82),
('P27', 'Zopf', 'Backwaren', 'AMBIENT', 6.89),
('P28', 'Knäckebrot', 'Backwaren', 'AMBIENT', 6.96),
('P29', 'Vollkornbrot', 'Backwaren', 'AMBIENT', 6.03),
('P30', 'Brötchen', 'Backwaren', 'AMBIENT', 7.10);
insert into warehouse values ('A','Demolager Auenfeld',true), ('B','Demolager Birkenhof',true), ('C','Demolager Chriesital',true);
insert into inventory_position
select w.id, p.sku, case w.id when 'A' then 40 + n when 'B' then case when n % 4 = 1 then 0 else 8 + n end else 15 + n % 7 end,
       case when w.id = 'B' then 1 else 3 end
from warehouse w cross join product p cross join lateral (select substring(p.sku from 2)::int as n) num;
insert into inventory_reservation (warehouse_id, sku, quantity) values ('A','P01',4), ('C','P01',2);
