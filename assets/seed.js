// Contenu initial — Leçon 1 (premier jet, modifiable depuis le site).
// Sert aussi de données de démarrage en mode local.

export const LESSON1 = {
  num: 1,
  title: 'Introduction à l’algorithmique et à la complexité',
  journal: `Cette première semaine m’a fait changer de regard : un programme qui « marche » n’est pas forcément un bon programme.
J’ai compris qu’on mesure l’efficacité d’un algorithme en comptant ses opérations élémentaires, et non en chronométrant une machine précise.
J’ai d’abord eu du mal à distinguer $O(n)$ et $O(\\log n)$ ; la recherche dichotomique, qui divise l’espace de recherche par deux à chaque étape, m’a débloqué.
Les notations $O$, $\\Omega$ et $\\Theta$ me paraissaient abstraites, mais les tracer sur un même graphe les a rendues concrètes.
Je suis satisfait d’avoir analysé seul une double boucle imbriquée et trouvé $O(n^2)$.
Ma principale difficulté reste la justification formelle (trouver les constantes $c$ et $n_0$).
Je ressors motivé : je vois déjà des endroits de mes anciens projets où ces notions auraient changé mes choix.`,
  synthese: `**Algorithme** : suite finie et non ambiguë d’instructions qui transforme une entrée en sortie et se termine toujours.

**Complexité temporelle** : nombre d’opérations élémentaires exécutées en fonction de la taille $n$ de l’entrée. **Complexité spatiale** : mémoire supplémentaire utilisée.

On étudie surtout le **pire cas**, car il donne une garantie, parfois le cas moyen.

**Notations asymptotiques** (comportement quand $n$ devient grand) :
- $f(n) = O(g(n))$ : $f$ est majorée par $c \\cdot g(n)$ à partir d’un certain $n_0$ — borne supérieure.
- $f(n) = \\Omega(g(n))$ : borne inférieure.
- $f(n) = \\Theta(g(n))$ : les deux à la fois — ordre de grandeur exact.

On ignore les constantes et les termes d’ordre inférieur : $3n^2 + 5n + 2 = \\Theta(n^2)$.

**Hiérarchie à retenir** : $O(1) < O(\\log n) < O(n) < O(n \\log n) < O(n^2) < O(2^n)$. Sur un million d’éléments, un algorithme en $O(n^2)$ fait environ $10^{12}$ opérations, contre $2 \\times 10^7$ pour $O(n \\log n)$.`,
  application: `Dans une application de gestion des étudiants que j’ai développée en projet, la liste des inscrits était triée avec un **tri à bulles** — $O(n^2)$. Avec 200 étudiants, aucun souci ; avec l’import de toute la promotion (environ 5 000 lignes), l’affichage prenait plusieurs secondes.

En remplaçant ce tri par **MergeSort** — $O(n \\log n)$ — on passe d’environ $25$ millions de comparaisons à environ $60\\,000$. La recherche d’un étudiant par matricule peut aussi passer d’un parcours linéaire $O(n)$ à une recherche dichotomique $O(\\log n)$ sur la liste triée : au plus 13 comparaisons au lieu de 5 000.

Leçon retenue : le bon algorithme compte plus que la puissance de la machine dès que les données grossissent.`,
  maitrise: `- Définir un algorithme et ses propriétés (finitude, déterminisme).
- Compter les opérations d’une boucle simple ou imbriquée.
- Classer les complexités usuelles de $O(1)$ à $O(2^n)$.`,
  ameliorer: `- La démonstration formelle d’un $O$ (choix de $c$ et $n_0$).
- La différence nette entre $O$ et $\\Theta$ dans mes rédactions.
- L’analyse de la complexité spatiale, que je néglige souvent.`,
  strategie: `- Refaire chaque semaine 3 exercices de preuve asymptotique.
- Écrire, pour chaque algorithme vu, son pire cas et son cas moyen dans un tableau récapitulatif.
- Mesurer expérimentalement (petit script Python) pour confronter la théorie à la pratique.`,
};
