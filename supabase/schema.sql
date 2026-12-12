-- Portfolio Évolutif — schéma Supabase
-- Lecture publique, écriture réservée à l'étudiant connecté.

create table if not exists public.lessons (
  num         smallint primary key check (num between 1 and 8),
  title       text not null default '',
  journal     text not null default '',
  synthese    text not null default '',
  application text not null default '',
  maitrise    text not null default '',
  ameliorer   text not null default '',
  strategie   text not null default '',
  updated_at  timestamptz not null default now()
);

create table if not exists public.bilan (
  id          smallint primary key default 1 check (id = 1),
  appris      text not null default '',
  competences text not null default '',
  defi        text not null default '',
  etapes      text not null default '',
  updated_at  timestamptz not null default now()
);

create table if not exists public.settings (
  id          smallint primary key default 1 check (id = 1),
  author      text not null default '',
  intro       text not null default '',
  updated_at  timestamptz not null default now()
);

alter table public.lessons  enable row level security;
alter table public.bilan    enable row level security;
alter table public.settings enable row level security;

-- Lecture : tout le monde (visiteurs anonymes compris)
create policy "lecture publique lessons"  on public.lessons  for select to anon, authenticated using (true);
create policy "lecture publique bilan"    on public.bilan    for select to anon, authenticated using (true);
create policy "lecture publique settings" on public.settings for select to anon, authenticated using (true);

-- Écriture : uniquement les comptes listés dans private.editors (schéma non exposé par l'API)
create schema if not exists private;
revoke all on schema private from public, anon;
create table if not exists private.editors (
  email text primary key
);
alter table private.editors enable row level security;

create or replace function private.is_editor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    join private.editors e on lower(e.email) = lower(u.email)
    where u.id = (select auth.uid())
  );
$$;
revoke all on function private.is_editor() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_editor() to authenticated;

create policy "edition lessons insert"  on public.lessons  for insert to authenticated with check ((select private.is_editor()));
create policy "edition lessons update"  on public.lessons  for update to authenticated using ((select private.is_editor())) with check ((select private.is_editor()));
create policy "edition bilan insert"    on public.bilan    for insert to authenticated with check ((select private.is_editor()));
create policy "edition bilan update"    on public.bilan    for update to authenticated using ((select private.is_editor())) with check ((select private.is_editor()));
create policy "edition settings insert" on public.settings for insert to authenticated with check ((select private.is_editor()));
create policy "edition settings update" on public.settings for update to authenticated using ((select private.is_editor())) with check ((select private.is_editor()));

-- Accès Data API (lecture pour tous, écriture filtrée par RLS)
grant select on public.lessons, public.bilan, public.settings to anon, authenticated;
grant insert, update on public.lessons, public.bilan, public.settings to authenticated;

-- Données initiales : 8 leçons pré-créées, Leçon 1 rédigée
insert into public.lessons (num) select generate_series(1, 8) on conflict do nothing;
update public.lessons set title = 'Introduction à l’algorithmique et à la complexité', journal = 'Cette première semaine m’a fait changer de regard : un programme qui « marche » n’est pas forcément un bon programme.
J’ai compris qu’on mesure l’efficacité d’un algorithme en comptant ses opérations élémentaires, et non en chronométrant une machine précise.
J’ai d’abord eu du mal à distinguer $O(n)$ et $O(\log n)$ ; la recherche dichotomique, qui divise l’espace de recherche par deux à chaque étape, m’a débloqué.
Les notations $O$, $\Omega$ et $\Theta$ me paraissaient abstraites, mais les tracer sur un même graphe les a rendues concrètes.
Je suis satisfait d’avoir analysé seul une double boucle imbriquée et trouvé $O(n^2)$.
Ma principale difficulté reste la justification formelle (trouver les constantes $c$ et $n_0$).
Je ressors motivé : je vois déjà des endroits de mes anciens projets où ces notions auraient changé mes choix.', synthese = '**Algorithme** : suite finie et non ambiguë d’instructions qui transforme une entrée en sortie et se termine toujours.

**Complexité temporelle** : nombre d’opérations élémentaires exécutées en fonction de la taille $n$ de l’entrée. **Complexité spatiale** : mémoire supplémentaire utilisée.

On étudie surtout le **pire cas**, car il donne une garantie, parfois le cas moyen.

**Notations asymptotiques** (comportement quand $n$ devient grand) :
- $f(n) = O(g(n))$ : $f$ est majorée par $c \cdot g(n)$ à partir d’un certain $n_0$ — borne supérieure.
- $f(n) = \Omega(g(n))$ : borne inférieure.
- $f(n) = \Theta(g(n))$ : les deux à la fois — ordre de grandeur exact.

On ignore les constantes et les termes d’ordre inférieur : $3n^2 + 5n + 2 = \Theta(n^2)$.

**Hiérarchie à retenir** : $O(1) < O(\log n) < O(n) < O(n \log n) < O(n^2) < O(2^n)$. Sur un million d’éléments, un algorithme en $O(n^2)$ fait environ $10^{12}$ opérations, contre $2 \times 10^7$ pour $O(n \log n)$.', application = 'Dans une application de gestion des étudiants que j’ai développée en projet, la liste des inscrits était triée avec un **tri à bulles** — $O(n^2)$. Avec 200 étudiants, aucun souci ; avec l’import de toute la promotion (environ 5 000 lignes), l’affichage prenait plusieurs secondes.

En remplaçant ce tri par **MergeSort** — $O(n \log n)$ — on passe d’environ $25$ millions de comparaisons à environ $60\,000$. La recherche d’un étudiant par matricule peut aussi passer d’un parcours linéaire $O(n)$ à une recherche dichotomique $O(\log n)$ sur la liste triée : au plus 13 comparaisons au lieu de 5 000.

Leçon retenue : le bon algorithme compte plus que la puissance de la machine dès que les données grossissent.', maitrise = '- Définir un algorithme et ses propriétés (finitude, déterminisme).
- Compter les opérations d’une boucle simple ou imbriquée.
- Classer les complexités usuelles de $O(1)$ à $O(2^n)$.', ameliorer = '- La démonstration formelle d’un $O$ (choix de $c$ et $n_0$).
- La différence nette entre $O$ et $\Theta$ dans mes rédactions.
- L’analyse de la complexité spatiale, que je néglige souvent.', strategie = '- Refaire chaque semaine 3 exercices de preuve asymptotique.
- Écrire, pour chaque algorithme vu, son pire cas et son cas moyen dans un tableau récapitulatif.
- Mesurer expérimentalement (petit script Python) pour confronter la théorie à la pratique.', updated_at = now() where num = 1;
insert into public.bilan (id) values (1) on conflict do nothing;
insert into public.settings (id, author, intro) values (1, 'Koffi Bakpa Moise', '') on conflict do nothing;
