update roomflare.listings l set owner_id = p.id
from roomflare.profiles p join auth.users u on u.id = p.id
where l.id between 1 and 6 and u.email = case when l.id in (4,6) then 'landlord-two@roomflare.example.com' else 'landlord@roomflare.example.com' end;
