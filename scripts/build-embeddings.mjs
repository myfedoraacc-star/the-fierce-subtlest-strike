// Turns every verse and hadith into a small vector so the app can match by meaning. Run: npm run embed
import { writeFile } from 'node:fs/promises';
import { pipeline } from '@huggingface/transformers';
import { SOURCES, toDocs, MODEL, DIM } from '../search.js';

const docs = [];
for (const s of SOURCES) {
  const r = await fetch(s.url);
  if (!r.ok) throw new Error(`${s.url}: ${r.status}`);
  docs.push(...toDocs(s, await r.json()));
}
console.log(docs.length, 'texts');
const embed = await pipeline('feature-extraction', MODEL, { dtype: 'q8' });
const LIMIT = 800; // shortcut: only the opening of a long hadith is matched by meaning; keywords cover the rest
const out = new Int8Array(docs.length * DIM);
const order = docs.map((_, i) => i).sort((a, b) => docs[a].text.length - docs[b].text.length);
for (let k = 0; k < order.length; k += 32) {
  const batch = order.slice(k, k + 32);
  const v = (await embed(batch.map(i => docs[i].text.slice(0, LIMIT)), { pooling: 'cls', normalize: true })).data;
  batch.forEach((i, b) => { for (let j = 0; j < DIM; j++) out[i * DIM + j] = Math.round(v[b * DIM + j] * 127); });
  if (k % 3200 === 0) console.log(k, new Date().toISOString());
}
await writeFile(new URL('../embeddings.bin', import.meta.url), out);
console.log('done');
