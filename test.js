import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from './logic.js';
import { buildIndex, search, gradeLabel, stem } from './search.js';
import { GUIDES } from './content.js';

test('three good sessions raise the level and "too hard" lowers it', () => {
  const d = {};
  for (let i = 1; i <= 3; i++) d[`2026-01-0${i}`] = { bodyKind: 'pull', body: 'done' };
  assert.deepEqual(L.progress(d, '2026-01-09', 'pull'), { level: 1, good: 0 });
  assert.equal(L.progress(d, '2026-01-09', 'walk').level, 0);
  assert.equal(L.progress(d, '2026-01-03', 'pull').level, 0, 'today never changes today\'s task');
  d['2026-01-04'] = { bodyKind: 'pull', body: 'hard' };
  assert.equal(L.progress(d, '2026-01-09', 'pull').level, 0);
});

test('missed prayers stay in order until made up', () => {
  const s = L.fresh('2026-01-01');
  s.days['2026-01-02'] = { prayers: { Isha: 'missed', Fajr: 'missed', Asr: 'madeup' } };
  s.days['2026-01-01'] = { prayers: { Asr: 'missed' } };
  assert.deepEqual(L.missed(s).map(x => x.prayer), ['Asr', 'Fajr', 'Isha']);
});

test('unmarked prayers never go back before the first day', () => {
  assert.equal(L.unmarked(L.fresh('2026-01-01'), '2026-01-01').length, 0);
  assert.equal(L.unmarked(L.fresh('2026-01-01'), '2026-01-03').length, 10);
  assert.equal(L.unmarked(L.fresh('2025-01-01'), '2026-01-03').length, 35);
});

test('a slip costs one day, not the whole count', () => {
  const s = L.fresh('2026-01-01');
  s.slips.push({ day: '2026-01-05' }, { day: '2026-01-05' }, { day: '2026-01-20' });
  assert.deepEqual(L.cleanDays(s, '2026-01-10'), { total: 10, clean: 9 });
  assert.deepEqual(L.cleanDays(s, '2026-03-30'), { total: 30, clean: 30 });
});

test('a bad backup is refused', () => {
  for (const bad of [null, {}, { v: 1, start: 'x', days: {}, slips: [], wins: [] }, { v: 1, start: '2026-01-01', days: [], slips: [], wins: [] }]) assert.throws(() => L.validate(bad));
  assert.ok(L.validate(JSON.parse(JSON.stringify(L.fresh('2026-01-01')))));
});

const doc = (id, text, grades = []) => ({ id, source: id.split(':')[0], ref: id, text, grades });
test('search uses synonyms, hides fabricated and labels weak hadith', () => {
  const g = grade => [{ name: 'X', grade }];
  const ix = buildIndex([doc('quran:1:1', 'Establish the prayer and be steadfast'), doc('tirmidhi:1', 'Ablution before every prayer', g('Sahih')),
    doc('tirmidhi:2', 'Ablution story that someone invented', g('Maudu')), doc('tirmidhi:3', 'Ablution rule from a weak chain', g('Daif')), doc('malik:1', 'Trade of camels in the market', g('Sahih'))]);
  const r = search(ix, 'wudu');
  assert.deepEqual(r.hadith.map(d => d.id), ['tirmidhi:1', 'tirmidhi:3']);
  assert.match(gradeLabel(ix.docs[3]), /^Weak/);
  assert.equal(stem('prayers'), stem('prayer'));
});

test('key questions reach the hand-picked guidance', () => {
  const first = q => GUIDES.find(g => g.match.test(q))?.title;
  assert.equal(first('how do I repent after sinning again'), 'Coming back after a sin');
  assert.equal(first('I missed fajr'), 'Making up a missed prayer');
  assert.equal(first('did my wudu break'), 'Doubts about wudu or prayer');
  assert.equal(first('I feel empty and lonely'), 'When you feel low, alone or not good enough');
  assert.equal(first('what is zakat'), undefined);
});
