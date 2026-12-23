-- Run this after the Rooms and People site is live. It removes what that site no longer uses.
update roomflare.listings set kind = 'room' where kind = 'housemate';
alter table roomflare.listings drop constraint listings_kind_check;
alter table roomflare.listings add constraint listings_kind_check check (kind in ('room','sublet'));
drop table roomflare.interests;
drop table roomflare.flares;
