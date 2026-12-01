create table roomflare.viewings (
    id integer generated always as identity primary key,
    tenant_id uuid not null references roomflare.profiles(id),
    listing_id integer not null references roomflare.listings(id) on delete cascade,
    scheduled_at timestamptz not null,
    status text not null default 'requested' check (status in ('requested','confirmed','completed')),
    unique (tenant_id, listing_id)
);
