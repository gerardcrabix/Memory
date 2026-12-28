# Mettre CAJAC-Mémoire en ligne, pas à pas

Libellés relevés le 28 décembre 2026 dans la documentation et le code publics de Supabase, et dans la documentation GitHub. Si un bouton a changé de nom, cherchez le mot le plus proche.

À la fin, vous aurez une adresse web, un compte par personne, et les mêmes données sur tous vos appareils.

**À garder sous la main** : un gestionnaire de mots de passe, et une note avec deux lignes vides, « Adresse du projet » et « Clé publique ».

---

## Avant tout : avez-vous une place libre dans Supabase ?

**L'offre gratuite est limitée à 2 projets actifs par personne**, toutes organisations confondues. Un projet en pause ne compte pas. Ouvrez https://supabase.com/dashboard et comptez vos projets actifs.

| Situation | Que faire | Coût |
|---|---|---|
| 0 ou 1 projet actif | Continuer en A1 | gratuit |
| 2 actifs, dont un qui ne sert plus | Mettre celui-là en pause (**Settings**, **General**), puis A1. Son application s'arrête. Il se relance pendant un an, ensuite ce n'est plus possible depuis Supabase : exportez ses données d'abord | gratuit |
| 2 actifs, tous deux utiles | Installer Mémoire dans le projet du jardin : **sauter A1**, faire A2 à A6 dans ce projet | gratuit |
| Vous voulez un projet séparé sans rien arrêter | Offre Pro | à partir de 25 $ par mois |

**Partager le projet du jardin.** Les tables ont des noms différents (`jardin_`, `memoire_`) et chaque app a sa propre liste de membres : un membre du jardin ne lit pas Mémoire, et inversement. Ce qui devient commun : les comptes (même e-mail et même mot de passe pour les deux apps), le réglage des inscriptions, l'espace de stockage de l'offre, et la mise en pause. En A4, ne recréez pas un compte qui existe déjà.

---

## Partie A. Supabase (la base de données)

### A1. Créer le projet

1. Ouvrez https://supabase.com/dashboard et connectez-vous.
2. Cliquez **New project**.
3. Remplissez :
   - **Name** : `cajac-memoire`
   - **Database Password** : cliquez pour en générer un, enregistrez-le dans votre gestionnaire. L'app ne s'en sert pas.
   - **Region** : `West EU (Paris)`, ou une autre région d'Europe.
   - **Data API** : laissez coché. L'app en a besoin.
   - **Grant API access to new tables automatically** : décochez. Notre script donne lui-même les droits utiles.
4. Cliquez **Create new project** et attendez que le projet soit prêt.

### A2. Créer les tables

1. Ouvrez [`supabase/0001_memoire.sql`](../supabase/0001_memoire.sql) sur GitHub et cliquez l'icône **Copy raw file**, en haut à droite du fichier.
2. Dans Supabase, menu de gauche : **SQL Editor**, puis une nouvelle requête.
3. Collez tout, puis **Run**.
4. Une fenêtre « Potential issue detected » peut s'ouvrir. C'est attendu : le script remplace ses propres règles s'il est rejoué. Il ne touche qu'aux éléments nommés `memoire_` : confirmez.

**Vérifier** : le résultat est « Success ». Dans **Table Editor**, trois tables existent : `memoire_membres`, `memoire_objets`, `memoire_fiches`.

### A3. Fermer les inscriptions

1. **Authentication**, puis **Sign In / Providers**.
2. Décochez **Allow new users to sign up**.
3. Cliquez **Save changes**.

Seuls les comptes que vous créez pourront se connecter.

### A4. Créer un compte par personne

1. **Authentication**, puis **Users**.
2. **Add user**, puis **Create new user**.
3. Saisissez l'e-mail et un mot de passe d'au moins 10 caractères. Laissez **Auto confirm user?** coché.
4. **Create user**. Recommencez pour chaque personne.

Chacun pourra changer son mot de passe dans l'app : Réglages, Compte et synchronisation.

### A5. Donner l'accès

Un compte seul n'ouvre rien : il faut l'inscrire comme membre.

Dans **SQL Editor**, pour **vous** (administrateur, vous pourrez importer les fiches des livres). Remplacez l'adresse :

```sql
insert into public.memoire_membres (user_id, admin)
select id, true from auth.users where email = 'votre-adresse@exemple.fr'
on conflict (user_id) do update set admin = true
returning user_id, admin;
```

Pour **chaque autre personne** :

```sql
insert into public.memoire_membres (user_id)
select id from auth.users where email = 'son-adresse@exemple.fr'
on conflict (user_id) do nothing
returning user_id;
```

**Vérifier** : une ligne s'affiche à chaque fois. Aucune ligne : l'adresse est mal écrite, ou la personne est déjà inscrite. Pour voir la liste :

```sql
select u.email, m.admin from public.memoire_membres m join auth.users u on u.id = m.user_id;
```

### A6. Noter l'adresse et la clé publique

1. Cliquez **Connect**, en haut du projet. L'adresse du projet a la forme `https://xxxxxxxx.supabase.co`. Notez-la, sans `/` à la fin.
2. **Settings**, puis **API Keys** : copiez la clé **publishable**, qui commence par `sb_publishable_`.

> **Ne copiez jamais** une clé `sb_secret_` ou `service_role`, ni ici, ni dans GitHub, ni dans une conversation : elle ignore toutes les protections. La clé publique, elle, est faite pour être visible.

---

## Partie B. GitHub (le code et la mise en ligne)

Le dépôt existe déjà : https://github.com/gerardcrabix/Memory

### B1. Protéger votre adresse e-mail

Dans un dépôt public, l'adresse attachée à chaque enregistrement est visible.

1. Cliquez votre photo, puis **Settings**, puis **Emails**.
2. Activez **Keep my email addresses private**.

Ce réglage vaut pour la suite. Le tout premier enregistrement du dépôt contient déjà votre adresse : **faites-le corriger par Claude avant l'étape B4.**

### B2. Donner l'adresse et la clé à l'app

> **Déjà fait** : l'adresse et la clé publique sont dans `src/donnees/projet.js`. Cette étape ne sert que pour changer de projet Supabase.

1. Dans le dépôt : **Settings**, puis **Secrets and variables**, puis **Actions**.
2. Onglet **Variables** (pas « Secrets »).
3. **New repository variable**, deux fois :

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | l'adresse notée en A6 |
| `VITE_SUPABASE_CLE` | la clé `sb_publishable_…` |

4. **Add variable** à chaque fois. Les noms doivent être identiques à la lettre près.

### B3. Mettre l'app dans `main`

Le site est construit à partir de la branche `main`. L'app est pour l'instant dans une branche de travail.

- **Le plus simple** : demandez à Claude de le faire, en même temps que la correction de B1.
- **Par vous-même** : onglet **Pull requests**, **New pull request**, base `main`, compare `claude/wizardly-goodall-0wez5a`, **Create pull request**, puis **Merge pull request**.

### B4. Rendre le dépôt public

GitHub Pages l'exige avec un compte gratuit. Le code, les 16 leçons, la documentation et l'historique deviennent lisibles par tous. Vos cartes, vos résultats et les fiches de vos livres n'y sont pas : ils sont dans Supabase.

1. **Settings** du dépôt, page **General**, tout en bas : **Danger Zone**.
2. **Change visibility**, puis choisissez **public**.
3. Confirmez : **I have read and understand these effects**, puis **Make this repository public**.

### B5. Activer GitHub Pages

1. **Settings**, puis **Pages**.
2. Sous **Build and deployment**, **Source** : choisissez **GitHub Actions**.

### B6. Lancer la publication

1. Onglet **Actions**, puis **Vérifier et publier** dans la liste de gauche.
2. **Run workflow**, branche `main`, puis **Run workflow**.
3. Attendez deux coches vertes : `verifier`, puis `publier`.

Votre app est à cette adresse : **https://gerardcrabix.github.io/Memory/**

Ensuite, chaque changement dans `main` se publie tout seul si les tests passent.

---

## Partie C. Sur chaque appareil

1. Ouvrez l'adresse de l'app.
2. Installez-la :
   - **iPhone, iPad** : dans Safari, Partager, puis « Sur l'écran d'accueil ».
   - **Android** : dans Chrome, menu à trois points, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».
   - **Ordinateur** : dans Chrome ou Edge, icône d'installation dans la barre d'adresse.
3. Icône de réglages en haut à droite, **Compte et synchronisation**, connectez-vous.

**Vérifier** : créez une histoire sur le téléphone, puis touchez **Synchroniser** dans les réglages de chaque appareil. L'histoire apparaît sur l'autre.

---

## Partie D. Ajouter un livre

1. Envoyez le PDF ou l'EPUB à Claude dans la conversation. **Ne le déposez pas dans GitHub** : le dépôt est public.
2. Claude vous rend un fichier de fiches `.json`. Relisez-en quelques-unes.
3. Dans l'app, avec votre compte administrateur : **Réglages**, **Fiches des livres**, **Importer des fiches (JSON)**.
4. Les leçons arrivent dans Théorie, les questions dans Formation, pour tous les membres.

Un fichier d'essai avec un livre fictif existe : [`tests/fiches-essai.json`](../tests/fiches-essai.json). Importez-le pour vérifier la chaîne, puis touchez **Retirer**.

---

## En cas de problème

| Message ou symptôme | Cause probable | Que faire |
|---|---|---|
| « La base en ligne n'est pas encore reliée » | Variables absentes ou mal nommées | Refaire B2, puis B6 |
| « la base n'est pas prête » | Script SQL non exécuté | Refaire A2 |
| « pas inscrit comme membre » | A5 oublié pour ce compte | Refaire A5 |
| « e-mail ou mot de passe incorrect » | Faute de frappe, ou compte créé dans un autre projet | Vérifier dans Authentication, Users |
| « base injoignable » | Adresse fausse, ou projet en pause | Vérifier la variable, puis ouvrir Supabase |
| `publier` est ignoré dans Actions | Dépôt encore privé, ou autre branche que `main` | B4, puis B6 |
| `publier` échoue | Pages non activé | B5, puis B6 |
| L'ancienne version reste affichée | L'app garde une copie hors ligne | Fermer, rouvrir, toucher « Mettre à jour » |

**Projet en pause.** Sur l'offre gratuite, Supabase met en pause un projet trop peu utilisé pendant 7 jours, après un e-mail d'avertissement. L'app continue sur l'appareil et les changements attendent. Pour relancer, ouvrez le projet dans Supabase et restaurez-le (possible pendant un an).

**Sauvegarde.** Exportez de temps en temps vos données : Réglages, Sauvegarde, Tout exporter. Chaque personne le fait pour elle.

**Sources** : [clés API](https://supabase.com/docs/guides/getting-started/api-keys), [réglages des comptes](https://supabase.com/docs/guides/auth/general-configuration), [mise en pause](https://supabase.com/docs/guides/platform/free-project-pausing), [limite de deux projets](https://supabase.com/docs/guides/platform/billing-faq), [tarifs](https://supabase.com/pricing), [variables GitHub](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-variables), [visibilité d'un dépôt](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility), [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
