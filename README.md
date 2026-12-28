# CAJAC-Mémoire

Application web pour entraîner sa mémoire : leçons, tests, cartes tirées de vos documents, histoires pour retenir des données. Installable, utilisable hors ligne, synchronisée entre appareils.

```sh
npm install
npm run dev
npm run lint && npm test && npm run build && npm run e2e
```

- Conception : [docs/DESIGN.md](docs/DESIGN.md)
- Sources des méthodes : [docs/BASE_CONNAISSANCES.md](docs/BASE_CONNAISSANCES.md)
- Base en ligne : [supabase/README.md](supabase/README.md)

## Publier

1. Rendre le dépôt public (Pages l'exige sur un compte gratuit). Tout son contenu devient lisible par tous.
2. Settings > Pages > Source : GitHub Actions.
3. Settings > Secrets and variables > Actions > Variables : `VITE_SUPABASE_URL` et `VITE_SUPABASE_CLE` (clé `sb_publishable_`, jamais une clé secrète).
4. Fusionner dans `main`.
