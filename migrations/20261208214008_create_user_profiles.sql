-- create user profiles

create table public.profiles (
  id              bigint generated always as identity primary key,
  owner_id        text not null default auth.uid(),
  preferred_name  text not null,
  email           text not null,
  registered_at   timestamptz not null default now()
);
create index profiles_owner_id_idx on public.profiles (owner_id);

alter table public.profiles enable row level security;
create policy "own_select" on public.profiles for select to authenticated using ((select auth.uid()) = owner_id);
create policy "own_insert" on public.profiles for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "own_update" on public.profiles for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "own_delete" on public.profiles for delete to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.profiles to authenticated;
