create table public.perfume_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null,
 brand text not null,
 note text,
 status text not null default 'pending',
 created_at timestamptz not null default now(),
 constraint perfume_requests_name_valid check (char_length(name) between 1 and 120 and name = btrim(regexp_replace(name, '[[:space:]]+', ' ', 'g'))),
 constraint perfume_requests_brand_valid check (char_length(brand) between 1 and 80 and brand = btrim(regexp_replace(brand, '[[:space:]]+', ' ', 'g'))),
 constraint perfume_requests_note_valid check (note is null or char_length(note) between 1 and 500),
 constraint perfume_requests_status_valid check (status in ('pending', 'accepted', 'declined'))
);
create unique index perfume_requests_owner_brand_name_idx on public.perfume_requests (user_id, lower(brand), lower(name));
create index perfume_requests_pending_created_at_idx on public.perfume_requests (created_at desc) where status = 'pending';
alter table public.perfume_requests enable row level security;
revoke all on table public.perfume_requests from public, anon, authenticated;
grant select on table public.perfume_requests to authenticated;
grant insert (name, brand, note) on table public.perfume_requests to authenticated;
grant select, insert, update, delete on table public.perfume_requests to service_role;
create policy "Users read own perfume requests" on public.perfume_requests for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users create own pending perfume requests" on public.perfume_requests for insert to authenticated with check ((select auth.uid()) = user_id and status = 'pending');
comment on table public.perfume_requests is 'Private catalogue suggestions awaiting review; never automatically added to perfumes.';
