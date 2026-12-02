insert into roomflare.listings (id, title, area, campus, transit, rent, image, room_type, rules) values
(1, 'Desa Ilmu Studio', 'Desa Ilmu, Kota Samarahan', 'UNIMAS East Campus', '10 min walk', 450, '/rooms/sunway.jpg', 'Studio', 'No smoking indoors. Quiet hours after 10 pm.'),
(2, 'Terrace House Room', 'Desa Ilmu, Kota Samarahan', 'UNIMAS East Campus', '5 min walk', 280, '/rooms/ss15.jpg', 'Private room', 'Shared kitchen. No pets.'),
(3, 'Desa Ilmu Loft', 'Desa Ilmu, Kota Samarahan', 'UNIMAS East Campus', '5 min by motorbike', 380, '/rooms/loft.jpg', 'Studio', 'No smoking. Visitors by arrangement.'),
(4, 'The Garden Room', 'Desa Ilmu, Kota Samarahan', 'UNIMAS West Campus', '10 min by motorbike', 300, '/rooms/garden.jpg', 'Private room', 'Clean the kitchen after use.'),
(5, 'Palm Court Twin', 'Desa Ilmu, Kota Samarahan', 'UNIMAS East Campus', '5 min walk', 180, '/rooms/courtyard.jpg', 'Shared room', 'Quiet hours after 10 pm.'),
(6, 'Parkside Room', 'Desa Ilmu, Kota Samarahan', 'UNIMAS East Campus', '10 min walk', 250, '/rooms/park.jpg', 'Private room', 'No smoking indoors.')
on conflict (id) do update set
    title=excluded.title, area=excluded.area, campus=excluded.campus, transit=excluded.transit,
    rent=excluded.rent, image=excluded.image, room_type=excluded.room_type, rules=excluded.rules, published=true;
select setval(pg_get_serial_sequence('roomflare.listings', 'id'), greatest((select max(id) from roomflare.listings), (select last_value from roomflare.listings_id_seq)));
