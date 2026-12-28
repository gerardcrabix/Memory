# Mémoire : proposition de design

Statut : proposition à valider, aucun code applicatif écrit.
Maquette cliquable (lien privé) : https://claude.ai/artifact/HbkJm2N3S9oN9TWhPsRMom

## 1. Principe

Une seule boucle, commune à tous les modules : **lire, se tester, corriger avec la source, revoir au bon moment.**
Théorie, Formation, Documents et Histoires produisent tous le même objet, la carte. Il n'y a donc qu'un moteur de révision à construire.

| Module | Entrée | Sortie | Écran |
|---|---|---|---|
| Théorie | PDF et EPUB de référence fournis par l'utilisateur | Leçons courtes avec exemples, chaque idée liée au livre et à la page (ou à la section pour un EPUB) | Théorie |
| Bibliothèque des méthodes | Livres et études déposés, nouvelles études proposées | Sources du cours, classées Expert ou Recherche | Bibliothèque des méthodes |
| Formation | Leçons de la théorie | Tests indépendants : par leçon, mélangé, examen | Formation, Un test en cours |
| Documents | Fichiers personnels | Cartes A/B/C/D ou réponse libre, validées avant révision | Mes documents, Carte de révision |
| Histoires | Liste de données | Une scène par donnée, ton Sérieux ou Borderline, puis test | Histoires |

## 2. Règles de fonctionnement

**Cartes façon code de la route.** Quatre réponses, une ou plusieurs justes. Toutes les bonnes réponses sont exigées. La correction explique chaque option et cite le passage.
Les examens reprennent le barème du code : 40 questions, 35 bonnes réponses. La durée par question est un réglage.

**Du QCM à la réponse libre.** Reconnaître une réponse est plus facile que la retrouver. Une carte réussie plusieurs fois en QCM passe en réponse libre.

**Révision espacée.** Algorithme FSRS (bibliothèque libre `ts-fsrs`). Une erreur impose la note « à revoir » ; une réussite laisse choisir Difficile, Bien ou Facile. Les délais de la maquette sont des exemples, pas une sortie de FSRS.

**Aucune carte sans preuve.** L'IA doit rendre une citation exacte avec chaque carte. Le serveur la recherche dans le texte extrait (espaces, apostrophes et césures normalisés). Introuvable : la carte est rejetée. Ce contrôle prouve que la citation existe, pas que la question est bien posée : d'où l'étape Garder / Écarter.
Un PDF scanné n'a pas de texte à comparer. Ses cartes sont signalées et demandent une relecture humaine.

**Histoires.** Le serveur vérifie que chaque donnée a une scène, dans l'ordre. L'utilisateur peut régénérer une scène seule.
- Sérieux : images nettes, partageables au travail.
- Borderline : absurde, trash, humour noir, vulgarité, sans filtre de ton. Restent exclus : toute sexualisation de mineurs, la haine visant un groupe, l'humiliation ou la sexualisation de personnes réelles. Le modèle d'IA a aussi ses propres refus, que l'application ne contourne pas : elle propose alors une autre version.
- L'application étant multi-utilisateur, Borderline est désactivé par défaut et chaque compte l'active en confirmant être majeur.

**Bibliothèque des méthodes.** Le cours ne s'écrit qu'à partir de sources déposées ou acceptées.
- Dépôt de PDF et d'EPUB sans verrou numérique (DRM).
- Veille : recherche périodique de nouvelles études. Chacune est proposée, jamais ajoutée seule.
- Deux étiquettes : Expert (ce qu'un praticien recommande) et Recherche (ce qui a été mesuré). En cas de désaccord, la leçon montre les deux.
- Exemple de désaccord : Dunlosky et al. (2013) classent l'auto-test et l'espacement en utilité élevée, mais le mot-clé mnémotechnique et l'imagerie pour l'apprentissage de textes en utilité faible. Conséquence : les histoires servent aux listes et données arbitraires, et finissent toujours par un test.

**Leçons et tests sont séparés.**
- **Théorie** contient les 16 leçons : principe, étapes, exemples travaillés, piège. Aucune question notée. Le sommaire des leçons reste visible sur chaque page.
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

0 ballon et 8 sablier viennent de la base de connaissances. 5 main, 6 cerise, 7 faux et 9 raquette sont des propositions. Chaque utilisateur peut remplacer les dix, dans une table `images_chiffres` (`user_id`, chiffre, objet).

## 3. Architecture

- **Client** : application web installable (PWA), React, TypeScript, Vite.
- **Supabase** : Auth, Postgres, Storage (bucket privé), Edge Functions.
- **IA** : appelée uniquement depuis les Edge Functions. La clé reste dans les secrets Supabase. Modèle configurable.

Chemin d'un document :

1. Le navigateur extrait le texte (pdf.js pour PDF, décompression et XHTML pour EPUB), avec page ou section.
2. Le fichier va dans Storage, les passages dans `passages`.
3. Une tâche par section est placée dans `jobs`.
4. Une Edge Function traite une tâche à la fois, génère, contrôle les citations, enregistre.
5. L'utilisateur valide les cartes.

L'extraction côté navigateur et le découpage en tâches ont une raison : les Edge Functions sont limitées à 256 Mo de mémoire, 2 s de calcul, et 150 s de durée en offre gratuite (400 s en payant). Un livre entier ne passerait pas en un appel.
Source : https://supabase.com/docs/guides/functions/limits

## 4. Données

Plusieurs comptes, deux espaces :

- **Personnel** : documents, cartes, histoires, révisions. Chaque table porte `user_id` et une règle RLS `user_id = auth.uid()`. Même règle sur Storage, par dossier utilisateur.
- **Commun** : leçons et exercices, lisibles par tous les comptes, modifiables par les administrateurs. Les fichiers des livres ne sont lisibles que par les administrateurs.

Un quota mensuel d'appels IA par compte évite qu'un utilisateur consomme le budget de tous.

| Table | Colonnes principales |
|---|---|
| `profils` | `user_id`, rôle (membre, admin), `borderline_actif`, quota IA |
| `sources` | titre, auteur, année, nature (expert, recherche), statut (proposee, acceptee, ignoree), `document_id` |
| `documents` | titre, auteur, `role` (theorie, personnel), format, chemin Storage, statut, `texte_extrait` (oui, non) |
| `passages` | `document_id`, ordre, page ou section, texte |
| `lecons` | `document_id`, chapitre, contenu, ordre |
| `lecon_sources` | `lecon_id`, `passage_id`, citation |
| `cartes` | `origine` (document, formation, histoire), `passage_id`, type (qcm, libre), question, options (jsonb : texte, juste, explication), réponse, citation, `citation_verifiee`, statut (a_valider, gardee, ecartee) |
| `etats_carte` | `carte_id`, stabilité, difficulté, échéance, état FSRS |
| `revisions` | `carte_id`, date, réponse donnée, juste, note, durée (journal, jamais modifié) |
| `sessions` | type (revision, serie, examen), début, fin, score |
| `histoires` | titre, ton, données d'origine |
| `scenes` | `histoire_id`, ordre, donnée, texte |
| `jobs` | `document_id`, type, statut, tentatives, erreur |

## 5. Direction visuelle

Signalétique routière, en clin d'œil au code : bleu `#0B3D91`, jaune `#FFC61A`, encre `#0F1A2E`, fond blanc. Police Overpass, inspirée du lettrage autoroutier américain.
Le jaune signale ce qui demande une action, et le ton Borderline. Vert et rouge sont réservés à la correction, toujours accompagnés d'un mot.

## 6. Ordre de construction

1. Comptes et rôles, base, import d'un document, cartes validées, révision espacée.
2. Histoires, deux tons, test à données cachées.
3. Bibliothèque des méthodes, puis Théorie à partir des livres déposés.
4. Formation et mode examen.

Le premier lot est utilisable seul. La théorie attend les livres : l'écrire sans eux reviendrait à inventer le cours.

## 7. Décisions prises

- Plusieurs utilisateurs.
- Nouveau projet Supabase, à créer.
- Documents non confidentiels. Un avertissement reste affiché à l'import, car d'autres utilisateurs pourraient en déposer.
- Borderline sans filtre de ton, avec les exclusions de la section 2.

## 8. À décider

- **Accès** : sur invitation ou inscription libre ?
- **Droits d'auteur** : le cours sera lu par plusieurs personnes. Il reformule les méthodes, cite court avec la source et ne diffuse jamais les fichiers. Une diffusion publique ou payante demande un avis juridique.
