-- The moderator is now called the admin, and an admin can ban a person.
alter table roomflare.profiles drop constraint profiles_role_check;
update roomflare.profiles set role = 'admin' where role = 'moderator';
alter table roomflare.profiles add constraint profiles_role_check check (role in ('member','admin'));
alter table roomflare.profiles add column banned boolean not null default false;
