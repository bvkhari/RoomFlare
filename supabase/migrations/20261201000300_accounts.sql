create table roomflare.profiles (
    id uuid primary key references auth.users(id),
    name text not null,
    role text not null check (role in ('tenant','landlord','reviewer'))
);
