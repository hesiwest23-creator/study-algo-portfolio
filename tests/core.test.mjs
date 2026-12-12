import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LESSON_FIELDS, BILAN_FIELDS, lessonStatus, progress, journalLineCount,
  sqlEscape, toSQL, parseImport, emptyLesson, emptyBilan, bilanStatus,
} from '../assets/core.js';

const full = () => ({
  num: 1, title: 'Intro', journal: 'a', synthese: 'b', application: 'c',
  maitrise: 'd', ameliorer: 'e', strategie: 'f',
});

test('champs du canevas', () => {
  assert.deepEqual(LESSON_FIELDS, ['journal', 'synthese', 'application', 'maitrise', 'ameliorer', 'strategie']);
  assert.deepEqual(BILAN_FIELDS, ['appris', 'competences', 'defi', 'etapes']);
});

test('lessonStatus', () => {
  assert.equal(lessonStatus(emptyLesson(3)), 'vide');
  assert.equal(lessonStatus({ ...emptyLesson(3), journal: 'x' }), 'en-cours');
  assert.equal(lessonStatus({ ...emptyLesson(3), title: 'Titre seul' }), 'en-cours');
  assert.equal(lessonStatus(full()), 'complete');
  assert.equal(lessonStatus({ ...full(), strategie: '   ' }), 'en-cours');
});

test('progress', () => {
  const lessons = [full(), ...[2, 3, 4, 5, 6, 7, 8].map(emptyLesson)];
  assert.deepEqual(progress(lessons), { done: 1, started: 0, total: 8, percent: 13 });
});

test('bilanStatus', () => {
  assert.equal(bilanStatus(emptyBilan()), 'vide');
  assert.equal(bilanStatus({ ...emptyBilan(), defi: 'x' }), 'en-cours');
});

test('journalLineCount ignore les lignes vides', () => {
  assert.equal(journalLineCount('a\n\nb\n  \nc'), 3);
  assert.equal(journalLineCount(''), 0);
  assert.equal(journalLineCount(null), 0);
});

test('sqlEscape double les apostrophes', () => {
  assert.equal(sqlEscape("l'arbre"), "'l''arbre'");
  assert.equal(sqlEscape(null), 'NULL');
});

test('toSQL produit des upserts', () => {
  const sql = toSQL({ lessons: [{ ...full(), title: "L'intro" }], bilan: emptyBilan() });
  assert.match(sql, /insert into public\.lessons/i);
  assert.match(sql, /'L''intro'/);
  assert.match(sql, /on conflict \(num\) do update/i);
  assert.match(sql, /insert into public\.bilan/i);
});

test('parseImport rejette un JSON invalide', () => {
  assert.throws(() => parseImport('{'), /JSON/);
  assert.throws(() => parseImport('{"bilan":{}}'), /lessons/);
  assert.throws(() => parseImport('{"lessons":[{"num":42}],"bilan":{}}'), /numéro/);
});

test('parseImport normalise', () => {
  const out = parseImport(JSON.stringify({ lessons: [{ num: 2, title: 'T', extra: 1 }], bilan: { defi: 'D' } }));
  assert.equal(out.lessons.length, 8);
  assert.equal(out.lessons[1].title, 'T');
  assert.equal(out.lessons[1].extra, undefined);
  assert.equal(out.lessons[0].title, '');
  assert.equal(out.bilan.defi, 'D');
});
