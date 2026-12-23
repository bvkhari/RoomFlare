-- RoomFlare now has two parts: Rooms (normal room ads) and People (posts about yourself).
-- This file only adds things, so the site that is running keeps working until the new one is live.

-- A public post about yourself, as a roommate, a tenant or both. One for each person.
create table roomflare.people (
    id integer generated always as identity primary key,
    owner_id uuid not null unique references roomflare.profiles(id) on delete cascade,
    as_roommate boolean not null,
    as_tenant boolean not null,
    intro text not null check (length(intro) between 1 and 500),
    max_rent integer not null check (max_rent > 0),
    area text not null default '',
    move_in date not null,
    housemates text not null default 'any' check (housemates in ('any','female','male')),
    habits text[] not null default '{}',
    published boolean not null default true,
    hidden boolean not null default false,
    check (as_roommate or as_tenant)
);

-- "I want you as a roommate" or "I want you as a tenant". A chat opens only after a yes.
create table roomflare.requests (
    id integer generated always as identity primary key,
    person_id integer not null references roomflare.people(id) on delete cascade,
    sender_id uuid not null references roomflare.profiles(id),
    wants text not null check (wants in ('roommate','tenant')),
    status text not null default 'waiting' check (status in ('waiting','accepted','declined')),
    created_at timestamptz not null default now(),
    unique (person_id, sender_id)
);

-- Room photos. The database also refuses other file types and files over 1 MB.
create table roomflare.photos (
    id uuid primary key default gen_random_uuid(),
    listing_id integer not null references roomflare.listings(id) on delete cascade,
    type text not null check (type in ('image/jpeg','image/png','image/webp')),
    bytes bytea not null check (octet_length(bytes) between 1 and 1048576),
    created_at timestamptz not null default clock_timestamp()
);
create index photos_listing on roomflare.photos (listing_id);
-- Only the sample posts use a ready-made picture.
alter table roomflare.listings alter column image drop not null;

-- A chat is about a room or about a request, and a report is about a room or a person's post.
alter table roomflare.conversations alter column listing_id drop not null;
alter table roomflare.conversations add column request_id integer unique references roomflare.requests(id) on delete cascade;
alter table roomflare.conversations add check (num_nonnulls(listing_id, request_id) = 1);
alter table roomflare.reports alter column listing_id drop not null;
alter table roomflare.reports add column person_id integer references roomflare.people(id) on delete cascade;
alter table roomflare.reports add check (num_nonnulls(listing_id, person_id) = 1);

-- Room Flares become People posts. They were not public before, so each one stays off
-- until its owner chooses to show it.
insert into roomflare.people (owner_id, as_roommate, as_tenant, intro, max_rent, area, move_in, housemates, published)
select student_id, true, true, coalesce(nullif(note, ''), 'Looking for a place.'), max_rent, area, move_in, housemates, false
from roomflare.flares;
