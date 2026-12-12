# Design — Portfolio Évolutif (Algorithmique et Complexité)

Date : 2026-12-12 · Source : `cahier_des_charges_portfolio_volutif_algorithmique_2.md`

## Intention
Un portfolio public, lisible par tous (enseignant, recruteurs, pairs), que l'étudiant enrichit chaque
semaine **depuis le site**, sans jamais toucher au code. Les visiteurs lisent ; l'étudiant connecté
lit **et** modifie.

## Objectifs
- Accueil : présentation + tableau de progression des 8 leçons + accès rapide.
- 8 onglets « Leçon 1 » à « Leçon 8 » pré-créés, chacun avec un titre et les 4 rubriques du canevas :
  journal réflexif (5–10 lignes), synthèse, application pratique, auto-évaluation (3 points fixes).
- Onglet « Bilan Final » avec ses 4 axes.
- Espace étudiant : connexion → boutons « Modifier » sur chaque page, sauvegarde instantanée.
- Leçon 1 remplie dès la semaine 1 (premier jet rédigé, modifiable).
- Export / import JSON et export SQL (exigence du cahier).

## Non-objectifs
- Pas de comptes multiples / inscription publique : un seul auteur.
- Pas de CMS générique : le canevas est fixe (titre + 4 rubriques).

## Anti-objectifs (échec même si ça marche)
- Couleurs criardes, dégradés violets, look « généré par IA ».
- Un visiteur qui peut modifier le contenu.
- Devoir modifier du code pour ajouter/mettre à jour une leçon.

## Approches considérées
| Approche | Pour | Contre |
|---|---|---|
| **A. Site statique + Supabase (retenue)** | Contenu partagé en ligne, auth intégrée, sécurité par règles RLS ; reste un site statique hébergeable partout | Dépend d'un service externe (gratuit) |
| B. 100 % local + fichier JSON déposé | Zéro service externe | Les visiteurs ne voient rien sans redéploiement manuel chaque semaine |
| C. Framework (Next.js) + backend | Puissant | Contredit « fichier autonome auto-hébergeable », surdimensionné |

Choix de l'étudiant : A (« tout le monde peut accéder, moi je me connecte pour éditer »).

## Technique (mes choix)
- **Un seul `index.html`** + `config.js` (URL + clé publique Supabase), HTML/CSS/JS sans build,
  `supabase-js` via CDN. Navigation par onglets avec routes `#/lecon/3` (liens partageables).
- **Données Supabase** : table `lessons` (numéro, titre, journal, synthèse, application,
  maîtrise, à améliorer, stratégie, mis à jour le) et table `bilan` (4 champs).
  RLS : lecture publique, écriture réservée à l'utilisateur authentifié (l'étudiant).
- **Connexion** : e-mail + mot de passe Supabase (compte créé une fois, inscriptions désactivées).
- **Secours local** : brouillon auto-sauvé en localStorage ; si Supabase n'est pas configuré, le site
  fonctionne en mode local (pratique pour tester).
- **Contenu enrichi** : Markdown léger + formules KaTeX ($O(n \log n)$).
- Compteur de lignes indicatif sur le journal (5–10 lignes).
- Progression : une leçon est « complète » quand ses rubriques sont remplies ; barre + statut par carte.

## Look (direction UI/UX Pro Max, adoucie)
- Fond papier `#F7F5F0`, encre `#1F2A37`, bleu nuit `#2C4A6B` en principal, accent ocre doux `#A8692F`
  utilisé avec parcimonie. Mode sombre assorti.
- Titres en **Crimson Pro** (serif académique), texte en **Atkinson Hyperlegible**.
- Animations discrètes (apparition en fondu, 200–300 ms), respect de `prefers-reduced-motion`.
- Icônes SVG, pas d'émojis ; contraste ≥ 4.5:1 ; focus visible ; responsive mobile.

## Laissé au constructeur
Détails de mise en page, micro-copie, rédaction du premier jet de la Leçon 1
(introduction à l'algorithmique et à la complexité, notations asymptotiques).
