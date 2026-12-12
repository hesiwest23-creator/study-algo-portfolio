// Logique pure du portfolio — aucune dépendance au DOM (testable avec node --test).

export const LESSON_COUNT = 8;
export const LESSON_FIELDS = ['journal', 'synthese', 'application', 'maitrise', 'ameliorer', 'strategie'];
export const BILAN_FIELDS = ['appris', 'competences', 'defi', 'etapes'];

const filled = (v) => typeof v === 'string' && v.trim().length > 0;

export function emptyLesson(num) {
  const l = { num, title: '' };
  for (const f of LESSON_FIELDS) l[f] = '';
  return l;
}

export function emptyBilan() {
  const b = {};
  for (const f of BILAN_FIELDS) b[f] = '';
  return b;
}

export function lessonStatus(lesson) {
  const keys = ['title', ...LESSON_FIELDS];
  const n = keys.filter((k) => filled(lesson?.[k])).length;
  if (n === 0) return 'vide';
  return n === keys.length ? 'complete' : 'en-cours';
}

export function bilanStatus(bilan) {
  const n = BILAN_FIELDS.filter((k) => filled(bilan?.[k])).length;
  if (n === 0) return 'vide';
  return n === BILAN_FIELDS.length ? 'complete' : 'en-cours';
}

export function progress(lessons) {
  const statuses = lessons.map(lessonStatus);
  const done = statuses.filter((s) => s === 'complete').length;
  const started = statuses.filter((s) => s === 'en-cours').length;
  const total = LESSON_COUNT;
  return { done, started, total, percent: Math.round((done / total) * 100) };
}

export function journalLineCount(text) {
  if (!text) return 0;
  return text.split(/\r?\n/).filter((l) => l.trim()).length;
}

export function sqlEscape(value) {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value).replace(/'/g, "''")}'`;
}

export function toSQL({ lessons, bilan }) {
  const lCols = ['num', 'title', ...LESSON_FIELDS];
  const lines = [
    '-- Export Study Algo — Algorithmique et Complexité',
    `-- Généré le ${new Date().toISOString()}`,
    '',
  ];
  for (const l of lessons) {
    const vals = lCols.map((c) => (c === 'num' ? Number(l.num) : sqlEscape(l[c] ?? '')));
    const upd = lCols.filter((c) => c !== 'num').map((c) => `${c} = excluded.${c}`).join(', ');
    lines.push(`insert into public.lessons (${lCols.join(', ')}) values (${vals.join(', ')}) on conflict (num) do update set ${upd};`);
  }
  if (bilan) {
    const bCols = ['id', ...BILAN_FIELDS];
    const vals = bCols.map((c) => (c === 'id' ? 1 : sqlEscape(bilan[c] ?? '')));
    const upd = BILAN_FIELDS.map((c) => `${c} = excluded.${c}`).join(', ');
    lines.push(`insert into public.bilan (${bCols.join(', ')}) values (${vals.join(', ')}) on conflict (id) do update set ${upd};`);
  }
  return lines.join('\n') + '\n';
}

export function parseImport(jsonText) {
  let data;
  try {
    data = JSON.parse(jsonText);
  } catch {
    throw new Error('Fichier JSON illisible.');
  }
  if (!data || !Array.isArray(data.lessons)) throw new Error('Le fichier doit contenir un tableau « lessons ».');
  const lessons = Array.from({ length: LESSON_COUNT }, (_, i) => emptyLesson(i + 1));
  for (const raw of data.lessons) {
    const num = Number(raw?.num);
    if (!Number.isInteger(num) || num < 1 || num > LESSON_COUNT) {
      throw new Error(`Leçon avec un numéro invalide : ${raw?.num}.`);
    }
    const l = lessons[num - 1];
    for (const k of ['title', ...LESSON_FIELDS]) if (typeof raw[k] === 'string') l[k] = raw[k];
  }
  const bilan = emptyBilan();
  for (const k of BILAN_FIELDS) if (typeof data.bilan?.[k] === 'string') bilan[k] = data.bilan[k];
  return { lessons, bilan };
}

export function normalize(rows) {
  const lessons = Array.from({ length: LESSON_COUNT }, (_, i) => emptyLesson(i + 1));
  for (const r of rows || []) {
    if (r.num >= 1 && r.num <= LESSON_COUNT) {
      const l = lessons[r.num - 1];
      for (const k of ['title', ...LESSON_FIELDS]) l[k] = r[k] ?? '';
      l.updated_at = r.updated_at ?? null;
    }
  }
  return lessons;
}
