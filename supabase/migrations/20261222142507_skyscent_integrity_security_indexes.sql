-- SkyScent: tighten integrity and privileges without deleting data.
set local lock_timeout = '5s';

alter table public.perfumes
  alter column created_at set not null,
  add constraint perfumes_valid_temperature_range check (temp_min <= temp_max),
  add constraint perfumes_nonempty_identity check (btrim(name) <> '' and btrim(brand) <> ''),
  add constraint perfumes_valid_seasons check (
    cardinality(season) > 0 and array_position(season, null) is null
    and season <@ array['spring','summer','autumn','winter']::text[]
  ),
  add constraint perfumes_nonempty_notes check (cardinality(notes) > 0 and array_position(notes, null) is null),
  add constraint perfumes_nonempty_weather check (cardinality(weather_conditions) > 0 and array_position(weather_conditions, null) is null);

create unique index perfumes_unique_brand_name_idx on public.perfumes (lower(btrim(brand)), lower(btrim(name)));

alter table public.collection
  alter column user_id set not null,
  alter column perfume_id set not null,
  alter column created_at set not null;
alter table public.favorites
  alter column user_id set not null,
  alter column perfume_id set not null,
  alter column created_at set not null;
alter table public.perfume_history
  alter column user_id set not null,
  alter column perfume_id set not null,
  alter column worn_at set not null;
alter table public.reviews
  alter column user_id set not null,
  alter column perfume_id set not null,
  alter column rating set not null,
  alter column created_at set not null,
  alter column updated_at set not null;
alter table public.profiles
  alter column updated_at set not null,
  alter column onboarding_completed set not null;

-- Indexes serve foreign keys and common history/review queries.
create index collection_perfume_id_idx on public.collection (perfume_id);
create index favorites_perfume_id_idx on public.favorites (perfume_id);
create index perfume_history_perfume_id_idx on public.perfume_history (perfume_id);
create index perfume_history_user_worn_at_idx on public.perfume_history (user_id, worn_at desc);
create index reviews_perfume_created_at_idx on public.reviews (perfume_id, created_at desc);

-- Keep catalog and reviews readable, but restrict account-specific operations.
-- TRUNCATE/TRIGGER/REFERENCES are not needed by either client role.
revoke truncate, trigger, references on table public.perfumes, public.collection, public.favorites, public.perfume_history, public.profiles, public.reviews from anon, authenticated;
revoke insert, update, delete on table public.perfumes from anon, authenticated;
revoke insert, update, delete on table public.reviews from anon;
revoke select, insert, update, delete on table public.collection, public.favorites, public.perfume_history, public.profiles from anon;
revoke update on table public.favorites, public.perfume_history from authenticated;
revoke delete on table public.profiles from authenticated;

alter policy "Lecture publique" on public.perfumes to anon, authenticated using (true);
alter policy "Lecture publique des avis" on public.reviews to anon, authenticated using (true);

alter policy "Utilisateur ajoute à sa collection" on public.collection to authenticated with check ((select auth.uid()) = user_id);
alter policy "Utilisateur supprime de sa collection" on public.collection to authenticated using ((select auth.uid()) = user_id);
alter policy "Utilisateur voit sa collection" on public.collection to authenticated using ((select auth.uid()) = user_id);
-- Retain compatibility with the existing client's bulk upsert (own rows only).
create policy "Utilisateur met à jour sa collection" on public.collection for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

alter policy "Utilisateur ajoute ses favoris" on public.favorites to authenticated with check ((select auth.uid()) = user_id);
alter policy "Utilisateur supprime ses favoris" on public.favorites to authenticated using ((select auth.uid()) = user_id);
alter policy "Utilisateur voit ses favoris" on public.favorites to authenticated using ((select auth.uid()) = user_id);

alter policy "Utilisateur ajoute à son historique" on public.perfume_history to authenticated with check ((select auth.uid()) = user_id);
alter policy "Utilisateur supprime son historique" on public.perfume_history to authenticated using ((select auth.uid()) = user_id);
alter policy "Utilisateur voit son historique" on public.perfume_history to authenticated using ((select auth.uid()) = user_id);

alter policy "Utilisateur met à jour son profil" on public.profiles to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
alter policy "Utilisateur modifie son profil" on public.profiles to authenticated with check ((select auth.uid()) = id);
alter policy "Utilisateur voit son profil" on public.profiles to authenticated using ((select auth.uid()) = id);

alter policy "Utilisateur crée son avis" on public.reviews to authenticated with check ((select auth.uid()) = user_id);
alter policy "Utilisateur modifie son avis" on public.reviews to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
alter policy "Utilisateur supprime son avis" on public.reviews to authenticated using ((select auth.uid()) = user_id);

-- Called by the auth.users trigger, not by public clients.
revoke execute on function public.create_profile_on_signup() from public, anon, authenticated;
