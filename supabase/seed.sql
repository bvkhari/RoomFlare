insert into roomflare.listings (id, title, kind, area, campus, transit, rent, image, room_type, gender, available_from, facilities, lifestyle, rules) values
(1, 'Desa Ilmu Studio', 'room', 'Desa Ilmu, Kota Samarahan', 'UNIMAS East Campus', '10 min walk', 450, '/rooms/sunway.jpg', 'Studio', 'any', current_date, 'Wi-Fi, air-conditioning, own bathroom', '{Non-smoking,Quiet after 10 pm}', 'No smoking indoors. Quiet hours after 10 pm.'),
(2, 'Terrace House Room', 'housemate', 'Desa Ilmu, Kota Samarahan', 'UNIMAS East Campus', '5 min walk', 280, '/rooms/ss15.jpg', 'Private room', 'any', current_date, 'Wi-Fi, washing machine, shared kitchen', '{Non-smoking,Cooking allowed}', 'Three of us share the house and need one more. Shared kitchen. No pets.'),
(3, 'Desa Ilmu Loft', 'sublet', 'Desa Ilmu, Kota Samarahan', 'UNIMAS East Campus', '5 min by motorbike', 380, '/rooms/loft.jpg', 'Studio', 'any', current_date + 30, 'Wi-Fi, air-conditioning, study desk', '{Non-smoking,Quiet after 10 pm}', 'Sublet for one semester, allowed by the owner. No smoking. Visitors by arrangement.'),
(4, 'The Garden Room', 'room', 'Desa Ilmu, Kota Samarahan', 'UNIMAS West Campus', '10 min by motorbike', 300, '/rooms/garden.jpg', 'Private room', 'female', current_date, 'Wi-Fi, fan, garden', '{Non-smoking,Cooking allowed}', 'Female students only. Clean the kitchen after use.'),
(5, 'Palm Court Twin', 'housemate', 'Desa Ilmu, Kota Samarahan', 'UNIMAS East Campus', '5 min walk', 180, '/rooms/courtyard.jpg', 'Shared room', 'male', current_date, 'Fan, shared bathroom', '{Cooking allowed}', 'Male students only. Share the twin room with one housemate. Quiet hours after 10 pm.'),
(6, 'Parkside Room', 'housemate', 'Desa Ilmu, Kota Samarahan', 'UNIMAS East Campus', '10 min walk', 250, '/rooms/park.jpg', 'Private room', 'female', current_date, 'Wi-Fi, air-conditioning, washing machine', '{Non-smoking,Quiet after 10 pm,Cooking allowed}', 'Female students only. Two of us live here and need one more.')
on conflict (id) do update set
    title=excluded.title, kind=excluded.kind, area=excluded.area, campus=excluded.campus, transit=excluded.transit,
    rent=excluded.rent, image=excluded.image, room_type=excluded.room_type, gender=excluded.gender,
    available_from=excluded.available_from, facilities=excluded.facilities, lifestyle=excluded.lifestyle,
    rules=excluded.rules, published=true, filled=false, hidden=false, boosted_until=null;
select setval(pg_get_serial_sequence('roomflare.listings', 'id'), greatest((select max(id) from roomflare.listings), (select last_value from roomflare.listings_id_seq)));
