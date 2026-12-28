-- CAJAC-Mémoire : schéma Supabase. Tout est préfixé « memoire_ » : il peut
-- occuper son propre projet, ou partager celui du jardin sans y toucher.
-- À coller une fois dans SQL Editor, puis Run. Peut être rejoué sans risque.
--
-- Accès : la clé publique de l'app ne suffit pas, et créer un compte non plus.
-- Il faut être inscrit dans memoire_membres, et chacun ne voit que ses lignes.
-- Les fiches des livres sont communes : les membres les lisent, seuls les
-- administrateurs les ajoutent.

-- 1. Membres -------------------------------------------------------------------
create table if not exists public.memoire_membres (
  user_id uuid primary key references auth.users (id) on delete cascade,
  admin boolean not null default false,
  ajoute_le timestamptz not null default now()
);

create or replace function public.memoire_est_membre() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.memoire_membres where user_id = (select auth.uid())) $$;

create or replace function public.memoire_est_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.memoire_membres where user_id = (select auth.uid()) and admin) $$;

create or replace function public.memoire_horodater() returns trigger
language plpgsql set search_path = ''
as $$ begin new.modifie_le := now(); return new; end $$;

-- 2. Données de chacun ------------------------------------------------------------
-- Une ligne par carte, histoire, révision, résultat ou réglage, au format déjà
-- utilisé sur l'appareil. « supprime » garde la trace d'un effacement pour les
-- autres appareils.
create table if not exists public.memoire_objets (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  magasin text not null check (magasin in ('paquets', 'cartes', 'etats', 'revisions', 'histoires', 'resultats', 'kv')),
  id text not null check (length(id) between 1 and 80),
  contenu jsonb,
  supprime boolean not null default false,
  modifie_le timestamptz not null default now(),
  primary key (user_id, magasin, id),
  check (supprime or contenu is not null),
  constraint memoire_taille check (contenu is null or octet_length(contenu::text) <= 500000)
);
create index if not exists memoire_objets_modifie on public.memoire_objets (user_id, modifie_le);

drop trigger if exists horodater on public.memoire_objets;
create trigger horodater before insert or update on public.memoire_objets for each row execute function public.memoire_horodater();

-- 3. Fiches des livres, communes à tous ---------------------------------------------
-- Une fiche = une leçon avec nos mots, ses exemples, ses questions et ses
-- passages sources (page, résumé, courte citation).
create table if not exists public.memoire_fiches (
  id text primary key check (id ~ '^[a-z0-9-]{3,60}$'),
  contenu jsonb not null,
  supprime boolean not null default false,
  modifie_le timestamptz not null default now(),
  constraint memoire_fiche_source check (supprime or coalesce(jsonb_array_length(contenu -> 'passages'), 0) > 0),
  constraint memoire_fiche_taille check (octet_length(contenu::text) <= 100000)
);
create index if not exists memoire_fiches_modifie on public.memoire_fiches (modifie_le);

drop trigger if exists horodater on public.memoire_fiches;
create trigger horodater before insert or update on public.memoire_fiches for each row execute function public.memoire_horodater();

-- 4. Droits ---------------------------------------------------------------------
alter table public.memoire_objets enable row level security;
drop policy if exists a_soi on public.memoire_objets;
create policy a_soi on public.memoire_objets for all to authenticated
  using (user_id = (select auth.uid()) and (select public.memoire_est_membre()))
  with check (user_id = (select auth.uid()) and (select public.memoire_est_membre()));
revoke all on public.memoire_objets from anon, authenticated;
grant select, insert, update, delete on public.memoire_objets to authenticated;

alter table public.memoire_fiches enable row level security;
drop policy if exists lire on public.memoire_fiches;
create policy lire on public.memoire_fiches for select to authenticated using ((select public.memoire_est_membre()));
drop policy if exists ajouter on public.memoire_fiches;
create policy ajouter on public.memoire_fiches for insert to authenticated with check ((select public.memoire_est_admin()));
drop policy if exists corriger on public.memoire_fiches;
create policy corriger on public.memoire_fiches for update to authenticated
  using ((select public.memoire_est_admin())) with check ((select public.memoire_est_admin()));
revoke all on public.memoire_fiches from anon, authenticated;
grant select, insert, update on public.memoire_fiches to authenticated;

-- Chacun voit s'il est membre. Personne ne s'ajoute depuis l'app.
alter table public.memoire_membres enable row level security;
drop policy if exists soi on public.memoire_membres;
create policy soi on public.memoire_membres for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.memoire_membres from anon, authenticated;
grant select on public.memoire_membres to authenticated;

revoke all on function public.memoire_est_membre(), public.memoire_est_admin() from public, anon;
grant execute on function public.memoire_est_membre(), public.memoire_est_admin() to authenticated;
