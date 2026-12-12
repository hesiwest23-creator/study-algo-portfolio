# Cahier des Charges : Portfolio Évolutif
**Unité d’Enseignement : Algorithmique et Complexité**  
**Version :** 1.1 (Mise à jour : Gestion dynamique des 8 leçons et édition directe)

| Élément du projet | Description |
| :--- | :--- |
| **Intitulé du projet** | Conception et déploiement d’un Portfolio Évolutif web (UE Algorithmique et Complexité) |
| **Objectif principal** | Capitaliser semaine après semaine les acquis théoriques et pratiques des **8 leçons** sous forme d’un site web structuré, éditable directement en ligne et auto-hébergé. |
| **Public cible** | L’étudiant (auteur et apprenant), l’enseignant évaluateur et tout recruteur ou pair souhaitant consulter la progression pédagogique. |
| **Livrable initial (Semaine 1)** | Mise en place de l’architecture globale avec les **8 onglets de leçons pré-créés** et publication complète du contenu de la **Leçon 1**. |

---

## 1. Contexte et Besoin Métier

Dans le cadre de l’Unité d’Enseignement (UE) **Algorithmique et Complexité**, l’apprentissage s’appuie sur une démarche réflexive continue. Plutôt que de produire un document statique en fin de semestre, le besoin métier consiste à disposer d’un **portfolio numérique évolutif**.

Cet outil doit permettre à l’étudiant de documenter sa progression hebdomadaire sur les **8 leçons du programme**, de synthétiser les concepts fondamentaux (notations asymptotiques, complexité temporelle et spatiale, preuves, paradigmes algorithmiques) et de relier la théorie à des cas d’usage concrets issus de son environnement académique ou professionnel, **sans jamais avoir à modifier le code source** lors de l’ajout ou de la mise à jour d’une leçon.

---

## 2. Architecture de Navigation et Structure des Pages

L’ergonomie du site privilégie la clarté éditoriale et l’accès direct à l’information. La barre de navigation principale (menu d’onglets) est pré-structurée pour accueillir l’intégralité du semestre :

* **Onglet Accueil :** Présentation générale du portfolio, tableau de bord de progression sur les 8 leçons et accès rapide aux différentes fiches.
* **8 Onglets « Leçon 1 » à « Leçon 8 » :** Les 8 emplacements sont pré-créés dès l’initialisation du site. En cliquant sur n’importe quel onglet de leçon, l’étudiant accède immédiatement aux champs interactifs correspondants pour saisir, modifier ou enrichir son contenu (titre de la leçon et les 4 rubriques du canevas) directement depuis le site, sans toucher au code.
* **Onglet « Bilan Final » :** Page de synthèse globale renseignée directement depuis l’interface en fin de semestre pour dresser le bilan des compétences acquises.

---

## 3. Spécifications Fonctionnelles d’une Page « Leçon »

Chaque page associée à un onglet de leçon (1 à 8) respecte un canevas pédagogique normalisé composé d'un titre personnalisable et de quatre rubriques distinctes :

| # | Rubrique obligatoire | Contenu attendu et règles de gestion |
| :-: | :--- | :--- |
| **1** | **Journal d’apprentissage réflexif** | Récit personnel de **5 à 10 lignes** relatant les apprentissages de la semaine, les réussites, les difficultés rencontrées (ex. distinction entre $O(n)$ et $O(\log n)$, preuve par induction) et les ressentis. |
| **2** | **Synthèse personnelle des concepts clés** | Résumé reformulé avec les propres mots de l’étudiant exposant les définitions et propriétés essentielles de la leçon (ex. mesure d’efficacité, croissance quadratique $O(n^2)$ sur de grands volumes de données). |
| **3** | **Application pratique dans mon contexte** | Mise en situation concrète illustrant l’apport de la leçon dans un projet d’études, professionnel ou quotidien (ex. remplacement d’un tri à bulles $O(n^2)$ par MergeSort $O(n \log n)$ dans une application de gestion d’étudiants). |
| **4** | **Auto-évaluation et méta-cognition** | Grille d’analyse structurée en trois points fixes :<br>• *Ce que je maîtrise bien*<br>• *Ce que je dois améliorer*<br>• *Stratégie pour progresser* |

---

## 4. Spécifications de la Page « Bilan Final »

Accessible depuis un onglet dédié et complétée à l’issue du semestre, la page de bilan final regroupe quatre axes d’évaluation rétrospective :

1. **Ce que j’ai le plus appris dans ce cours :** Identification des acquis majeurs de l’UE.
2. **Les compétences que je peux réutiliser ailleurs :** Transférabilité vers d’autres matières ou projets logiciels.
3. **Mon plus grand défi :** Analyse du principal obstacle surmonté ou restant à consolider.
4. **Mes prochaines étapes d’apprentissage :** Plan d’action pour approfondir l’algorithmique.

---

## 5. Contraintes Techniques, Édition Directe et Hébergement

Conformément aux exigences du travail à faire, l’infrastructure technique répond à trois impératifs majeurs :

* **Édition directe sans modification de code :** L’interface intègre un système de saisie et d’enregistrement directement dans le navigateur. L’étudiant clique sur l’onglet de la leçon souhaitée (de 1 à 8), renseigne ses champs et sauvegarde instantanément ses données (persistance locale automatique couplée à un export/import JSON et SQL pour l’intégration en base de données).
* **Focalisation sur le contenu :** L’outil retenu abstrait la complexité graphique pour concentrer l’effort sur la rédaction pédagogique (approche type *Google Sites* orientée contenu).
* **Garantie d’auto-hébergement :** L’application fonctionne sous forme d’un fichier autonome auto-hébergeable en local, sur un serveur universitaire ou sur un hébergement statique (GitHub Pages, Netlify, Apache/Nginx).

> **Plan de déploiement — Semaine 1 :** Déploiement de l’interface web complète incluant les 8 onglets de leçons pré-configurés et l’onglet Bilan Final, avec saisie et sauvegarde directe des informations de la **Leçon 1**.