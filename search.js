// Finds Qur'an verses and hadith for a question. Shared by the app, the embedding builder and the tests.
const HADITH = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@df57907be35291c91ad6a6691180e22ca9920784/editions/';
const QURAN = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@93e6f64925ae76273520d636fcaaf061129f2316/editions/';

// Changing this list, its order or toDocs() means running `npm run embed` again.
export const SOURCES = [
  { id: 'quran', name: "Qur'an", url: QURAN + 'eng-muftitaqiusmani.min.json' },
  { id: 'bukhari', name: 'Sahih al-Bukhari', url: HADITH + 'eng-bukhari.min.json', sahih: true },
  { id: 'muslim', name: 'Sahih Muslim', url: HADITH + 'eng-muslim.min.json', sahih: true },
  { id: 'abudawud', name: 'Sunan Abi Dawud', url: HADITH + 'eng-abudawud.min.json' },
  { id: 'tirmidhi', name: "Jami' at-Tirmidhi", url: HADITH + 'eng-tirmidhi.min.json' },
  { id: 'nasai', name: "Sunan an-Nasa'i", url: HADITH + 'eng-nasai.min.json' },
  { id: 'ibnmajah', name: 'Sunan Ibn Majah', url: HADITH + 'eng-ibnmajah.min.json' },
  { id: 'malik', name: 'Muwatta Malik', url: HADITH + 'eng-malik.min.json' },
  { id: 'nawawi', name: "Nawawi's Forty Hadith", url: HADITH + 'eng-nawawi.min.json' },
  { id: 'qudsi', name: 'Forty Hadith Qudsi', url: HADITH + 'eng-qudsi.min.json' },
  { id: 'dehlawi', name: "Shah Waliullah's Forty Hadith", url: HADITH + 'eng-dehlawi.min.json' },
];
export const ARABIC_URL = QURAN + 'ara-quransimple.min.json';

export function toDocs(source, json) {
  if (source.id === 'quran') {
    return json.quran.map(v => ({ id: `quran:${v.chapter}:${v.verse}`, source: source.id, ref: `Qur'an ${v.chapter}:${v.verse}`, text: v.text, grades: [] }));
  }
  return json.hadiths.filter(h => h.text.trim()).map(h => ({
    id: `${source.id}:${h.hadithnumber}`, source: source.id, ref: `${source.name} ${h.hadithnumber}`, text: h.text.trim(), grades: h.grades,
  }));
}

const STOP = new Set("a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it its just me my not of on or our she should so some that the their them then there they this to too up us was we were what when where which who why will with would you your am about after all any because get got keep make really want feel allah messenger prophet said say says narrated reported apostle thing tell islam muslim hadith quran".split(' '));

export function stem(w) {
  if (w.length > 4) w = w.replace(/(ies)$/, 'y').replace(/(sses)$/, 'ss').replace(/([^s])s$/, '$1');
  if (w.length > 5) w = w.replace(/(ing|ed)$/, '');
  if (w.length > 3) w = w.replace(/(.)\1$/, '$1').replace(/e$/, '');
  return w;
}
export const words = t => (t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’`]/g, '').match(/[a-z]+/g) || [])
  .filter(w => w.length > 1 && !STOP.has(w)).map(stem);

// The translations use older or Arabic words for what people type.
const SYNONYMS = [
  'salah salat namaz prayer pray', 'wudu wudhu ablution', 'ghusl bath janaba', 'sawm roza fasting fast', 'zakat alms charity sadaqa',
  'tawbah tawba repent repentance forgive forgiveness', 'zina fornication adultery', 'porn pornography nude naked gaze private chaste chastity',
  'masturbation masturbate private chaste chastity', 'lust desire temptation gaze chaste', 'waswasa waswas whisper whispering doubt', 'satan shaytan devil',
  'angry anger', 'sad sadness grief sorrow distress', 'anxious anxiety worry worried distress grief', 'lazy laziness', 'bored boredom idle leisure',
  'parents mother father', 'dua supplication supplicate invoke invocation', 'jannah paradise', 'jahannam hell fire', 'patience sabr patient',
  'confidence confident trust rely courage', 'clothes dress garment', 'strong strength', 'late missed miss forgot forgets sleep', 'sins sin',
  'hopeless despair', 'arrogance pride arrogant proud', 'marriage marry nikah', 'riba interest usury', 'backbiting gheebah',
].map(g => g.split(' ').map(stem));

function expand(query) {
  const weights = new Map();
  for (const w of words(query)) {
    weights.set(w, 1);
    for (const g of SYNONYMS) if (g.includes(w)) for (const s of g) if (!weights.has(s)) weights.set(s, 0.5);
  }
  return weights;
}

const isWeak = d => {
  const g = d.grades.map(x => x.grade);
  return g.length > 0 && g.filter(x => /da.?if|munkar|maudu|mawdu|fabricat|batil/i.test(x)).length * 2 >= g.length;
};
export const isFabricated = d => d.grades.some(x => /maudu|mawdu|fabricat/i.test(x.grade));
export function gradeLabel(d) {
  if (d.source === 'quran') return '';
  if (SOURCES.find(s => s.id === d.source).sahih) return 'Sahih collection';
  if (!d.grades.length) return 'No grading in this data';
  return (isWeak(d) ? 'Weak. ' : '') + d.grades.map(g => `${g.name}: ${g.grade}`).join('; ');
}

export function buildIndex(docs) {
  const postings = new Map(), lengths = new Float32Array(docs.length);
  let total = 0;
  docs.forEach((d, i) => {
    const counts = new Map(), ws = words(d.text);
    for (const w of ws) counts.set(w, (counts.get(w) || 0) + 1);
    for (const [w, n] of counts) { let p = postings.get(w); if (!p) postings.set(w, p = []); p.push(i, n); }
    lengths[i] = ws.length; total += ws.length;
  });
  return { docs, postings, lengths, avg: total / docs.length };
}

function keywordScores({ docs, postings, lengths, avg }, query) {
  const scores = new Float32Array(docs.length);
  for (const [w, weight] of expand(query)) {
    const p = postings.get(w);
    if (!p) continue;
    const df = p.length / 2, idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
    for (let k = 0; k < p.length; k += 2) {
      const i = p[k], n = p[k + 1];
      scores[i] += weight * idf * n * 2.2 / (n + 1.2 * (0.25 + 0.75 * lengths[i] / avg));
    }
  }
  return scores;
}

export const DIM = 384;
function meaningScores(count, vectors, q) {
  const scores = new Float32Array(count);
  for (let i = 0, o = 0; i < count; i++) { let s = 0; for (let j = 0; j < DIM; j++) s += vectors[o++] * q[j]; scores[i] = s / 127; }
  return scores;
}

// Rank keyword and meaning matches together, separately for Qur'an and hadith.
export function search(index, query, { vectors, queryVector, quran = 3, hadith = 6 } = {}) {
  const { docs } = index;
  const kw = keywordScores(index, query);
  const sem = queryVector ? meaningScores(docs.length, vectors, queryVector) : null;
  const pick = (test, limit) => {
    const ids = []; docs.forEach((d, i) => { if (test(d) && !isFabricated(d) && d.text.length > 25) ids.push(i); });
    // Once meaning search is on, a shared keyword alone is not enough to be shown.
    const floor = sem ? ids.reduce((m, i) => Math.max(m, sem[i]), 0) - 0.09 : 0;
    const fused = new Map();
    const add = (scores, min) => ids.filter(i => scores[i] > min && (!sem || sem[i] >= floor)).sort((a, b) => scores[b] - scores[a]).slice(0, 60)
      .forEach((i, r) => fused.set(i, (fused.get(i) || 0) + 1 / (20 + r)));
    add(kw, 0);
    if (sem) add(sem, 0.6);
    const seen = new Set();
    return [...fused].map(([i, s]) => [i, isWeak(docs[i]) ? s * 0.5 : s]).sort((a, b) => b[1] - a[1])
      .filter(([i]) => { const k = words(docs[i].text).slice(-12).join(' '); return !seen.has(k) && seen.add(k); })
      .slice(0, limit).map(([i]) => docs[i]);
  };
  return { quran: pick(d => d.source === 'quran', quran), hadith: pick(d => d.source !== 'quran', hadith) };
}

export const MODEL = 'Xenova/bge-small-en-v1.5';
export const QUERY_PREFIX = 'Represent this sentence for searching relevant passages: ';
