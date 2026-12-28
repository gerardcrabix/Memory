# CAJAC-Mémoire : conception

Même architecture et même apparence que Jardin-CAJAC, dans un dépôt distinct. Le projet Supabase peut être séparé, ou partagé avec celui du jardin (tables et membres restent séparés).
Les sections 1 à 3 décrivent ce qui est construit. Ce qui ne l'est pas est en section 7.

## 1. Modules

| Onglet | Rôle |
|---|---|
| Aujourd'hui | Cartes à revoir, prévision sur 15 jours, prochaine leçon, derniers tests |
| Théorie | 16 leçons avec exemples, sans question notée |
| Formation | 48 questions : par leçon, test mélangé, examen de 40 réussi à 35 |
| Documents | Cartes tirées des textes de l'utilisateur, validées une par une |
| Histoires | Une scène par donnée, ton Sérieux ou Borderline, puis test |
| Réglages (icône) | Compte, synchronisation, fiches des livres, sauvegarde, images des chiffres |

## 2. Règles de fonctionnement

**Révision espacée.** Algorithme FSRS (`ts-fsrs`), au jour près. 10 nouvelles cartes par jour au plus. Une question de Formation ratée entre dans les révisions.

**Cartes.** Choix unique, choix multiples (toutes les bonnes réponses, elles seules) ou réponse tapée. Chaque carte porte une citation. L'app vérifie que la citation est présente, pas qu'elle est exacte : c'est l'utilisateur qui compare, d'où l'étape Garder / Écarter.

**Histoires.** L'app vérifie que chaque donnée a sa scène, dans l'ordre. Borderline demande une fois de confirmer sa majorité. Restent exclus : la sexualisation de mineurs, la haine visant un groupe, l'humiliation ou la sexualisation de personnes réelles.

**Claude reste hors de l'app**, comme dans Jardin. L'app copie une demande prête, l'utilisateur la colle dans Claude, puis colle la réponse dans l'app. Aucune clé d'IA à payer ni à protéger.

**Leçons et tests sont séparés.**
- **Théorie** contient les 16 leçons : principe, étapes, exemples travaillés, piège. Aucune question notée.
- **Formation** contient les tests : une série de 3 questions par leçon, un test mélangé de 10 questions, un examen de 40 questions réussi à 35. Ils s'ouvrent sans avoir lu la leçon.
- Un test reprend les tables à connaître (chiffres, lettres, personnages) mais pas les exemples de la leçon : sinon il mesurerait le souvenir de l'exemple, pas la maîtrise de la méthode.
- Trois formes de question : choix unique, réponse tapée, données à mémoriser puis à restituer une fois cachées.
- À l'examen, la correction n'arrive qu'à la fin et renvoie chaque erreur à sa leçon.

### Programme de méthodes

Plan tiré de `docs/BASE_CONNAISSANCES.md`, qui donne pour chaque méthode la source, le statut de vérification et la leçon. Les ouvrages déposés viendront le préciser.

| À retenir | Méthode | Principe | Niveau |
|---|---|---|---|
| Code, numéro court | Chiffres en images | Un objet par chiffre, de forme proche : 1 bougie, 2 cygne, 3 trident, 4 trèfle | Débutant |
| Liste de courses, étapes | Histoire en chaîne | Chaque objet agit sur le suivant | Débutant |
| Liste numérotée | Liste d'accroche | Les images des chiffres servent de crochets : l'élément 2 rencontre le cygne | Débutant |
| Liste longue, discours | Palais de mémoire | Une image par lieu, sur un trajet connu | Intermédiaire |
| Dates, longs nombres | Système majeur | Chaque chiffre a ses consonnes, le nombre devient un mot | Intermédiaire |
| Noms et visages | Nom transformé en image | L'image du nom est accrochée à un trait du visage | Intermédiaire |
| Vocabulaire étranger | Mot-clé | Un mot français de son proche, mis en scène avec le sens | Intermédiaire |
| Très longs nombres, cartes | Personnage, action, objet | Trois éléments par scène | Avancé |
| Série de chiffres ou de lettres | Regroupement | Des paquets courts qui ont un sens | Débutant |
| Liste courte de noms connus | Acronyme, acrostiche | Les initiales forment un mot ou une phrase | Débutant |
| Seconde liste numérotée | Chiffres qui riment | Un mot par chiffre, de même son | Débutant |
| Nombres de quatre chiffres | Système Dominic | Deux chiffres = une personne, deux chiffres = son action | Avancé |
| Cours, idée | Feynman, entrelacement, double codage, carte heuristique | Comprendre avant de retenir | Débutant |
| Cours, texte, concept | Auto-test et espacement | Retrouver de tête, à intervalles croissants | Socle de tout |

### Limite à enseigner avec chaque méthode

| Méthode | Limite affichée dans la leçon |
|---|---|
| Histoire en chaîne | Un maillon perdu peut faire perdre la suite |
| Liste d'accroche | Les mêmes crochets sur deux listes proches se mélangent |
| Palais de mémoire | Des lieux trop semblables se confondent |
| Noms et visages | Un trait changeant (cheveux, lunettes) est un mauvais support |
| Mot-clé | Utilité générale jugée faible par Dunlosky et al. (2013) ; à réserver aux mots qui résistent |
| Personnage, action, objet | 300 éléments à apprendre pour une table complète |

### Règles d'une bonne scène de chiffres

1. Les objets apparaissent dans l'ordre du numéro.
2. Ils se touchent ou agissent l'un sur l'autre.
3. Aucun chiffre parasite dans le récit (« à 2 cm », « deux pas »).
4. Quatre chiffres par scène au plus, chaque scène dans un lieu distinct.
5. Un chiffre répété devient un objet dédoublé ou géant, choix à fixer par l'utilisateur.

0 ballon et 8 sablier viennent de la base de connaissances. 5 main, 6 cerise, 7 faux et 9 raquette sont des propositions. Chaque utilisateur peut remplacer les dix dans Réglages.

**Livres.** Claude lit le PDF ou l'EPUB hors de l'app et rend un lot de fiches JSON : leçon, exemples, questions, passages avec page. Règles et format : [FICHES.md](FICHES.md). L'import refuse une fiche sans source ou avec moins de 3 questions.

**Documents personnels.** L'app lit elle-même le PDF, l'EPUB ou le texte, sur l'appareil ; le fichier n'est pas conservé. On choisit un passage (150 000 caractères au plus), et une carte dont la citation n'est pas mot pour mot dans ce passage est écartée. Pour un PDF en images, l'app découpe chaque image, Claude lit sa légende et situe la réponse écrite dessus, l'app la cache. La carte se pose dans les deux sens : image vers valeur, ou valeur vers image parmi quatre.

## 3. Architecture

- **Client** : React, Vite, application installable (PWA), HashRouter. Mêmes couleurs, polices et composants que Jardin.
- **Stockage** : IndexedDB est la référence, tout marche hors ligne. Chaque changement attend dans `synchro` puis part vers Supabase. En cas de conflit, la dernière écriture l'emporte.
- **Supabase** : comptes et Postgres. `memoire_objets` garde les données de chacun, `memoire_fiches` les fiches des livres, communes à tous. Un objet JSON par ligne.
- **GitHub** : un workflow vérifie chaque push, et publie `main` sur GitHub Pages si le dépôt est public.

### Ce qui diffère de Jardin

| Sujet | Jardin | Mémoire | Raison |
|---|---|---|---|
| Données en ligne | partagées entre membres | une ligne appartient à un compte | cartes et résultats sont personnels |
| Import des fiches | tout membre | administrateurs | un import touche tous les membres |
| Base sur l'appareil | une | une par compte | deux personnes peuvent partager un téléphone |
| Clé de session | celle de Jardin | `cajac-memoire-session` | Pages sert les deux apps sous la même origine |

Les données créées sans compte rejoignent le premier compte qui se connecte sur l'appareil. À la déconnexion, la base locale du compte est effacée si tout est parti ; sinon elle attend sa prochaine connexion, non chiffrée, sur l'appareil.

## 4. Accès

Sur invitation : un compte sans ligne dans `memoire_membres` ne lit et n'écrit rien. La personne qui administre le projet Supabase peut lire toutes les données depuis sa console.

## 5. Tests

- `npm test` : règles de calcul, contrôle des lots, règles d'accès dans un vrai Postgres embarqué.
- `npm run e2e` (après `npm run build`) : parcours complet, lisibilité à 320, 390 et 1280 px, clair et sombre, hors ligne ; puis deux comptes sur plusieurs appareils. La connexion et la passerelle REST y sont imitées, pas celles de Supabase.

## 6. Décisions prises

- Plusieurs utilisateurs, projet Supabase séparé, documents non confidentiels.
- Leçons dans Théorie, tests dans Formation.
- Dépôt public et GitHub Pages, comme Jardin.
- Livres traités par Claude hors de l'app, en fiches JSON.

## 7. Pas construit

- Appel direct à Claude dans la version finale : demande une clé payante et une fonction serveur. La version d'essai le fait avec le compte Claude de la personne ; ailleurs, l'app prépare la demande à copier.
- Lecture des PDF scannés (images sans texte).
- Droits d'auteur : reformuler les méthodes, citer court avec la source, ne jamais diffuser les fichiers, ni les mettre dans le dépôt.
