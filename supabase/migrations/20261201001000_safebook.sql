create table roomflare.bookings (
    id integer generated always as identity primary key,
    viewing_id integer not null unique references roomflare.viewings(id) on delete cascade,
    amount integer not null default 500 check (amount=500),
    status text not null default 'held' check (status in ('held','released','disputed','refunded'))
);
