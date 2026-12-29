// Rules with no screen in them, so they can be tested.
import { PRAYERS, PULL, SPEAK, ORDER } from './content.js';

export const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const date = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = date(k); d.setDate(d.getDate() + n); return key(d); };
const dayNumber = (from, to) => Math.round((date(to) - date(from)) / 864e5);

export const fresh = today => ({ v: 1, start: today, days: {}, slips: [], wins: [], guard: {}, plan: null, asked: [], pin: null });

export function validate(s) {
  if (!s || s.v !== 1 || !/^\d{4}-\d\d-\d\d$/.test(s.start) || typeof s.days !== 'object' || !s.days || Array.isArray(s.days)
    || !Array.isArray(s.slips) || !Array.isArray(s.wins)) throw new Error('This is not a backup from this app.');
  return { ...fresh(s.start), ...s };
}

// Three good sessions move you up a level; "too hard" moves you down one.
export function progress(days, before, kind) {
  let level = 0, good = 0;
  for (const k of Object.keys(days).filter(k => k < before).sort()) {
    const d = days[k];
    if (d.bodyKind !== kind) continue;
    if (d.body === 'hard') { level = Math.max(0, level - 1); good = 0; }
    if (d.body === 'done' && ++good === 3) { level++; good = 0; }
  }
  return { level, good };
}

export function tasks(state, today) {
  const n = Math.max(0, dayNumber(state.start, today));
  const kind = [1, 3, 5].includes(date(today).getDay()) ? 'pull' : 'walk';
  const p = progress(state.days, today, kind);
  const body = kind === 'pull' ? PULL[Math.min(p.level, PULL.length - 1)]
    : { do: `Walk for ${Math.min(60, 15 + 5 * p.level)} minutes`, how: 'Shoulders back, eyes forward, phone in your pocket.' };
  return { body: { ...body, kind }, speak: SPEAK[n % SPEAK.length], order: { do: ORDER[n % ORDER.length] } };
}

export function missed(state) {
  return Object.keys(state.days).sort().flatMap(day => PRAYERS.filter(p => state.days[day].prayers?.[p] === 'missed').map(prayer => ({ day, prayer })));
}

// Prayers from the last week that were never marked either way.
export function unmarked(state, today) {
  const out = [];
  for (let k = addDays(today, -7); k < today; k = addDays(k, 1)) {
    if (k >= state.start) for (const prayer of PRAYERS) if (!state.days[k]?.prayers?.[prayer]) out.push({ day: k, prayer });
  }
  return out;
}

export function cleanDays(state, today) {
  const total = Math.min(30, dayNumber(state.start, today) + 1), from = addDays(today, 1 - total);
  return { total, clean: total - new Set(state.slips.map(s => s.day).filter(d => d >= from && d <= today)).size };
}

export function proof(state) {
  const count = f => Object.values(state.days).filter(f).length;
  return {
    prayers: Object.values(state.days).reduce((n, d) => n + Object.values(d.prayers || {}).filter(x => x !== 'missed').length, 0),
    body: count(d => d.body === 'done'), speak: count(d => d.speak), order: count(d => d.order), wins: state.wins.length,
  };
}
