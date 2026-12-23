-- Anyone can join, not only students. Everyone who signs up is a normal 'member'.
alter table roomflare.profiles drop constraint profiles_role_check;
update roomflare.profiles set role = 'member' where role = 'student';
alter table roomflare.profiles add constraint profiles_role_check check (role in ('member','moderator'));

-- Each person chooses this when they sign up, so nobody is given a value by mistake.
alter table roomflare.profiles alter column gender drop default;

-- university_email is no longer used. The column stays for now because the site that is
-- running before this change is deployed still reads it.
