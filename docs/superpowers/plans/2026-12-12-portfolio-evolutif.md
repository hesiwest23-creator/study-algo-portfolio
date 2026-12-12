# Portfolio Évolutif Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Site statique public (8 leçons + Bilan) éditable en ligne par l'étudiant connecté, stocké dans Supabase.

**Architecture:** `index.html` + modules ES sans build. `core.js` = logique pure testable (progression, validation, export JSON/SQL, markdown). `store.js` = persistance (Supabase si configuré, sinon localStorage). `app.js` = routage hash + rendu + édition.

**Tech Stack:** HTML/CSS/JS (ES modules), supabase-js v2 (CDN), marked + DOMPurify + KaTeX (CDN), tests `node --test`.

**Spec:** `docs/design.md` (+ `cahier_des_charges_portfolio_volutif_algorithmique_2.md`)

## Global Constraints
- 8 leçons pré-créées, numéros 1–8 ; canevas : titre + journal, synthèse, application, auto-évaluation (maîtrise / à améliorer / stratégie).
- Bilan : appris, compétences réutilisables, plus grand défi, prochaines étapes.
- Lecture publique ; écriture uniquement pour l'utilisateur authentifié (RLS).
- Export/import JSON + export SQL.
- Palette : papier `#F7F5F0`, encre `#1F2A37`, principal `#2C4A6B`, accent `#A8692F` ; Crimson Pro + Atkinson Hyperlegible.
- Aucun build ; hébergeable sur GitHub Pages/Netlify.

## Review Focus
- Visiteur non connecté : aucun bouton d'édition, et une écriture directe via l'API est refusée par RLS.
- Contenu contenant `<script>` ou HTML : doit être assaini (DOMPurify) avant affichage.
- Apostrophes dans le texte : l'export SQL doit les doubler (`'` → `''`).
- Import d'un JSON invalide ou incomplet : message d'erreur, aucune donnée écrasée.
- Supabase injoignable / non configuré : le site s'affiche quand même (mode local, bandeau discret).

---

### Task 1: Logique pure (`assets/core.js`)
**Files:** Create `assets/core.js`, `tests/core.test.mjs`
**Produces:**
- `LESSON_FIELDS: string[]` = `['journal','synthese','application','maitrise','ameliorer','strategie']`
- `BILAN_FIELDS` = `['appris','competences','defi','etapes']`
- `lessonStatus(lesson) -> 'vide'|'en-cours'|'complete'` (complète si titre + 6 champs non vides)
- `progress(lessons) -> {done:number,total:number,percent:number}`
- `journalLineCount(text) -> number` (lignes non vides)
- `sqlEscape(str) -> string`, `toSQL({lessons,bilan}) -> string` (INSERT … ON CONFLICT)
- `parseImport(jsonText) -> {lessons,bilan}` (lève `Error` si invalide)
- [ ] Tests : statut vide/en-cours/complete ; progress 1/8 → 13 % ; `sqlEscape("l'arbre")` = `l''arbre` ; `parseImport('{')` lève ; parseImport sans `lessons` tableau lève.
- [ ] `node --test tests/` → PASS

### Task 2: Schéma Supabase (`supabase/schema.sql`)
Tables `lessons(num int pk 1..8, title, journal, synthese, application, maitrise, ameliorer, strategie, updated_at)` et `bilan(id int pk = 1, appris, competences, defi, etapes, updated_at)`. RLS : `select` pour `anon, authenticated` ; `insert/update/delete` pour `authenticated`. Seed des 8 lignes + Leçon 1 remplie + ligne bilan vide. Appliquer via MCP, vérifier avec les advisors de sécurité.

### Task 3: Persistance (`assets/store.js`, `config.js`)
**Produces:** `createStore(config) -> {mode:'supabase'|'local', load():Promise<{lessons,bilan}>, saveLesson(lesson), saveBilan(bilan), signIn(email,pw), signOut(), onAuth(cb), isEditor():boolean}`. Sans config → mode local (localStorage, éditeur = toujours vrai en local, bandeau « mode local »).

### Task 4: Interface (`index.html`, `assets/styles.css`, `assets/app.js`, `assets/seed.js`)
Routes : `#/` accueil, `#/lecon/N`, `#/bilan`, `#/connexion`. Accueil : hero, barre de progression, grille 8 cartes (statut). Leçon : lecture (markdown + KaTeX) ↔ formulaire d'édition (compteur journal 5–10 lignes), « Enregistrer » avec retour visuel. Menu export JSON/SQL + import (éditeur). Mode sombre, responsive, focus visible, reduced-motion.
- [ ] Vérif : servir en local, ouvrir chaque route, éditer la Leçon 1, recharger → persisté.

### Task 5: Déploiement doc (`README.md`)
Comment créer le compte étudiant, configurer `config.js`, publier sur GitHub Pages/Netlify.
