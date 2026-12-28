-- Imite ce que Supabase fournit d'office. Pour les tests seulement.
create role anon nologin;
create role authenticated nologin;
create schema auth;
grant usage on schema auth, public to anon, authenticated;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
alter default privileges in schema public grant all on tables to anon, authenticated;
insert into auth.users values
  ('00000000-0000-0000-0000-000000000001', 'alice@exemple.fr'),
  ('00000000-0000-0000-0000-000000000002', 'bruno@exemple.fr'),
  ('00000000-0000-0000-0000-000000000003', 'intrus@exemple.fr');
