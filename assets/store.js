// Persistance : Supabase si config.js est renseigné, sinon localStorage (mode local).
import { normalize, emptyBilan, LESSON_FIELDS, BILAN_FIELDS } from './core.js';
import { LESSON1 } from './seed.js';

const LS_KEY = 'portfolio-algo:v1';
export const DEFAULT_SETTINGS = {
  author: 'Koffi Bakpa Moise',
  intro: 'Ce portfolio retrace, semaine après semaine, ce que j’apprends dans l’UE **Algorithmique et Complexité** : notations asymptotiques, complexité temporelle et spatiale, preuves et paradigmes algorithmiques — et comment je les relie à mes propres projets.',
};

function lsRead() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)); } catch { return null; }
}
function lsWrite(data) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(data)); } catch { /* stockage indisponible */ }
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function checkLocalCode(code) {
  const expected = window.PORTFOLIO_CONFIG?.localCodeHash;
  if (!expected || !code) return false;
  return (await sha256(code)) === expected;
}

function localStore() {
  const initial = () => ({ lessons: normalize([LESSON1]), bilan: emptyBilan(), settings: { ...DEFAULT_SETTINGS } });
  return {
    mode: 'local',
    async load() {
      const d = lsRead();
      return d?.lessons
        ? { lessons: normalize(d.lessons), bilan: { ...emptyBilan(), ...d.bilan }, settings: { ...DEFAULT_SETTINGS, ...d.settings, ...(d.settings?.author === 'Étudiant·e' ? { author: DEFAULT_SETTINGS.author } : {}) } }
        : initial();
    },
    async saveLesson(lesson) {
      const d = await this.load();
      d.lessons[lesson.num - 1] = { ...lesson, updated_at: new Date().toISOString() };
      lsWrite(d);
      return d.lessons[lesson.num - 1];
    },
    async saveBilan(bilan) {
      const d = await this.load();
      d.bilan = { ...bilan, updated_at: new Date().toISOString() };
      lsWrite(d);
      return d.bilan;
    },
    async saveSettings(settings) {
      const d = await this.load();
      d.settings = { author: settings.author, intro: settings.intro };
      lsWrite(d);
      return d.settings;
    },
    async saveAll({ lessons, bilan }) {
      const d = await this.load();
      lsWrite({ ...d, lessons, bilan });
    },
    // Mode local : pas de vrai compte, simple interrupteur pour tester l'édition.
    _cbs: [],
    _flag() { try { return sessionStorage.getItem(LS_KEY + ':edit') === '1'; } catch { return false; } },
    _set(v) { try { sessionStorage.setItem(LS_KEY + ':edit', v ? '1' : '0'); } catch { /* ignore */ } this._cbs.forEach((cb) => cb(v)); },
    async signIn(_email, code) {
      if (!(await checkLocalCode(code))) return { ok: false };
      this._set(true);
      return { ok: true };
    },
    async signOut() { this._set(false); },
    onAuth(cb) { this._cbs.push(cb); cb(this._flag()); },
    async user() { return { email: 'mode local' }; },
  };
}

function supabaseStore(client) {
  const pick = (obj, keys) => Object.fromEntries(keys.map((k) => [k, obj[k] ?? '']));
  return {
    mode: 'supabase',
    async load() {
      const [l, b, s] = await Promise.all([
        client.from('lessons').select('*').order('num'),
        client.from('bilan').select('*').eq('id', 1).maybeSingle(),
        client.from('settings').select('*').eq('id', 1).maybeSingle(),
      ]);
      for (const r of [l, b, s]) if (r.error) throw r.error;
      const settings = { ...DEFAULT_SETTINGS };
      if (s.data?.author) settings.author = s.data.author;
      if (s.data?.intro) settings.intro = s.data.intro;
      return { lessons: normalize(l.data), bilan: { ...emptyBilan(), ...(b.data || {}) }, settings };
    },
    async saveLesson(lesson) {
      const row = { num: lesson.num, ...pick(lesson, ['title', ...LESSON_FIELDS]), updated_at: new Date().toISOString() };
      const { data, error } = await client.from('lessons').upsert(row).select().single();
      if (error) throw error;
      return data;
    },
    async saveBilan(bilan) {
      const row = { id: 1, ...pick(bilan, BILAN_FIELDS), updated_at: new Date().toISOString() };
      const { data, error } = await client.from('bilan').upsert(row).select().single();
      if (error) throw error;
      return data;
    },
    async saveSettings(settings) {
      const row = { id: 1, author: settings.author ?? '', intro: settings.intro ?? '', updated_at: new Date().toISOString() };
      const { data, error } = await client.from('settings').upsert(row).select().single();
      if (error) throw error;
      return data;
    },
    async saveAll({ lessons, bilan }) {
      const now = new Date().toISOString();
      const rows = lessons.map((l) => ({ num: l.num, ...pick(l, ['title', ...LESSON_FIELDS]), updated_at: now }));
      const r1 = await client.from('lessons').upsert(rows);
      if (r1.error) throw r1.error;
      const r2 = await client.from('bilan').upsert({ id: 1, ...pick(bilan, BILAN_FIELDS), updated_at: now });
      if (r2.error) throw r2.error;
    },
    async signIn(email, password) {
      const { error } = await client.auth.signInWithPassword({ email, password });
      return error ? { ok: false } : { ok: true };
    },
    async signOut() { await client.auth.signOut(); },
    onAuth(cb) {
      client.auth.getSession().then(({ data }) => cb(!!data.session));
      client.auth.onAuthStateChange((_e, session) => cb(!!session));
    },
    async user() { const { data } = await client.auth.getUser(); return data.user; },
  };
}

export async function createStore(config) {
  if (config?.supabaseUrl && config?.supabaseAnonKey && window.supabase?.createClient) {
    const client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      // Verrou simplifié : évite les blocages du verrou inter-onglets (navigator.locks) sur certains navigateurs.
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'study-algo-auth', lock: async (_name, _timeout, fn) => fn() },
    });
    return supabaseStore(client);
  }
  return localStore();
}
