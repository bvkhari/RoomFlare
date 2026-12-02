-- Match the 2026 business plan: every account is a student (plus one moderator),
-- students post Room Flares, matches need both sides to agree, and no deposits are held.
drop table roomflare.bookings;

alter table roomflare.profiles drop constraint profiles_role_check;
update roomflare.profiles set role = case when role = 'reviewer' then 'moderator' else 'student' end;
alter table roomflare.profiles add constraint profiles_role_check check (role in ('student','moderator'));
alter table roomflare.profiles drop column checked_at;
alter table roomflare.profiles add column gender text not null default 'female' check (gender in ('female','male'));
alter table roomflare.profiles add column university_email text;

update roomflare.viewings set status = 'confirmed' where status = 'completed';
alter table roomflare.viewings drop constraint viewings_status_check;
alter table roomflare.viewings drop column completed_at;
alter table roomflare.viewings add constraint viewings_status_check check (status in ('requested','confirmed'));

alter table roomflare.listings add column kind text not null default 'room' check (kind in ('room','sublet','housemate'));
alter table roomflare.listings add column facilities text not null default '';
alter table roomflare.listings add column available_from date not null default current_date;
alter table roomflare.listings add column gender text not null default 'any' check (gender in ('any','female','male'));
alter table roomflare.listings add column lifestyle text[] not null default '{}';
alter table roomflare.listings add column filled boolean not null default false;
alter table roomflare.listings add column hidden boolean not null default false;
alter table roomflare.listings add column boosted_until timestamptz;

create table roomflare.flares (
    student_id uuid primary key references roomflare.profiles(id) on delete cascade,
    max_rent integer not null check (max_rent > 0),
    area text not null default '',
    move_in date not null,
    housemates text not null default 'any' check (housemates in ('any','female','male')),
    needs text[] not null default '{}',
    note text not null default '',
    updated_at timestamptz not null default now()
);

create table roomflare.interests (
    id integer generated always as identity primary key,
    listing_id integer not null references roomflare.listings(id) on delete cascade,
    student_id uuid not null references roomflare.profiles(id),
    started_by uuid not null references roomflare.profiles(id),
    status text not null default 'waiting' check (status in ('waiting','matched','declined')),
    created_at timestamptz not null default now(),
    unique (listing_id, student_id)
);

create table roomflare.reports (
    id integer generated always as identity primary key,
    listing_id integer not null references roomflare.listings(id) on delete cascade,
    reporter_id uuid not null references roomflare.profiles(id),
    reason text not null,
    status text not null default 'open' check (status in ('open','dismissed','hidden')),
    created_at timestamptz not null default now()
);

create table roomflare.blocks (
    blocker_id uuid not null references roomflare.profiles(id),
    blocked_id uuid not null references roomflare.profiles(id),
    primary key (blocker_id, blocked_id)
);
