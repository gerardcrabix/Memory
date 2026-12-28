# Fiches des livres

Chemin d'un livre : PDF ou EPUB confié à Claude, lot JSON, import dans l'app (Réglages, Fiches des livres), table `memoire_fiches`. Chaque fiche devient une leçon dans Théorie, ses questions un test dans Formation.

**Les livres et les lots ne vont jamais dans ce dépôt** : il est public. Les dossiers `livres/` et `lots/` sont ignorés par Git.

Le prompt prêt à coller est dans [`PROMPT-LIVRES.md`](PROMPT-LIVRES.md).

## Règles de préparation

1. Une fiche par idée ou méthode. Uniquement ce qui est dans le livre.
2. `principe`, `etapes`, `resume` : reformulés. `citation` : exacte, 250 caractères au plus.
3. Chaque passage porte sa page, ou sa section pour un EPUB.
4. `exemples` : ceux du livre, reformulés. Un exemple inventé le dit dans `note`.
5. Au moins 3 questions par fiche, avec d'autres données que celles des exemples. Une erreur proposée doit être plausible et réellement fausse d'après le livre.
6. Chaque question se comprend seule, dans un test mélangé : nommer la méthode, rappeler la règle utile, écrire une phrase complète. Pas de « la règle du cours » ni de « que donne le milieu ? ».
7. En cas de désaccord avec une leçon de l'app, le dire dans `piege` avec la source.
8. Avant de livrer : `npm run fiches -- lots/livre.json livres/livre.txt` retrouve chaque citation dans le texte du livre. Le contrôle ne dit pas si une question est bien posée : relire.

## Format

Modèle complet, avec un livre fictif : [`tests/fiches-essai.json`](../tests/fiches-essai.json).

| Champ | Contenu |
|---|---|
| `livre` | `id` court (minuscules, chiffres, tirets), `titre`, `auteur`, `annee` |
| `fiches[].id` | commence par l'`id` du livre : `martinez-01` |
| `titre`, `principe` | obligatoires |
| `etapes`, `piege` | facultatifs |
| `exemples` | liste de `{ titre, note, items: [{ t, s }] }` |
| `passages` | au moins un `{ page, resume, citation }` |
| `questions` | au moins 3 : `question`, `options` ou `reponses`, `explication`, `memoriser` facultatif |

Réimporter une fiche de même `id` la remplace. Une question dont l'énoncé change repart à zéro dans les révisions.
