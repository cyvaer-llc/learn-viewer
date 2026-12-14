-- Make profile ids unique and preferred name nullable.

alter table public.profiles alter column preferred_name drop not null;
alter table public.profiles add unique (owner_id, id);
