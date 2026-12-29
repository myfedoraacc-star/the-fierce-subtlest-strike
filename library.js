// Downloads the texts once, keeps them on the device and answers searches off the main thread.
import { SOURCES, ARABIC_URL, toDocs, buildIndex, search, gradeLabel, MODEL, QUERY_PREFIX, DIM } from './search.js';
const TRANSFORMERS = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0/dist/transformers.min.js'; // android/build.sh swaps in a bundled copy
const EMBEDDINGS = new URL('./embeddings.bin', import.meta.url).href;
const CACHE = 'library-1';
let index, arabic, vectors, embed;

async function get(url) {
  const cache = await caches.open(CACHE), hit = await cache.match(url);
  if (hit) return hit;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Download failed (${r.status}).`);
  await cache.put(url, r.clone());
  return r;
}

async function load() {
  const docs = [], urls = SOURCES.length + 1;
  for (const [i, s] of SOURCES.entries()) {
    docs.push(...toDocs(s, await (await get(s.url)).json()));
    postMessage({ progress: (i + 1) / urls, label: s.name });
  }
  arabic = new Map((await (await get(ARABIC_URL)).json()).quran.map(v => [`quran:${v.chapter}:${v.verse}`, v.text]));
  index = buildIndex(docs);
}

async function loadMeaning() {
  const v = new Int8Array(await (await get(EMBEDDINGS)).arrayBuffer());
  if (v.length !== index.docs.length * DIM) throw new Error('The meaning file does not match the texts.');
  const { pipeline } = await import(TRANSFORMERS);
  embed = await pipeline('feature-extraction', MODEL, { dtype: 'q8', device: 'wasm' });
  vectors = v;
}

const show = d => ({ ...d, grade: gradeLabel(d), arabic: arabic.get(d.id) });
const jobs = {
  load, loadMeaning,
  async search(q) {
    const queryVector = vectors && (await embed(QUERY_PREFIX + q, { pooling: 'cls', normalize: true })).data;
    const r = search(index, q, { vectors, queryVector });
    return { quran: r.quran.map(show), hadith: r.hadith.map(show) };
  },
  refs: ids => ids.map(id => index.docs.find(d => d.id === id)).filter(Boolean).map(show),
};
onmessage = async ({ data: { id, job, arg } }) => {
  try { postMessage({ id, result: await jobs[job](arg) }); } catch (e) { postMessage({ id, error: e.message }); }
};
