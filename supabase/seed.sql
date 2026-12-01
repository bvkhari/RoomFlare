insert into roomflare.listings (id, title, area, campus, transit, rent, image, room_type, rules) values
(1, 'The Sunway Studio', 'Bandar Sunway', 'Sunway University', 'SunU-Monash BRT', 850, '/rooms/sunway.jpg', 'Studio', 'No smoking indoors. Quiet hours after 10 pm.'),
(2, 'SS15 Courtyard Room', 'Subang Jaya', 'INTI International College', 'SS15 LRT', 620, '/rooms/ss15.jpg', 'Private room', 'Shared kitchen. No pets.'),
(3, 'Sunway Loft', 'Bandar Sunway', 'Monash University', 'SunU-Monash BRT', 980, '/rooms/loft.jpg', 'Studio', 'No smoking. Visitors by arrangement.'),
(4, 'The Garden Residence', 'Subang Jaya', 'Taylor’s University', 'USJ 7 LRT', 720, '/rooms/garden.jpg', 'Private room', 'Clean the kitchen after use.'),
(5, 'Palm Court Twin', 'Bandar Sunway', 'Sunway University', 'SunMed BRT', 480, '/rooms/courtyard.jpg', 'Shared room', 'Quiet hours after 10 pm.'),
(6, 'Parkside Room', 'Subang Jaya', 'INTI International College', 'SS15 LRT', 690, '/rooms/park.jpg', 'Private room', 'No smoking indoors.')
on conflict (id) do update set
    title=excluded.title, area=excluded.area, campus=excluded.campus, transit=excluded.transit,
    rent=excluded.rent, image=excluded.image, room_type=excluded.room_type, rules=excluded.rules, published=true;
select setval(pg_get_serial_sequence('roomflare.listings', 'id'), greatest((select max(id) from roomflare.listings), (select last_value from roomflare.listings_id_seq)));
