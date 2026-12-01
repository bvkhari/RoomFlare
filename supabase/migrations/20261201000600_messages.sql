create table roomflare.conversations (
    id integer generated always as identity primary key,
    listing_id integer not null references roomflare.listings(id) on delete cascade,
    tenant_id uuid not null references roomflare.profiles(id),
    unique (listing_id, tenant_id)
);
create table roomflare.messages (
    id integer generated always as identity primary key,
    conversation_id integer not null references roomflare.conversations(id) on delete cascade,
    sender_id uuid not null references roomflare.profiles(id),
    body text not null,
    sent_at timestamptz not null default now()
);
