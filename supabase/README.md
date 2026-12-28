# Base Supabase

À faire dans un nouveau projet, distinct de celui du jardin.

1. SQL Editor : coller `0001_memoire.sql`, puis Run.
2. Authentication : désactiver l'inscription libre, puis créer un compte par personne (Users).
3. SQL Editor, pour chaque personne (remplacer l'adresse) :

```sql
insert into public.memoire_membres (user_id)
select id from auth.users where email = 'adresse@exemple.fr'
on conflict do nothing
returning user_id;
```

Une ligne doit s'afficher. Aucune ligne : l'adresse ne correspond à aucun compte, ou elle est déjà membre.

4. Donner à l'app l'adresse du projet et la clé publique `sb_publishable_` : voir « Publier » dans le README principal.

Ne jamais mettre la clé `service_role` (ou `sb_secret_`) dans l'app ou ici.
