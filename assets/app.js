import {
  LESSON_COUNT, LESSON_FIELDS, BILAN_FIELDS, lessonStatus, bilanStatus, progress,
  journalLineCount, toSQL, parseImport, emptyLesson,
} from './core.js';
import { createStore, DEFAULT_SETTINGS } from './store.js';

/* ---------------------------------------------------------------- état */
const state = {
  store: null,
  lessons: Array.from({ length: LESSON_COUNT }, (_, i) => emptyLesson(i + 1)),
  bilan: {},
  settings: { ...DEFAULT_SETTINGS },
  editor: false,
  dirty: false,
};

const $ = (sel, root = document) => root.querySelector(sel);
const main = $('#main');
const DRAFT_KEY = 'portfolio-algo:draft:';

const STATUS_LABEL = { vide: 'À rédiger', 'en-cours': 'En cours', complete: 'Complète' };
const BILAN_STATUS_LABEL = { vide: 'Fin de semestre', 'en-cours': 'En cours', complete: 'Complet' };

const RUBRICS = [
  { key: 'journal', title: 'Journal d’apprentissage réflexif', hint: 'Récit personnel de la semaine : réussites, difficultés, ressentis.', help: 'Entre 5 et 10 lignes : ce que tu as appris, ce qui a coincé, ce que tu as ressenti.' },
  { key: 'synthese', title: 'Synthèse personnelle des concepts clés', hint: 'Les définitions et propriétés essentielles, reformulées avec mes mots.', help: 'Reformule les définitions et propriétés essentielles de la leçon.' },
  { key: 'application', title: 'Application pratique dans mon contexte', hint: 'Une mise en situation concrète : études, travail ou quotidien.', help: 'Un cas concret où la leçon change quelque chose dans un de tes projets.' },
];
const SELF_EVAL = [
  { key: 'maitrise', title: 'Ce que je maîtrise bien', icon: '<path d="M20 6 9 17l-5-5"/>' },
  { key: 'ameliorer', title: 'Ce que je dois améliorer', icon: '<path d="M12 20V10M18 20V4M6 20v-4"/>' },
  { key: 'strategie', title: 'Stratégie pour progresser', icon: '<path d="M5 12h14M13 6l6 6-6 6"/>' },
];
const BILAN_AXES = [
  { key: 'appris', title: 'Ce que j’ai le plus appris dans ce cours', hint: 'Les acquis majeurs de l’UE.' },
  { key: 'competences', title: 'Les compétences que je peux réutiliser ailleurs', hint: 'Transférabilité vers d’autres matières ou projets logiciels.' },
  { key: 'defi', title: 'Mon plus grand défi', hint: 'Le principal obstacle surmonté ou restant à consolider.' },
  { key: 'etapes', title: 'Mes prochaines étapes d’apprentissage', hint: 'Plan d’action pour approfondir l’algorithmique.' },
];

const ICON = {
  edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  arrow: '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12M6 10l6 6 6-6M4 20h16"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V8M6 14l6-6 6 6M4 4h16"/></svg>',
  out: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  cog: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
};

/* ---------------------------------------------------------- utilitaires */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const filled = (v) => typeof v === 'string' && v.trim() !== '';

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Markdown + formules KaTeX ($…$ et $$…$$), HTML assaini. */
function rich(src) {
  if (!filled(src)) return '';
  const maths = [];
  const hold = (tex, display) => { maths.push({ tex, display }); return `@@MATH${maths.length - 1}@@`; };
  let text = src
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => hold(t, true))
    .replace(/\$([^$\n]+?)\$/g, (_, t) => hold(t, false));
  let html = window.marked ? window.marked.parse(text, { breaks: true, gfm: true }) : `<p>${esc(text).replace(/\n/g, '<br>')}</p>`;
  html = window.DOMPurify ? window.DOMPurify.sanitize(html) : esc(html);
  return html.replace(/@@MATH(\d+)@@/g, (_, i) => {
    const m = maths[Number(i)];
    if (!window.katex) return esc(m.tex);
    try { return window.katex.renderToString(m.tex, { displayMode: m.display, throwOnError: false, output: 'html' }); } catch { return esc(m.tex); }
  });
}

let toastTimer;
function toast(msg, kind = '') {
  const t = $('#toast');
  t.textContent = msg;
  t.className = `toast show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = 'toast'; }, 3200);
}

function download(name, content, type) {
  const blob = new Blob([content], { type });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
}

const draft = {
  get(key) { try { return JSON.parse(localStorage.getItem(DRAFT_KEY + key)); } catch { return null; } },
  set(key, val) { try { localStorage.setItem(DRAFT_KEY + key, JSON.stringify(val)); } catch { /* ignore */ } },
  clear(key) { try { localStorage.removeItem(DRAFT_KEY + key); } catch { /* ignore */ } },
};

/* ------------------------------------------------------------- en-tête */
let navAbort;
function renderNav(route) {
  const nav = $('#mainnav');
  const p = progress(state.lessons);
  const inLesson = route.name === 'lesson' || route.name === 'lesson-edit';
  const current = inLesson ? `Leçon ${route.num}` : 'Leçons';
  nav.innerHTML = `
    <a class="navlink" href="#/" ${route.name === 'home' ? 'aria-current="page"' : ''}>Accueil</a>
    <div class="dropdown" id="lessons-dd">
      <button class="navlink dd-btn ${inLesson ? 'active' : ''}" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="lessons-panel">
        <span>${current}</span><span class="dd-count">${p.done}/${p.total}</span>
        <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      <div class="dd-panel" id="lessons-panel" role="menu" aria-label="Les huit leçons">
        <div class="dd-head"><span>Les huit leçons</span><span class="dd-bar"><i style="width:${p.percent}%"></i></span></div>
        <ul>
          ${state.lessons.map((l) => {
            const st = lessonStatus(l);
            const active = inLesson && route.num === l.num;
            return `<li><a role="menuitem" href="#/lecon/${l.num}" class="dd-item ${active ? 'active' : ''}" ${active ? 'aria-current="page"' : ''}>
              <span class="dd-num">${pad(l.num)}</span>
              <span class="dd-title ${filled(l.title) ? '' : 'muted'}">${filled(l.title) ? esc(l.title) : 'Contenu à venir'}</span>
              <span class="dot ${st}" title="${STATUS_LABEL[st]}"></span><span class="sr-only">${STATUS_LABEL[st]}</span>
            </a></li>`;
          }).join('')}
        </ul>
      </div>
    </div>
    <a class="navlink" href="#/bilan" ${route.name === 'bilan' || route.name === 'bilan-edit' ? 'aria-current="page"' : ''}>Bilan final</a>`;

  const dd = $('#lessons-dd');
  const btn = $('.dd-btn', dd);
  const items = () => [...dd.querySelectorAll('.dd-item')];
  const setOpen = (open, focusFirst = false) => {
    dd.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    if (open && focusFirst) (dd.querySelector('.dd-item.active') || items()[0])?.focus();
  };
  navAbort?.abort();
  navAbort = new AbortController();
  const sig = { signal: navAbort.signal };
  btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!dd.classList.contains('open')); });
  btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true, true); } });
  dd.addEventListener('keydown', (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && i > -1) { e.preventDefault(); list[(i + 1) % list.length].focus(); }
    if (e.key === 'ArrowUp' && i > -1) { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
    if (e.key === 'Escape') { setOpen(false); btn.focus(); }
  });
  dd.addEventListener('click', (e) => { if (e.target.closest('.dd-item')) setOpen(false); });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) setOpen(false); }, sig);
}

let menuAbort;
function renderAccount() {
  const box = $('#account');
  if (!state.editor) {
    box.innerHTML = `<a class="btn" href="#/connexion" aria-label="Espace étudiant">${ICON.user}<span>Espace étudiant</span></a>`;
    return;
  }
  box.innerHTML = `
    <div class="menu">
      <button class="btn" type="button" aria-haspopup="true" aria-expanded="false" id="menu-btn">
        <span class="editor-badge"><span class="pulse" aria-hidden="true"></span>Mode édition</span>
      </button>
      <div class="menu-list" role="menu">
        <div class="menu-label" id="menu-user"></div>
        <button role="menuitem" data-act="settings">${ICON.cog}Présentation &amp; nom</button>
        <hr>
        <button role="menuitem" data-act="json">${ICON.down}Exporter en JSON</button>
        <button role="menuitem" data-act="sql">${ICON.down}Exporter en SQL</button>
        <button role="menuitem" data-act="import">${ICON.up}Importer un JSON</button>
        <hr>
        <button role="menuitem" data-act="logout">${ICON.out}${state.store.mode === 'local' ? 'Quitter le mode édition' : 'Se déconnecter'}</button>
      </div>
    </div>`;
  state.store.user().then((u) => { const el = $('#menu-user'); if (el) el.textContent = u?.email || ''; });
  const menu = $('.menu', box);
  const btn = $('#menu-btn', box);
  const close = () => { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  menuAbort?.abort();
  menuAbort = new AbortController();
  document.addEventListener('click', close, { signal: menuAbort.signal });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); }, { signal: menuAbort.signal });
  $('.menu-list', box).addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act) return;
    close();
    menuAction(act);
  });
}

async function menuAction(act) {
  const data = { lessons: state.lessons, bilan: state.bilan, settings: state.settings };
  const stamp = new Date().toISOString().slice(0, 10);
  if (act === 'json') {
    const payload = {
      app: 'study-algo', version: 1, exported_at: new Date().toISOString(),
      settings: state.settings,
      lessons: state.lessons.map(({ num, title, ...rest }) => ({ num, title, ...Object.fromEntries(LESSON_FIELDS.map((f) => [f, rest[f] ?? ''])) })),
      bilan: Object.fromEntries(BILAN_FIELDS.map((f) => [f, state.bilan[f] ?? ''])),
    };
    download(`study-algo-${stamp}.json`, JSON.stringify(payload, null, 2), 'application/json');
    toast('Export JSON téléchargé.');
  } else if (act === 'sql') {
    download(`study-algo-${stamp}.sql`, toSQL(data), 'application/sql');
    toast('Export SQL téléchargé.');
  } else if (act === 'import') {
    $('#import-file').click();
  } else if (act === 'settings') {
    location.hash = '#/reglages';
  } else if (act === 'logout') {
    await state.store.signOut();
    toast('Déconnecté. Vous voyez le site comme un visiteur.');
    location.hash = '#/';
  }
}

$('#import-file').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  try {
    const parsed = parseImport(await file.text());
    const n = parsed.lessons.filter((l) => lessonStatus(l) !== 'vide').length;
    if (!confirm(`Importer ce fichier ? ${n} leçon(s) renseignée(s). Le contenu actuel sera remplacé.`)) return;
    await state.store.saveAll(parsed);
    await reload();
    toast('Import réussi.');
  } catch (err) {
    toast(err.message || 'Import impossible.', 'error');
  }
});

/* --------------------------------------------------------------- pages */
/** Carte animée : courbes de croissance des complexités usuelles. */
function curvesCard() {
  const X0 = 34, X1 = 296, Y0 = 186, Y1 = 22, NMAX = 16, CAP = 64;
  const curves = [
    { label: 'O(n²)', f: (n) => n * n, cls: 'c5' },
    { label: 'O(n log n)', f: (n) => n * Math.log2(n), cls: 'c4' },
    { label: 'O(n)', f: (n) => n, cls: 'c3' },
    { label: 'O(log n)', f: (n) => Math.log2(n) * 1.6, cls: 'c2' },
    { label: 'O(1)', f: () => 2, cls: 'c1' },
  ];
  const sx = (n) => X0 + ((n - 1) / (NMAX - 1)) * (X1 - X0);
  const sy = (v) => Y0 - (Math.min(v, CAP) / CAP) * (Y0 - Y1);
  const paths = curves.map((c, i) => {
    const pts = [];
    for (let n = 1; n <= NMAX; n += 0.25) {
      pts.push(`${sx(n).toFixed(1)},${sy(c.f(n)).toFixed(1)}`);
      if (c.f(n) >= CAP) break;
    }
    const [lx, ly] = pts[pts.length - 1].split(',').map(Number);
    return `<path class="curve ${c.cls}" style="--d:${i * 0.18}s" pathLength="1" d="M${pts.join('L')}"/>
      <text class="clabel ${c.cls}" style="--d:${0.6 + i * 0.18}s" x="${Math.min(lx + 6, 300)}" y="${c.cls === 'c1' ? ly + 15 : Math.max(ly - 6, 14)}" text-anchor="${lx > 250 ? 'end' : 'start'}">${c.label}</text>`;
  }).join('');
  return `
    <figure class="curves-card" aria-label="Illustration : croissance des complexités O(1), O(log n), O(n), O(n log n) et O(n²)">
      <figcaption><span>Croissance du coût</span><small>opérations selon la taille n</small></figcaption>
      <svg viewBox="0 0 320 206" role="img" aria-hidden="true">
        <g class="grid-lines">${[0, 1, 2, 3].map((k) => `<line x1="${X0}" x2="${X1}" y1="${Y1 + k * 54.7}" y2="${Y1 + k * 54.7}"/>`).join('')}</g>
        <line class="axis" x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}"/>
        <line class="axis" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1 - 6}"/>
        <text class="alabel" x="${X1}" y="${Y0 + 16}" text-anchor="end">n</text>
        <text class="alabel" x="${X0 - 8}" y="${Y1}" text-anchor="end">coût</text>
        ${paths}
      </svg>
    </figure>`;
}

const ROT_WORDS = ['mesurer', 'comparer', 'optimiser', 'prouver', 'analyser'];
let rotTimer;
function startRotator() {
  clearInterval(rotTimer);
  const el = $('.rot-word');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let i = 0;
  rotTimer = setInterval(() => {
    if (!document.body.contains(el)) { clearInterval(rotTimer); return; }
    el.classList.add('out');
    setTimeout(() => {
      i = (i + 1) % ROT_WORDS.length;
      el.textContent = ROT_WORDS[i];
      el.classList.remove('out');
      el.classList.add('in');
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('in')));
    }, 320);
  }, 2600);
}

function pageHome() {
  const p = progress(state.lessons);
  const r = 46;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - p.percent / 100);
  const current = state.lessons.find((l) => lessonStatus(l) !== 'complete') || state.lessons[LESSON_COUNT - 1];
  const b = bilanStatus(state.bilan);

  return `
  <section class="hero reveal">
    <div>
      <div class="eyebrow">Auteur du portfolio : ${esc(state.settings.author)} · UE Algorithmique et Complexité</div>
      <h1>Apprendre à <span class="rotator" aria-hidden="true"><span class="rot-sizer">optimiser</span><span class="rot-word">mesurer</span></span><span class="sr-only">mesurer, comparer, optimiser et prouver</span><br>un algorithme.</h1>
      <div class="lead">${rich(state.settings.intro)}</div>
      <div class="hero-actions">
        <a class="btn primary" href="#/lecon/${current.num}">${lessonStatus(current) === 'vide' ? 'Commencer' : 'Continuer'} · Leçon ${current.num}</a>
        <a class="btn ghost" href="#/bilan">Voir le bilan final</a>
      </div>
    </div>
    ${curvesCard()}
  </section>

  <section class="progress-strip reveal" aria-label="Progression du semestre">
    <div class="ps-text">
      <h2>Progression du semestre</h2>
      <p class="sub">Une leçon est complète quand son titre et ses 4 rubriques sont rédigés.</p>
      <div class="segments" aria-hidden="true">${state.lessons.map((l) => `<span class="${lessonStatus(l)}"></span>`).join('')}</div>
    </div>
      <div class="ring-wrap">
        <svg class="ring" viewBox="0 0 112 112" role="img" aria-label="${p.percent} % des leçons complètes">
          <circle class="track" cx="56" cy="56" r="${r}"/>
          <circle class="value" cx="56" cy="56" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${circ}" data-offset="${offset}"/>
          <text x="56" y="64" text-anchor="middle">${p.percent}%</text>
        </svg>
        <ul class="legend">
          <li><span class="dot complete"></span><span><b>${p.done}</b> complète${p.done > 1 ? 's' : ''}</span></li>
          <li><span class="dot en-cours"></span><span><b>${p.started}</b> en cours</span></li>
          <li><span class="dot"></span><span><b>${p.total - p.done - p.started}</b> à rédiger</span></li>
        </ul>
      </div>
  </section>

  <section aria-labelledby="lecons-title">
    <div class="section-head">
      <h2 id="lecons-title">Les huit leçons</h2>
      <p>${p.done} sur ${p.total} complètes</p>
    </div>
    <div class="grid">
      ${state.lessons.map((l) => {
        const s = lessonStatus(l);
        return `<a class="card ${s}" href="#/lecon/${l.num}">
          <span class="num">${pad(l.num)}</span>
          <h3>${filled(l.title) ? esc(l.title) : 'Contenu à venir'}</h3>
          <span class="meta"><span class="pill ${s}">${STATUS_LABEL[s]}</span>${ICON.arrow}</span>
        </a>`;
      }).join('')}
      <a class="card bilan-card ${b}" href="#/bilan">
        <span class="num">∑</span>
        <div><h3>Bilan final</h3><span style="color:var(--ink-soft);font-size:15px">Synthèse des compétences acquises sur le semestre</span></div>
        <span class="meta"><span class="pill ${b}">${BILAN_STATUS_LABEL[b]}</span>${ICON.arrow}</span>
      </a>
    </div>
  </section>

  <section class="about" aria-label="Structure d’une leçon">
    <div><h3>Réfléchir</h3><p>Un journal de la semaine : ce qui a été compris, ce qui a résisté, et pourquoi.</p></div>
    <div><h3>Comprendre</h3><p>Une synthèse des concepts, reformulée, puis appliquée à un cas concret.</p></div>
    <div><h3>Progresser</h3><p>Une auto-évaluation honnête et une stratégie pour la semaine suivante.</p></div>
  </section>`;
}

function editButton(href) {
  return state.editor ? `<a class="btn primary" href="${href}">${ICON.edit}<span>Modifier</span></a>` : '';
}

function block(text, emptyMsg = 'Cette rubrique n’a pas encore été rédigée.') {
  return filled(text) ? `<div class="prose">${rich(text)}</div>` : `<p class="empty">${emptyMsg}</p>`;
}

function pager(num) {
  const prev = num > 1 ? state.lessons[num - 2] : null;
  const next = num < LESSON_COUNT ? state.lessons[num] : null;
  const label = (l) => esc(filled(l.title) ? l.title : 'À venir');
  return `<nav class="pager" aria-label="Navigation entre leçons">
    ${prev ? `<a href="#/lecon/${prev.num}"><small>← Leçon ${prev.num}</small><span>${label(prev)}</span></a>` : '<a href="#/"><small>←</small><span>Accueil</span></a>'}
    ${next ? `<a class="next" href="#/lecon/${next.num}"><small>Leçon ${next.num} →</small><span>${label(next)}</span></a>` : '<a class="next" href="#/bilan"><small>→</small><span>Bilan final</span></a>'}
  </nav>`;
}

function pageLesson(num) {
  const l = state.lessons[num - 1];
  const s = lessonStatus(l);
  const updated = formatDate(l.updated_at);
  return `
  <article class="reveal">
    <header class="page-head">
      <div>
        <div class="kicker">Leçon ${pad(num)} <span class="pill ${s}">${STATUS_LABEL[s]}</span></div>
        <h1 class="${filled(l.title) ? '' : 'placeholder'}">${filled(l.title) ? esc(l.title) : 'Titre de la leçon à venir'}</h1>
        ${updated ? `<p class="updated">Mise à jour le ${updated}</p>` : ''}
      </div>
      <div class="page-tools">${editButton(`#/lecon/${num}/modifier`)}</div>
    </header>

    ${RUBRICS.map((r, i) => `
      <section class="rubric">
        <div class="idx" aria-hidden="true">${i + 1}</div>
        <div>
          <h2>${r.title}</h2>
          <p class="hint">${r.hint}</p>
          ${r.key === 'journal' && filled(l.journal) ? `<div class="journal-box">${block(l.journal)}</div>` : block(l[r.key])}
        </div>
      </section>`).join('')}

    <section class="rubric">
      <div class="idx" aria-hidden="true">4</div>
      <div>
        <h2>Auto-évaluation et méta-cognition</h2>
        <p class="hint">Un regard lucide sur où j’en suis.</p>
        <div class="selfeval">
          ${SELF_EVAL.map((e) => `<div><h3><svg viewBox="0 0 24 24" aria-hidden="true">${e.icon}</svg>${e.title}</h3>${block(l[e.key], 'À compléter.')}</div>`).join('')}
        </div>
      </div>
    </section>
    ${pager(num)}
  </article>`;
}

function pageBilan() {
  const b = state.bilan;
  const s = bilanStatus(b);
  const updated = formatDate(b.updated_at);
  return `
  <article class="reveal">
    <header class="page-head">
      <div>
        <div class="kicker">Fin de semestre <span class="pill ${s}">${BILAN_STATUS_LABEL[s]}</span></div>
        <h1>Bilan final</h1>
        ${updated ? `<p class="updated">Mis à jour le ${updated}</p>` : ''}
      </div>
      <div class="page-tools">${editButton('#/bilan/modifier')}</div>
    </header>
    ${BILAN_AXES.map((a, i) => `
      <section class="rubric">
        <div class="idx" aria-hidden="true">${i + 1}</div>
        <div><h2>${a.title}</h2><p class="hint">${a.hint}</p>${block(b[a.key], 'Sera complété à l’issue du semestre.')}</div>
      </section>`).join('')}
  </article>`;
}

function mdTip() {
  return `<p class="md-tip">Mise en forme : <code>**gras**</code>, <code>*italique*</code>, listes avec <code>- </code>, formules entre dollars : <code>$O(n \\log n)$</code>. Ton brouillon est sauvegardé automatiquement sur cet appareil.</p>`;
}

function field({ key, label, help, value, rows = 6, input = false, counter = false }) {
  const id = `f-${key}`;
  const helpId = help ? `${id}-help` : '';
  return `<div class="field">
    <label for="${id}">${label}</label>
    ${help ? `<p class="help" id="${helpId}">${help}</p>` : ''}
    ${input
      ? `<input id="${id}" name="${key}" value="${esc(value)}" ${helpId ? `aria-describedby="${helpId}"` : ''} autocomplete="off">`
      : `<textarea id="${id}" name="${key}" rows="${rows}" ${helpId ? `aria-describedby="${helpId}"` : ''}>${esc(value)}</textarea>`}
    ${counter ? `<div class="counter" id="${id}-count" aria-live="polite"></div>` : ''}
  </div>`;
}

function savebar(cancelHref) {
  return `<div class="savebar">
    <span class="state" id="save-state">Aucune modification</span>
    <div class="actions">
      <a class="btn ghost" href="${cancelHref}" id="cancel">Annuler</a>
      <button class="btn primary" type="submit" id="save">Enregistrer</button>
    </div>
  </div>`;
}

function pageLessonEdit(num) {
  const saved = state.lessons[num - 1];
  const d = draft.get(`lesson-${num}`);
  const l = d ? { ...saved, ...d } : saved;
  return `
  <article class="reveal">
    <header class="page-head">
      <div>
        <div class="kicker">Leçon ${pad(num)} · édition</div>
        <h1>${filled(saved.title) ? esc(saved.title) : `Rédiger la leçon ${num}`}</h1>
        ${d ? '<p class="updated">Un brouillon non enregistré a été restauré.</p>' : ''}
      </div>
    </header>
    <form class="form" id="edit-form" data-kind="lesson" data-num="${num}" novalidate>
      ${mdTip()}
      ${field({ key: 'title', label: 'Titre de la leçon', value: l.title, input: true, help: 'Par exemple : « Notations asymptotiques et analyse de boucles ».' })}
      ${field({ key: 'journal', label: '1 · Journal d’apprentissage réflexif', help: RUBRICS[0].help, value: l.journal, rows: 9, counter: true })}
      ${field({ key: 'synthese', label: '2 · Synthèse personnelle des concepts clés', help: RUBRICS[1].help, value: l.synthese, rows: 10 })}
      ${field({ key: 'application', label: '3 · Application pratique dans mon contexte', help: RUBRICS[2].help, value: l.application, rows: 8 })}
      <fieldset class="fieldset">
        <legend>4 · Auto-évaluation et méta-cognition</legend>
        ${SELF_EVAL.map((e) => field({ key: e.key, label: e.title, value: l[e.key], rows: 4 })).join('')}
      </fieldset>
      ${savebar(`#/lecon/${num}`)}
    </form>
  </article>`;
}

function pageBilanEdit() {
  const d = draft.get('bilan');
  const b = d ? { ...state.bilan, ...d } : state.bilan;
  return `
  <article class="reveal">
    <header class="page-head"><div><div class="kicker">Bilan final · édition</div><h1>Rédiger le bilan</h1>
      ${d ? '<p class="updated">Un brouillon non enregistré a été restauré.</p>' : ''}</div></header>
    <form class="form" id="edit-form" data-kind="bilan" novalidate>
      ${mdTip()}
      ${BILAN_AXES.map((a, i) => field({ key: a.key, label: `${i + 1} · ${a.title}`, help: a.hint, value: b[a.key], rows: 7 })).join('')}
      ${savebar('#/bilan')}
    </form>
  </article>`;
}

function pageSettings() {
  const s = state.settings;
  return `
  <article class="reveal">
    <header class="page-head"><div><div class="kicker">Accueil · édition</div><h1>Présentation du portfolio</h1></div></header>
    <form class="form" id="edit-form" data-kind="settings" novalidate>
      ${field({ key: 'author', label: 'Ton nom (affiché sur l’accueil)', value: s.author, input: true })}
      ${field({ key: 'intro', label: 'Texte de présentation', help: 'Quelques lignes pour présenter le portfolio aux visiteurs.', value: s.intro, rows: 6 })}
      ${savebar('#/')}
    </form>
  </article>`;
}

const LOCK_KEY = 'portfolio-algo:lock';
function lockInfo() {
  try { return JSON.parse(localStorage.getItem(LOCK_KEY)) || { fails: 0, until: 0 }; } catch { return { fails: 0, until: 0 }; }
}
function setLock(v) { try { localStorage.setItem(LOCK_KEY, JSON.stringify(v)); } catch { /* ignore */ } }

function pageLogin() {
  if (state.editor) { location.hash = '#/'; return ''; }
  const local = state.store.mode === 'local';
  const askEmail = !local && !window.PORTFOLIO_CONFIG?.editorEmail;
  return `
  <section class="login reveal">
    <div class="lock-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>
    <h1>Espace étudiant</h1>
    <p>Saisis ton code d’accès pour passer en mode édition. Les visiteurs voient le portfolio en lecture seule.</p>
    <form class="form" id="login-form" novalidate>
      ${askEmail ? `<div class="field"><label for="email">Adresse e-mail</label><input id="email" name="email" type="email" autocomplete="username" required></div>` : ''}
      <div class="field">
        <label for="code">Code d’accès</label>
        <div class="code-wrap">
          <input id="code" name="code" type="password" autocomplete="current-password" required minlength="6" spellcheck="false">
          <button class="icon-btn reveal-btn" type="button" aria-label="Afficher le code" aria-pressed="false">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
      </div>
      <p class="error" id="login-error" role="alert"></p>
      <button class="btn primary" type="submit">Déverrouiller</button>
      ${local ? '<p class="help-note">Mode local : le code est défini dans <code>config.js</code>.</p>' : ''}
    </form>
  </section>`;
}

/* ------------------------------------------------------- interactions */
function bindLogin() {
  const form = $('#login-form');
  if (!form) return;
  const code = form.code;
  const err = $('#login-error');
  const btn = $('button[type=submit]', form);
  code.focus();
  $('.reveal-btn', form).addEventListener('click', (e) => {
    const show = code.type === 'password';
    code.type = show ? 'text' : 'password';
    e.currentTarget.setAttribute('aria-pressed', String(show));
    e.currentTarget.setAttribute('aria-label', show ? 'Masquer le code' : 'Afficher le code');
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.textContent = '';
    const lock = lockInfo();
    const wait = Math.ceil((lock.until - Date.now()) / 1000);
    if (wait > 0) { err.textContent = `Trop de tentatives. Réessaie dans ${wait} s.`; return; }
    const email = form.email ? form.email.value.trim() : window.PORTFOLIO_CONFIG?.editorEmail;
    if ((form.email && !email) || !code.value) { err.textContent = 'Saisis ton code d’accès.'; return; }
    btn.disabled = true;
    btn.textContent = 'Vérification…';
    const res = await state.store.signIn(email, code.value);
    btn.disabled = false;
    btn.textContent = 'Déverrouiller';
    if (!res.ok) {
      const fails = lock.fails + 1;
      setLock({ fails, until: fails >= 5 ? Date.now() + 60_000 * Math.min(fails - 4, 10) : 0 });
      err.textContent = fails >= 5 ? 'Code incorrect. Accès bloqué temporairement.' : 'Code incorrect.';
      code.select();
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
      return;
    }
    setLock({ fails: 0, until: 0 });
    toast('Mode édition activé. Le bouton « Modifier » est disponible sur chaque page.');
    location.hash = '#/';
  });
}

function updateCounter(ta) {
  const c = $(`#${ta.id}-count`);
  if (!c) return;
  const n = journalLineCount(ta.value);
  c.textContent = `${n} ligne${n > 1 ? 's' : ''} · objectif 5 à 10`;
  c.className = `counter ${n === 0 ? '' : n < 5 || n > 10 ? 'warn' : 'good'}`;
}

function bindEditForm() {
  const form = $('#edit-form');
  if (!form) return;
  const kind = form.dataset.kind;
  const num = Number(form.dataset.num);
  const draftKey = kind === 'lesson' ? `lesson-${num}` : kind;
  const stateEl = $('#save-state');
  const values = () => Object.fromEntries(new FormData(form).entries());
  let t;

  if (draft.get(draftKey) && kind !== 'settings') { state.dirty = true; stateEl.textContent = 'Brouillon restauré — pense à enregistrer'; }
  form.querySelectorAll('textarea').forEach(updateCounter);

  form.addEventListener('input', (e) => {
    state.dirty = true;
    if (e.target.matches('textarea')) updateCounter(e.target);
    stateEl.textContent = 'Modifications non enregistrées';
    clearTimeout(t);
    if (kind !== 'settings') t = setTimeout(() => { draft.set(draftKey, values()); stateEl.textContent = 'Brouillon sauvegardé sur cet appareil'; }, 600);
  });

  $('#cancel').addEventListener('click', () => { draft.clear(draftKey); state.dirty = false; });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#save');
    btn.disabled = true;
    btn.textContent = 'Enregistrement…';
    try {
      const v = values();
      if (kind === 'lesson') {
        const savedRow = await state.store.saveLesson({ ...state.lessons[num - 1], ...v, num });
        state.lessons[num - 1] = { ...state.lessons[num - 1], ...v, updated_at: savedRow?.updated_at };
      } else if (kind === 'bilan') {
        const savedRow = await state.store.saveBilan({ ...state.bilan, ...v });
        state.bilan = { ...state.bilan, ...v, updated_at: savedRow?.updated_at };
      } else {
        await state.store.saveSettings(v);
        state.settings = { ...state.settings, ...v };
        $('#footer-author').textContent = state.settings.author;
      }
      draft.clear(draftKey);
      state.dirty = false;
      toast('Enregistré. C’est en ligne.');
      location.hash = kind === 'lesson' ? `#/lecon/${num}` : kind === 'bilan' ? '#/bilan' : '#/';
    } catch (err) {
      console.error(err);
      toast('Enregistrement impossible. Ton brouillon est conservé sur cet appareil.', 'error');
      btn.disabled = false;
      btn.textContent = 'Enregistrer';
    }
  });
}

function animateRing() {
  const v = $('.ring .value');
  if (v) requestAnimationFrame(() => requestAnimationFrame(() => { v.style.strokeDashoffset = v.dataset.offset; }));
}

/* ------------------------------------------------------------- routeur */
function parseRoute() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'lecon') {
    const num = Number(parts[1]);
    if (Number.isInteger(num) && num >= 1 && num <= LESSON_COUNT) return { name: parts[2] === 'modifier' ? 'lesson-edit' : 'lesson', num };
  }
  if (parts[0] === 'bilan') return { name: parts[1] === 'modifier' ? 'bilan-edit' : 'bilan' };
  if (parts[0] === 'connexion') return { name: 'login' };
  if (parts[0] === 'reglages') return { name: 'settings' };
  return { name: 'home' };
}

const TITLES = {
  home: () => 'Accueil',
  lesson: (r) => `Leçon ${r.num}`,
  'lesson-edit': (r) => `Modifier la leçon ${r.num}`,
  bilan: () => 'Bilan final',
  'bilan-edit': () => 'Modifier le bilan',
  login: () => 'Espace étudiant',
  settings: () => 'Présentation',
};

let lastHash = location.hash;
function render() {
  let route = parseRoute();
  const needsEditor = ['lesson-edit', 'bilan-edit', 'settings'].includes(route.name);
  if (needsEditor && !state.editor) {
    location.replace('#/connexion');
    return;
  }
  renderNav(route);
  const html = {
    home: pageHome, lesson: () => pageLesson(route.num), 'lesson-edit': () => pageLessonEdit(route.num),
    bilan: pageBilan, 'bilan-edit': pageBilanEdit, login: pageLogin, settings: pageSettings,
  }[route.name]();
  if (!html) return;
  main.innerHTML = html;
  document.title = `${TITLES[route.name](route)} · Study Algo`;
  bindLogin();
  bindEditForm();
  animateRing();
  startRotator();
  window.scrollTo({ top: 0 });
  if (lastHash !== location.hash) main.focus({ preventScroll: true });
  lastHash = location.hash;
}

window.addEventListener('hashchange', (e) => {
  if (state.dirty) {
    const ok = confirm('Tu as des modifications non enregistrées. Ton brouillon reste sur cet appareil. Quitter la page ?');
    if (!ok) { history.replaceState(null, '', new URL(e.oldURL).hash || '#/'); return; }
    state.dirty = false;
  }
  render();
});
window.addEventListener('beforeunload', (e) => { if (state.dirty) { e.preventDefault(); e.returnValue = ''; } });

/* ----------------------------------------------------------------- thème */
$('#theme-toggle').addEventListener('click', () => {
  const root = document.documentElement;
  const isDark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = isDark ? 'light' : 'dark';
  try { localStorage.setItem('portfolio-algo:theme', root.dataset.theme); } catch { /* ignore */ }
});

/* ----------------------------------------------------------- démarrage */
async function reload() {
  const data = await state.store.load();
  state.lessons = data.lessons;
  state.bilan = data.bilan;
  state.settings = data.settings || { ...DEFAULT_SETTINGS };
  $('#footer-author').textContent = state.settings.author;
  render();
}

(async function init() {
  state.store = await createStore(window.PORTFOLIO_CONFIG);
  if (state.store.mode === 'local') {
    const banner = $('#mode-banner');
    banner.hidden = false;
    banner.textContent = 'Mode local : le contenu est enregistré dans ce navigateur uniquement. Renseigne config.js pour publier en ligne avec Supabase.';
  }
  let first = true;
  state.store.onAuth((isEditor) => {
    const changed = state.editor !== isEditor;
    state.editor = isEditor;
    renderAccount();
    if (!first && changed) render();
  });
  try {
    await reload();
  } catch (err) {
    console.error(err);
    main.innerHTML = '<p class="empty">Impossible de charger le contenu pour le moment. Réessaie dans un instant.</p>';
    toast('Connexion à la base impossible.', 'error');
  }
  first = false;
})();
