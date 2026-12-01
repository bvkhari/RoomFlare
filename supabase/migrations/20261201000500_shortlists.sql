create table roomflare.shortlists (
    tenant_id uuid references roomflare.profiles(id),
    listing_id integer references roomflare.listings(id) on delete cascade,
    primary key (tenant_id, listing_id)
);
