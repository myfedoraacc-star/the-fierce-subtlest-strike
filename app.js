import { PRAYERS, NOW, TRIGGERS, GUARD, GUIDES, WASWASA } from './content.js';
import * as L from './logic.js';
import { words } from './search.js';

const STORE = 'strike', $ = s => document.querySelector(s), main = $('#main');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const today = () => L.key();

let state, loadError;
try { const raw = localStorage.getItem(STORE); state = raw ? L.validate(JSON.parse(raw)) : L.fresh(today()); } catch { loadError = true; }
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { toast('Your phone could not save that. Free some storage and try again.'); }
}
const day = (k = today()) => state.days[k] ??= {};
let toastTimer;
function toast(t) { $('#toast').textContent = t; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').textContent = '', 3500); }
const niceDay = k => k === today() ? 'today' : k === L.addDays(today(), -1) ? 'yesterday' : new Date(k + 'T12:00').toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });

// Each screen returns HTML. Buttons name an action with data-do.
const screens = {}, actions = {};
let cleanup = () => {};
function go(name) { if (location.hash === '#' + name) render(); else location.hash = name; }
function render(keepPlace) {
  if (locked) return lockScreen();
  cleanup(); cleanup = () => {};
  const name = location.hash.slice(1), screen = screens[name] ? name : 'today';
  main.innerHTML = screens[screen]();
  $('#nav').hidden = false;
  document.querySelectorAll('#nav a').forEach(a => a.hash === '#' + screen ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  screens[screen].after?.();
  if (!keepPlace) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
}
main.addEventListener('click', e => {
  const b = e.target.closest('[data-do]');
  if (b) actions[b.dataset.do](b.dataset, b);
});
// Re-render without losing the reader's place or keyboard focus.
function refresh() {
  const f = document.activeElement?.dataset, sel = f?.do && `[data-do="${f.do}"]` + (f.p ? `[data-p="${f.p}"]` : '') + (f.k ? `[data-k="${f.k}"]` : '');
  render(true);
  if (sel) document.querySelector(sel)?.focus({ preventScroll: true });
}

/* Today */
const PRAYER_WORD = { done: 'Prayed', missed: 'Missed', madeup: 'Made up' };
screens.today = () => {
  const t = today(), d = state.days[t] || {}, jobs = L.tasks(state, t), clean = L.cleanDays(state, t), owed = L.missed(state), open = L.unmarked(state, t);
  const row = (k, job, buttons) => `<div class="task ${d[k] ? 'on' : ''}"><h3><span>${job.do}</span></h3>${d[k] ? `<button class="link" data-do="undo" data-k="${k}">Undo</button>`
    : `${job.how ? `<p class="quiet">${job.how}</p>` : ''}<div class="row">${buttons}</div>`}</div>`;
  return `<button class="strike" data-do="now"><span class="top"><span>${new Date().toLocaleDateString('en', { weekday: 'long' })}</span><span>${clean.clean} of ${clean.total} days clean</span></span>
    <b>I have nothing to do</b><span>Press this before you scroll.</span></button>
  ${state.plan?.day === t ? `<p><strong>Your plan for the empty hour:</strong> ${esc(state.plan.text)}</p>` : ''}
  ${owed.length ? `<div class="owed"><strong>Make up ${owed[0].prayer} from ${niceDay(owed[0].day)}</strong>
    <p class="quiet">${owed.length < 6 ? `${owed.length === 1 ? 'Pray it' : `You have ${owed.length} to make up. Pray them in order,`} before your next prayer, unless that prayer's time is about to end.` : `You have ${owed.length} to make up. Add one to each daily prayer.`}</p>
    <button class="solid" data-do="madeup">I made it up</button></div>` : ''}
  ${open.length ? `<div class="owed"><strong>Did you pray ${open[0].prayer} ${niceDay(open[0].day)}?</strong><div class="row">
    <button class="plain" data-do="mark" data-v="done">Yes</button><button class="plain" data-do="mark" data-v="missed">I missed it</button>${open.length > 1 ? `<button class="link" data-do="markall">I prayed all ${open.length} unmarked</button>` : ''}</div></div>` : ''}
  <h2>Prayers</h2><div class="prayers">${PRAYERS.map(p => { const v = d.prayers?.[p] || ''; return `<button class="${v}" data-do="prayer" data-p="${p}">${p}<small>${PRAYER_WORD[v] || 'Not yet'}</small></button>`; }).join('')}</div>
  <p class="quiet">Tap once for prayed, twice for missed.</p>
  <h2>Three things</h2>
  ${row('body', jobs.body, `<button class="solid" data-do="done" data-k="body">Done</button>${jobs.body.kind === 'pull' ? '<button class="plain" data-do="hard">Too hard today</button>' : ''}`)}
  ${row('speak', jobs.speak, `${jobs.speak.record ? '<button class="solid" data-do="record">Record 60 seconds</button>' : ''}<button class="${jobs.speak.record ? 'plain' : 'solid'}" data-do="done" data-k="speak">Done</button>`)}
  ${row('order', jobs.order, '<button class="solid" data-do="done" data-k="order">Done</button>')}
  <p><button class="link" data-do="slip">I slipped</button></p>`;
};
actions.prayer = ({ p }) => {
  const pr = day().prayers ??= {};
  pr[p] = { undefined: 'done', done: 'missed' }[pr[p]];
  if (!pr[p]) delete pr[p];
  save(); refresh();
};
actions.madeup = () => { const o = L.missed(state)[0]; if (o) state.days[o.day].prayers[o.prayer] = 'madeup'; save(); refresh(); toast(`${o.prayer} made up.`); };
actions.mark = ({ v }) => { const o = L.unmarked(state, today())[0]; if (o) (day(o.day).prayers ??= {})[o.prayer] = v; save(); refresh(); };
actions.markall = () => { for (const o of L.unmarked(state, today())) (day(o.day).prayers ??= {})[o.prayer] = 'done'; save(); refresh(); };
function setTask(k, v) {
  const d = day();
  if (k === 'body') d.bodyKind = L.tasks(state, today()).body.kind;
  d[k] = v; save(); refresh();
}
actions.done = ({ k }) => setTask(k, 'done');
actions.hard = () => { setTask('body', 'hard'); toast('Noted. Next session will be easier.'); };
actions.undo = ({ k }) => { delete day()[k]; save(); refresh(); };

/* One action, ten minutes */
let current;
actions.now = () => { current = pickOne(NOW.filter(n => n !== current)); go('now'); render(); };
screens.now = () => {
  current ??= pickOne(NOW);
  return `<h1>${current.do}</h1>${current.note ? `<p class="quiet">${current.note}</p>` : ''}<div class="timer" role="timer">10:00</div>
  <p>Put the phone down and start. If you stop early, it still counts as starting.</p>
  <div class="row"><button class="solid" data-do="won">I did it</button><button class="plain" data-do="now">Give me another</button></div>`;
};
screens.now.after = () => {
  const end = Date.now() + 6e5;
  const tick = setInterval(() => {
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    $('.timer').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (!left) { clearInterval(tick); navigator.vibrate?.([200, 100, 200]); }
  }, 500);
  cleanup = () => clearInterval(tick);
};
actions.won = () => { state.wins.push({ day: today(), text: current.do }); save(); current = null; toast('Added to your proof.'); go('today'); };

/* Speaking */
actions.record = async (_, b) => {
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast('Allow the microphone in your browser settings, then try again.'); }
  const chunks = [], rec = new MediaRecorder(stream), box = b.parentElement;
  let left = 60, url;
  rec.ondataavailable = e => chunks.push(e.data);
  const tick = setInterval(() => { left--; const c = box.querySelector('.left'); if (c) c.textContent = left; if (left <= 0) stop(); }, 1000);
  const stop = () => { clearInterval(tick); if (rec.state !== 'inactive') rec.stop(); stream.getTracks().forEach(t => t.stop()); };
  rec.onstop = () => {
    if (!box.isConnected) return;
    url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
    box.innerHTML = `<audio controls src="${url}"></audio><button class="solid" data-do="done" data-k="speak">Done</button><p class="quiet">Listen once. Pick one thing to do better tomorrow. The recording is deleted when you leave this screen.</p>`;
  };
  cleanup = () => { stop(); if (url) URL.revokeObjectURL(url); };
  box.innerHTML = '<strong>Speak. <span class="left">60</span> seconds left.</strong><button class="plain" data-do="stopRecording">Stop</button>';
  actions.stopRecording = stop;
  rec.start();
};

/* After a slip */
let slip;
actions.slip = () => { slip = null; go('slip'); };
screens.slip = () => slip ? `<h1>One change, then move</h1><p>${slip.fix}</p>
    <h2>Now</h2><p>The slip is recorded and it is private. You lost one day, not everything before it.</p>
    ${state.slips.filter(s => s.day > L.addDays(today(), -7)).length >= 4 ? '<p>This has been a hard week. An app is not enough on its own here. Speak to someone you trust, an imam or a counsellor. You do not have to give details.</p>' : ''}
    <div class="row"><button class="solid" data-do="now">Give me my next action</button><a class="link" href="#guard">Close the gap that let it in</a></div>`
  : `<h1>Get up. The door is still open.</h1><ol class="steps">
    <li>Close it, stand up and leave the room.</li>
    <li>Make ghusl if you ejaculated: rinse your mouth, rinse your nose, and wash your whole body. If only a clear fluid came out, wash it off and make wudu.</li>
    <li>Pray two rak'ahs and ask Allah to forgive you.</li>
    <li>Regret it, stop it, and intend not to return. If you missed a prayer, make it up.</li></ol>
    ${refButton(['quran:39:53', 'quran:3:135', 'abudawud:1521'])}
    <h2>What led to it?</h2><div class="choices">${TRIGGERS.map((t, i) => `<button class="plain" data-do="trigger" data-i="${i}">${t.name}</button>`).join('')}</div>
    <p class="quiet">Only the date and this answer are saved.</p><button class="link" data-do="home">I did not slip</button>`;
actions.trigger = ({ i }) => { slip = TRIGGERS[i]; state.slips.push({ day: today(), trigger: slip.name }); save(); render(); };
actions.home = () => go('today');

/* Waswasa */
let kind;
screens.waswasa = () => {
  const w = WASWASA[kind];
  if (!w) return `<h1>What is it right now?</h1><div class="choices"><button class="plain" data-do="kind" data-k="urge">An urge towards sin</button><button class="plain" data-do="kind" data-k="doubt">A doubt about wudu, prayer or belief</button><button class="plain" data-do="kind" data-k="worth">A thought that I am worthless</button></div>`;
  return `<h1>${w.title}</h1><ol class="steps">${w.steps.map(s => `<li>${s}</li>`).join('')}</ol>${kind === 'worth' ? totals() : ''}
    <div class="row">${kind === 'doubt' ? '<button class="solid" data-do="home">Carry on</button>' : '<button class="solid" data-do="now">Give me my next action</button>'}<button class="link" data-do="kind" data-k="">Something else</button></div>
    <p class="quiet">${w.note}</p>${refButton(w.refs)}`;
};
actions.kind = ({ k }) => { kind = k; render(); };

/* Guard */
screens.guard = () => `<h1>Do not get close to it</h1><p>Set these up once, on a good day, so a bad night has less to work with.</p>
  <form id="plan"><label for="plantext">Tonight, when I have nothing to do, I will</label><input type="text" id="plantext" maxlength="120" value="${state.plan?.day === today() ? esc(state.plan.text) : ''}" autocomplete="off"><div class="row"><button class="solid">Save plan</button></div></form>
  <h2>Set up once</h2>${GUARD.map(g => `<label class="setup"><input type="checkbox" data-g="${g.id}" ${state.guard[g.id] ? 'checked' : ''}><span><b>${g.do}</b><span class="quiet">${g.how}</span></span></label>`).join('')}
  ${patterns()}`;
const patterns = () => {
  const c = {}; for (const s of state.slips) c[s.trigger] = (c[s.trigger] || 0) + 1;
  const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
  return top ? `<h2>What usually leads there</h2><p>${top[0]}. ${top[1] === 1 ? 'Once' : `${top[1]} times`} so far.</p>` : '';
};
screens.guard.after = () => {
  $('#plan').onsubmit = e => { e.preventDefault(); const text = $('#plantext').value.trim(); state.plan = text ? { day: today(), text } : null; save(); toast(text ? 'Plan saved.' : 'Plan cleared.'); };
  main.querySelectorAll('[data-g]').forEach(c => c.onchange = () => { state.guard[c.dataset.g] = c.checked; save(); });
};

/* Proof and settings */
const totals = () => { const p = L.proof(state); return `<dl><dt>${p.prayers}</dt><dd>prayers prayed</dd><dt>${p.body}</dt><dd>training sessions</dd><dt>${p.speak}</dt><dd>times you spoke up</dd><dt>${p.order}</dt><dd>things put in order</dd><dt>${p.wins}</dt><dd>empty moments used well</dd></dl>`; };
screens.proof = () => `<h1>You keep your word</h1>${totals()}
  ${state.wins.length ? `<h2>Empty moments you used</h2><ul class="log">${state.wins.slice(-12).reverse().map(w => `<li><time>${niceDay(w.day)}</time>${esc(w.text)}</li>`).join('')}</ul>` : '<p class="quiet">Press "I have nothing to do" once and it will show up here.</p>'}
  <h2>PIN</h2><p class="quiet">Stops someone who picks up your phone. It does not encrypt your entries.</p><div class="row"><button class="plain" data-do="pin">${state.pin ? 'Remove PIN' : 'Set a PIN'}</button></div>
  <h2>Backup</h2><p class="quiet">Your entries live only on this device. Clearing browser data deletes them, so save a backup now and then. Anyone who opens the file can read it.</p>
  <div class="row"><button class="plain" data-do="backup">Save a backup</button><button class="plain" data-do="restore">Restore a backup</button></div>`;
actions.backup = () => {
  const { pin, ...data } = state, name = `strike-${today()}.json`;
  if (window.Android) return Android.saveBackup(name, JSON.stringify(data));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
actions.restore = () => {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
  i.onchange = async () => {
    try { const s = L.validate(JSON.parse(await i.files[0].text())); if (!confirm('Replace everything on this device with this backup?')) return; state = { ...s, pin: state.pin }; save(); render(); toast('Backup restored.'); }
    catch { toast('That file is not a backup from this app.'); }
  };
  i.click();
};

/* PIN */
let locked = !!state?.pin, hiddenAt = 0;
const hash = async (pin, salt) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pin)))].map(b => b.toString(16).padStart(2, '0')).join('');
const pinForm = label => `<form id="pin"><label for="pinbox">${label}</label><input type="password" inputmode="numeric" id="pinbox" autocomplete="off" maxlength="12"><div class="row"><button class="solid">Continue</button></div></form>`;
actions.pin = () => {
  if (state.pin) { state.pin = null; save(); render(true); return toast('PIN removed.'); }
  main.innerHTML = `<h1>Set a PIN</h1><p>If you forget it, the only way back in is clearing this site's data, so save a backup first.</p>${pinForm('New PIN, at least 4 digits')}<button class="link" data-do="home">Cancel</button>`;
  $('#pinbox').focus();
  $('#pin').onsubmit = async e => { e.preventDefault(); const v = $('#pinbox').value; if (!/^\d{4,}$/.test(v)) return toast('Use at least 4 digits.'); const salt = crypto.randomUUID(); state.pin = { salt, hash: await hash(v, salt) }; save(); go('today'); render(); toast('PIN set.'); };
};
function lockScreen() {
  cleanup(); cleanup = () => {}; $('#nav').hidden = true; $('#toast').textContent = '';
  main.innerHTML = `<h1>Strike</h1>${pinForm('PIN')}`; $('#pinbox').focus();
  $('#pin').onsubmit = async e => { e.preventDefault(); if (await hash($('#pinbox').value, state.pin.salt) === state.pin.hash) { locked = false; render(); } else { $('#pinbox').value = ''; toast('That PIN is not right.'); } };
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return hiddenAt = Date.now();
  if (state.pin && Date.now() - hiddenAt > 6e4) { locked = true; render(); }
  else if (!locked && ['', '#today'].includes(location.hash) && !main.querySelector('audio, .left')) render(true); // a new day may have started
});

/* Ask */
let worker, ready, meaning = 'off', nextId = 0, lastAsk = null;
const waiting = new Map();
function call(job, arg) {
  if (!worker) {
    worker = new Worker('library.js', { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data.progress) { const p = $('#dl'); if (p) p.value = data.progress; return; }
      const w = waiting.get(data.id); waiting.delete(data.id);
      data.error ? w.reject(new Error(data.error)) : w.resolve(data.result);
    };
    worker.onerror = () => { for (const w of waiting.values()) w.reject(new Error('The library stopped working.')); waiting.clear(); worker = ready = null; };
  }
  return new Promise((resolve, reject) => { const id = ++nextId; waiting.set(id, { resolve, reject }); worker.postMessage({ id, job, arg }); });
}
const openLibrary = () => ready ??= call('load').then(() => {
  localStorage.setItem('strike-library', '1');
  meaning = 'loading';
  call('loadMeaning').then(() => meaning = 'on', () => meaning = 'failed').then(meaningNote);
}).catch(e => { ready = null; throw e; });
const meaningNote = () => { const n = $('#meaning'); if (n) n.textContent = { loading: 'Keyword search works now. Search by meaning is still loading.', on: 'Searching by keyword and by meaning.', failed: 'Searching by keyword only. Search by meaning could not load.', off: '' }[meaning]; };

const refButton = refs => `<button class="link" data-do="refs" data-r="${refs.join(' ')}">Read the sources</button>`;
const source = d => `<article><h3>${esc(d.ref)}</h3>${d.arabic ? `<p class="ar" lang="ar" dir="rtl">${esc(d.arabic)}</p>` : ''}<p>${esc(d.text)}</p><p class="quiet">${d.source === 'quran'
  ? `Translation: Mufti Taqi Usmani. <a href="https://quran.com/${d.id.slice(6).replace(':', '/')}" target="_blank" rel="noreferrer">Read it in context</a>` : esc(d.grade)}</p></article>`;
actions.refs = async ({ r }, b) => {
  b.disabled = true; b.textContent = localStorage.getItem('strike-library') ? 'Opening the sources' : 'Downloading the library, about 30 MB, once';
  try { await openLibrary(); const list = await call('refs', r.split(' ')); if (b.isConnected) b.outerHTML = list.map(source).join(''); }
  catch { b.disabled = false; b.textContent = 'Could not load the sources. Check your internet and try again'; }
};
screens.ask = () => `<h1>Ask the Qur'an and hadith</h1><p>Type a question or a few keywords in English. You get the texts themselves, not an AI's opinion.</p>
  <form class="ask" role="search"><input type="search" id="q" aria-label="Your question" placeholder="How do I stop being lazy?" value="${esc(lastAsk?.q || '')}"><button class="solid">Search</button></form>
  <p class="quiet" id="meaning" role="status"></p><div id="results"></div>`;
screens.ask.after = () => {
  const box = $('#results');
  meaningNote();
  if (lastAsk?.html) box.innerHTML = lastAsk.html;
  else if (localStorage.getItem('strike-library')) openLibrary().then(meaningNote, () => {});
  $('form.ask').onsubmit = async e => {
    e.preventDefault();
    const q = $('#q').value.trim();
    if (!q) return;
    $('#q').blur();
    if (/suicid|kill (myself|me)|end my life|hurt myself|self.?harm|want to die/i.test(q)) {
      box.innerHTML = '<div class="guide"><h2>Please do not stay alone with this</h2><p>Go to someone near you now and tell them what you typed here. If you might act on it, call emergency services. Your life matters, and this can be helped by people who know how.</p></div>'; return;
    }
    const guide = GUIDES.find(g => g.match.test(q));
    box.innerHTML = ready ? '<p>Searching</p>' : '<p>Loading the library. The first time downloads about 30 MB, and after that it works offline.</p><progress id="dl" max="1" value="0" aria-label="Loading"></progress>';
    try {
      await openLibrary(); meaningNote();
      const [r, pinned] = await Promise.all([call('search', q), guide ? call('refs', guide.refs) : []]);
      const ids = new Set(pinned.map(d => d.id)), rest = l => l.filter(d => !ids.has(d.id));
      const more = (rest(r.quran).length ? `<h2>From the Qur'an</h2>${rest(r.quran).map(source).join('')}` : '') + (rest(r.hadith).length ? `<h2>From the hadith</h2>${rest(r.hadith).map(source).join('')}` : '');
      const html = again(q) + (guide ? `<div class="guide"><h2>${guide.title}</h2><p>${guide.text}</p></div>${pinned.map(source).join('')}` : '')
        + (guide ? (more ? `<details><summary>More search matches</summary>${more}</details>` : '') : more)
        + (r.quran.length || r.hadith.length || guide ? '<p class="quiet">These are search matches, not a ruling, and some may not fit your question. A verse or hadith can need context. For a decision, ask a scholar.</p>' : '<p>Nothing matched. Try simpler English words, or ask a scholar.</p>');
      lastAsk = { q, html }; if (box.isConnected) box.innerHTML = html;
    } catch { if (box.isConnected) box.innerHTML = '<p>The library could not load. Check your internet and search again.</p>'; }
  };
};
// Asking the same doubt again and again feeds waswasa, so say so instead of quietly reassuring.
function again(q) {
  const now = Date.now(), k = [...new Set(words(q))].sort().join(' ');
  state.asked = state.asked.filter(a => now - a.t < 864e5);
  state.asked.push({ k, t: now }); save();
  const n = state.asked.filter(a => a.k === k).length;
  return n > 2 ? `<div class="guide"><h2>You have asked this ${n} times today</h2><p>The answer has not changed. If this is a doubt that keeps coming back, act on the answer once and move on without checking again.</p></div>` : '';
}

addEventListener('hashchange', () => { if (location.hash !== '#waswasa') kind = ''; if (location.hash !== '#slip') slip = null; render(); });
if (loadError) {
  main.innerHTML = '<h1>Your saved entries could not be read</h1><p>Nothing has been deleted. You can start fresh, which replaces them.</p><button class="solid" data-do="reset">Start fresh</button>';
  actions.reset = () => { if (confirm('Delete the unreadable entries and start fresh?')) { localStorage.removeItem(STORE); location.reload(); } };
} else { save(); render(); }
navigator.storage?.persist?.();
if ('serviceWorker' in navigator && !window.Android) navigator.serviceWorker.register('sw.js');
