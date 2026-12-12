# Study Algo — Portfolio évolutif (Algorithmique et Complexité)

Site statique : 8 leçons + bilan final, lisible par tous, éditable en ligne par l'étudiant connecté.
Aucune ligne de code à écrire pour ajouter ou modifier une leçon.

## Utilisation au quotidien
1. Ouvrir le site → **Espace étudiant** → saisir ton **code d'accès**.
2. Aller sur l'onglet de la leçon → **Modifier** → remplir → **Enregistrer**. C'est en ligne.
3. Le brouillon est sauvegardé automatiquement sur l'appareil pendant la saisie.
4. Menu **Mode édition** : modifier ton nom et la présentation, exporter en JSON ou SQL, importer un JSON.

Mise en forme dans les champs : `**gras**`, `*italique*`, listes `- `, formules `$O(n \log n)$` (KaTeX).

## Structure
```
index.html          page unique (onglets via #/lecon/N, #/bilan)
config.js           URL + clé publique Supabase (vide = mode local)
assets/core.js      logique pure (progression, export SQL, import JSON) — testée
assets/store.js     persistance Supabase / localStorage
assets/app.js       interface et routage
assets/seed.js      contenu initial de la Leçon 1
supabase/schema.sql tables, règles de sécurité (RLS), données initiales
tests/              npm test
```

## Sécurité
- Lecture publique ; écriture réservée à ton compte (règles RLS sur l'identifiant utilisateur).
- Les inscriptions publiques sont désactivées dans Supabase : personne d'autre ne peut créer de compte.
- La clé « anon » dans `config.js` est publique par conception.

## Héberger sur GitHub Pages
1. Créer un dépôt vide sur GitHub (ex. `study-algo`, public).
2. `git remote add origin https://github.com/<ton-compte>/study-algo.git` puis `git push -u origin main`.
3. Sur GitHub : **Settings → Pages → Source : Deploy from a branch → main / (root)**.
4. Le site est en ligne sur `https://<ton-compte>.github.io/study-algo/` (1 à 2 minutes).

Les modifications de leçons ne demandent **aucun nouveau push** : elles sont enregistrées dans Supabase.

En local : `python -m http.server 5173` puis http://localhost:5173.

## Code d'accès
- Avec Supabase : le code d'accès est le mot de passe du compte étudiant (`editorEmail` dans `config.js`).
  5 erreurs → blocage temporaire, en plus des limites de Supabase.
- Sans Supabase (mode local) : le code est vérifié via son empreinte SHA-256 (`localCodeHash`).

## Tester
`npm test`
