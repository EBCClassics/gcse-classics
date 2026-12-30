(() => {
'use strict';
const H = window.HUB, S = H.SUBJECTS, $ = q => document.querySelector(q), main = $('#main');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* saved answers: helpful if they work, never needed */
const KEY = 'gcse-classics-hub-v1'; let db = {};
try { if (H.SAVING) db = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
if (typeof db !== 'object' || !db) db = {}; db.miss = db.miss || {}; db.set = db.set || {};
const save = () => { if (H.SAVING) try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
/* anything missed comes back: once it is right it returns the next day, then after three days, then after a week, and then it is done.
   Words are kept as list:number, sentences as topic~set~number */
const BACK = [1, 3, 7], today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
db.when = db.when || {};
const missOf = s => (db.miss[s] = db.miss[s] || []), whenOf = s => (db.when[s] = db.when[s] || {});
const isSent = k => k.includes('~'), dueOn = (s, k) => (whenOf(s)[k] || [0, 0])[1];
const dueOf = (s, sent) => missOf(s).filter(k => isSent(k) === !!sent && dueOn(s, k) <= today());
const laterOf = (s, sent) => missOf(s).filter(k => isSent(k) === !!sent && dueOn(s, k) > today()).length;
const mark = (s, id, ok) => { const m = missOf(s), w = whenOf(s), i = m.indexOf(id);
  if (!ok) { if (i < 0) m.push(id); w[id] = [0, today()]; }
  else if (i >= 0 && dueOn(s, id) <= today()) { const b = (w[id] || [0])[0]; if (b < BACK.length) w[id] = [b + 1, today() + BACK[b]]; else { m.splice(i, 1); delete w[id]; } }
  save(); };
/* look */
const applyLook = () => { const r = document.documentElement; if (db.theme) r.dataset.theme = db.theme; else delete r.dataset.theme; r.style.fontSize = db.size ? db.size + '%' : ''; };
applyLook();
let keys = null; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let jobs = []; const later = f => jobs.push(f);
const I = { home: 'M4 11l8-7 8 7M6 10v10h12V10', vocabulary: 'M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14', grammar: 'M4 5h16v14H4zM4 10h16M10 5v14', constructions: 'M8 4H5v16h3M16 4h3v16h-3M10 9h4M10 15h4', sentences: 'M4 7h16M4 12h16M4 17h10', ch: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6L6 18', cards: 'M8 4h11v13M5 7h11v13H5z', quiz: 'M4 6h2M10 6h10M4 12h2M10 12h10M4 18h2M10 18h10', tick: 'M5 13l5 5L19 7', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5' };
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const AREAS = ['vocabulary', 'grammar', 'constructions', 'sentences'], cap = s => s[0].toUpperCase() + s.slice(1);
const D = s => window.LANG[s], subj = id => S.find(s => s.id === id);
const go = (href, t, d, n) => `<a class="go" href="${href}">${n ? `<i class="n">${n}</i>` : ''}<span><b>${t}</b>${d ? `<span class="sm">${d}</span>` : ''}</span>${ic('ch', 'ch')}</a>`;
const topics = (s, g) => D(s).topics.filter(t => t.group === g), words = s => deck(s, 'all').length;
const lt = (s, x) => `<span lang="${subj(s).lang}">${esc(x)}</span>`;
const mix = x => esc(x).replace(/[\u0370-\u03ff\u1f00-\u1fff][\u0370-\u03ff\u1f00-\u1fff’᾿]*/g, '<span class="gk" lang="grc">$&</span>');
const back = (h, t) => `<a class="back" href="${h}">${ic('ch')}${t}</a>`;

const againLink = (s, sent) => `<a class="again" href="#/${s}/${sent ? 'sentences' : 'vocabulary'}/missed">${pl(dueOf(s, sent).length, sent ? 'sentence' : 'word')} to go back over${ic('ch')}</a>`;

/* ---------- home ---------- */
const blurb = { latin: ['450 words in 15 lists', 'Tables, principal parts, cases', 'Participles to indirect questions', '100 to translate and check'], greek: ['404 words in 20 lists', 'Verbs, pronouns, aorists', 'Participles to result clauses', '310 to translate and check'] };
function home(s) {
  const n = subj(s), words2 = n.language ? dueOf(s).length : 0, sents = n.language ? dueOf(s, 1).length : 0;
  return [n.name, `<section class="hero" style="background:${n.hero.bg};color:${n.hero.ink}">${window.ART[s] || ''}<div class="in"><h1 tabindex="-1">${n.name}</h1><p>Language and set texts for GCSE</p>${n.language ? `<a class="btn w" href="#/${s}/quick">Ten quick questions</a>` : ''}</div></section>
  ${n.language ? `<section class="sec"><h2>Language</h2><div class="tiles">${AREAS.map((a, i) => `<a class="tile t${i}" href="#/${s}/${a}"><span class="glyph" lang="${n.lang}" aria-hidden="true">${n.tiles[i]}</span><b>${cap(a)}</b><span class="sm">${blurb[s][i]}</span></a>`).join('')}</div>${words2 ? againLink(s, 0) : ''}${sents ? againLink(s, 1) : ''}</section>` : ''}
  <section class="sec"><h2>Set texts</h2><div class="texts">${n.texts.map(t => `<article class="t" style="background:${t.bg}"><h3><a href="${H.TEXTS_AT + t.to}">${t.title}</a></h3><p>${t.kind}<span class="wide">. ${t.about}</span></p>${window.ART[t.art]}</article>`).join('')}</div></section>
  <footer><nav aria-label="More">${s === 'latin' ? `<a class="lk" href="${H.TEXTS_AT}big-latin/">Big Latin timer</a>` : ''}<a class="lk" href="${H.TEXTS_AT + H.OLD}">Old version of this site</a><button class="lk" data-do="look">Text size and colours</button></nav><p>Eastbourne College Classics, for the OCR 2027–28 set texts. Nothing you type is sent anywhere.</p></footer>`];
}
/* ---------- vocabulary ---------- */
const listName = v => v.title || `List ${v.id}`, count = v => (v.title && v.id !== 't' ? `List ${v.id}, ` : '') + pl(v.w.length, 'word');
const TIERS = { latin: [[1, 'Learn first', 'In almost every passage.'], [2, 'Common', 'Learn these next.'], [3, 'Less common', 'Check them quickly and learn any you miss.']], greek: [] };
function wordRow(s, w) {
  const h = s === 'latin' ? `<b>${esc(w[0])}</b> ${esc(w[1])}` : esc(w[0]).replace(/^[^,]+/, '<b>$&</b>');
  return [`<span class="w" lang="${subj(s).lang}">${h}${w[3] ? ' <span class="star" lang="en" title="Easy to confuse, or irregular">★</span>' : ''}</span>`, `<span class="m">${mix(w[2])}${w[4] ? `<span class="d">${esc(w[4])}</span>` : ''}</span>`];
}
function vocab(s) {
  const vs = D(s).vocab, n = dueOf(s).length, T = TIERS[s], open = db.tier || 1;
  const firsts = v => v.w[0][0].split(',')[0].split(' ')[0];
  later(() => { const f = $('#find'); f.oninput = () => search(s, f.value); const tg = $('#tiers'); if (tg) { const draw = g => { db.tier = g; save(); tg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === g)); $('#tierlist').innerHTML = `<p class="mut">${T[g - 1][2]}</p>` + vs.filter(v => v.group === g).map(v => go(`#/${s}/vocabulary/${v.id}`, v.title, pl(v.w.length, 'word'), v.id)).join(''); }; tg.onclick = e => { const b = e.target.closest('button'); if (b) draw(+b.dataset.g); }; draw(open); } });
  return ['Vocabulary', `<h1 tabindex="-1">Vocabulary</h1><label class="find">${ic('find')}<input id="find" type="search" autocomplete="off" aria-label="Find a word" placeholder="${s === 'latin' ? 'Find a word in Latin or English' : 'Find a word (no accents needed)'}"></label><div id="hits" aria-live="polite"></div>
  <div id="lists"><a class="cta" href="#/${s}/vocabulary/all/quiz"><span><b>Test me on any words</b><span>Twelve at random from all ${words(s)}</span></span>${ic('ch')}</a>${n ? againLink(s, 0) : ''}
  ${T.length ? `<div class="seg" id="tiers" role="group" aria-label="Which lists">${T.map(t => `<button data-g="${t[0]}">${t[1]}</button>`).join('')}</div><div id="tierlist" class="list"></div>` : `<section class="sec"><h2>Lists</h2>${vs.filter(v => v.id === 't').map(v => `<a class="every" href="#/${s}/vocabulary/t"><b>${v.title}</b><span class="sm">${v.w.length} words</span></a>`).join('')}<div class="nums">${vs.filter(v => v.id !== 't').map(v => `<a href="#/${s}/vocabulary/${v.id}" aria-label="List ${v.id}, starting with ${firsts(v)}">${v.id}</a>`).join('')}</div></section>`}
  <section class="sec list"><h2>More help</h2>${go(`#/${s}/vocabulary/alike`, 'Words that look alike', 'The ones that cause the most mistakes')}${go(`#/${s}/vocabulary/how`, 'How to learn a list', 'A method that works')}</section></div>`];
}
const bare = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ');
function search(s, q) {
  q = bare(q.trim()); $('#lists').hidden = !!q; if (!q) return void ($('#hits').innerHTML = '');
  const r = []; for (const v of D(s).vocab) if (v.id !== 't') for (const w of v.w) if (bare(w[0] + ' ' + w[1] + ' ' + w[2]).split(/[\s,/;()]+/).some(x => x.startsWith(q))) r.push([w, v]);
  $('#hits').innerHTML = r.length ? `<p class="mut sm" style="margin-top:14px">${pl(r.length, 'word')}</p>` + r.slice(0, 40).map(([w]) => `<div class="wd">${wordRow(s, w).join('')}</div>`).join('') + (r.length > 40 ? '<p class="mut">Keep typing to narrow this down.</p>' : '') : '<p class="mut" style="margin-top:14px">No word on these lists matches that. Try the dictionary form, or the start of the word.</p>';
}

function deck(s, id) {
  const all = D(s).vocab; if (id === 'all') return all.filter(v => v.id !== 't').flatMap(v => v.w.map((w, i) => ({ k: v.id + ':' + i, w })));
  if (id === 'missed') return dueOf(s).map(k => { const [l, i] = k.split(':'), v = all.find(x => x.id === l); return v && v.w[i] && { k, w: v.w[i] }; }).filter(Boolean);
  const v = all.find(x => x.id === id); return v && v.w.map((w, i) => ({ k: id + ':' + i, w }));
}
const deckName = (s, id) => id === 'missed' ? 'Words to go back over' : id === 'all' ? 'All words' : listName(D(s).vocab.find(x => x.id === id));
const nothing = (s, sent) => { const n = laterOf(s, sent), w = sent ? 'sentence' : 'word', a = sent ? 'sentences' : 'vocabulary'; return [`${cap(w)}s to go back over`, `${back(`#/${s}/${a}`, cap(a))}<h1 tabindex="-1">Nothing to go back over${n ? ' today' : ''}</h1><p class="lead">${n ? `${pl(n, w)} you missed before will come back in the next few days.` : `${cap(w)}s you miss will come back here, first the next day and then a few days later, until you know them.`}</p>`]; };
function list(s, id) {
  const d = deck(s, id); if (!d || id === 'all') return null; const v = D(s).vocab.find(x => x.id === id), base = `#/${s}/vocabulary/${id}`, st = { cov: 0, star: false };
  if (!d.length) return nothing(s, 0);
  later(() => { const box = $('#deck'), some = d.some(x => x.w[3]) && !d.every(x => x.w[3]);
    const draw = () => { box.innerHTML = `<div class="chips"><button class="chip" data-x="2" aria-pressed="${st.cov === 2}">Hide English</button><button class="chip" data-x="1" aria-pressed="${st.cov === 1}">Hide ${subj(s).name}</button>${some ? `<button class="chip" data-x="s" aria-pressed="${st.star}" aria-label="Tricky words only">★ Tricky</button>` : ''}</div><div class="words h${st.cov}">${(st.star ? d.filter(x => x.w[3]) : d).map(x => `<${st.cov ? 'button data-x="row"' : 'div'} class="wd">${wordRow(s, x.w).join('')}</${st.cov ? 'button' : 'div'}>`).join('')}</div>`; };
    box.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x; if (x === 'row') return b.classList.toggle('on'); if (x === 's') st.star = !st.star; else st.cov = st.cov === +x ? 0 : +x; draw(); box.querySelector(`[data-x="${x}"]`).focus(); }; draw(); });
  return [deckName(s, id), `${back(`#/${s}/vocabulary`, 'Vocabulary')}<h1 tabindex="-1">${deckName(s, id)}</h1><p class="lead">${v ? count(v) : pl(d.length, 'word')}</p><div class="duo"><a href="${base}/cards">${ic('cards')}<b>Flashcards</b></a><a href="${base}/quiz">${ic('quiz')}<b>Quiz</b></a></div><div id="deck"></div>`];
}
/* ---------- full-screen practice ---------- */
const player = (name, href) => [name, `<div class="play"><header><a class="round" href="${href}" aria-label="Stop and go back">${ic('x')}</a><div class="meter"><i id="mt"></i></div><span id="ct" class="sm"></span></header><h1 class="vh" tabindex="-1">${esc(name)}</h1><div id="stage"></div><div id="act"></div></div>`, true];
const step = (i, n) => { $('#mt').style.width = i / n * 100 + '%'; $('#ct').textContent = i < n ? `${i + 1} of ${n}` : ''; };
const stage = (h, c = '') => { const o = $('#stage'); o.className = ''; void o.offsetWidth; o.className = 'in ' + c; o.innerHTML = h; o.scrollTop = 0; }, act = h => { const a = $('#act'); a.className = ''; a.innerHTML = h; a.onclick = null; };
const finish = (ok, n, title, text, btns, extra = '') => { step(n, n); stage(`<div class="end"><p class="score"><b>${ok}</b> out of ${n}</p><div class="dots" aria-hidden="true">${Array.from({ length: Math.min(n, 47) }, (_, i) => `<i class="${i < ok ? 'y' : ''}"></i>`).join('')}</div><h2 tabindex="-1">${title}</h2><p>${text}</p>${extra}</div>`); act(btns); $('#stage h2').focus({ preventScroll: true }); };
function cards(s, id) {
  const all = deck(s, id); if (!all || !all.length) return id === 'missed' ? nothing(s, 0) : null; const base = `#/${s}/vocabulary/${id}`;
  later(() => { let q = shuffle(all), i = 0, miss = [], dir = db.dir || 0, open = false;
    const face = (w, en) => en ? `<span class="mn">${mix(w[2])}</span>` : `<span class="hw" lang="${subj(s).lang}">${esc(w[0])}${w[1] ? `<span class="rest">${esc(w[1])}</span>` : ''}</span>`;
    const show = () => { open = false; step(i, q.length); const w = q[i].w;
      stage(`<div class="cardwrap"><button class="card" id="card"><span class="f">${face(w, dir)}<span class="hint">Tap to turn over</span></span><span class="b" aria-hidden="true">${face(w, dir)}${face(w, !dir)}${w[4] ? `<span class="hint">As in ${esc(w[4])}</span>` : ''}</span></button></div>`);
      act(`<button class="btn o" id="flip2">Start with ${dir ? subj(s).name : 'English'}</button><button class="btn p" id="flip">Turn over</button>`); $('#flip').onclick = $('#card').onclick = turn; $('#flip2').onclick = () => { dir = db.dir = dir ? 0 : 1; save(); show(); }; drag($('#card')); if (i || miss.length) $('#card').focus({ preventScroll: true }); };
    const turn = () => { if (open) return; open = true; const c = $('#card'); c.classList.add('turn'); c.querySelector('.f').setAttribute('aria-hidden', 'true'); c.querySelector('.b').removeAttribute('aria-hidden'); act('<button class="btn no" data-r="0">Not yet</button><button class="btn yes" data-r="1">I knew it</button>'); $('#act').onclick = e => { const b = e.target.closest('[data-r]'); if (b) rate(b.dataset.r === '1'); }; $('#act [data-r="1"]').focus({ preventScroll: true }); };
    const rate = ok => { if (!open) return; open = false; mark(s, q[i].k, ok); if (!ok) miss.push(q[i]); $('#card').classList.add(ok ? 'offr' : 'offl'); act(''); setTimeout(() => { if (!$('#card')) return; ++i < q.length ? show() : end(); }, calm ? 0 : 190); };
    const drag = c => { let x0 = null, dx = 0; c.onpointerdown = e => { if (open) { x0 = e.clientX; dx = 0; c.setPointerCapture(e.pointerId); } }; c.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; c.style.translate = dx + 'px 0'; c.style.rotate = dx / 28 + 'deg'; c.dataset.lean = dx > 50 ? 'y' : dx < -50 ? 'n' : ''; }; c.onpointerup = c.onpointercancel = e => { if (x0 === null) return; x0 = null; if (e.type === 'pointerup' && Math.abs(dx) > 90) return rate(dx > 0); c.style.translate = c.style.rotate = ''; c.dataset.lean = ''; }; };
    keys = e => { if (e.key === 'ArrowRight') rate(true); if (e.key === 'ArrowLeft') rate(false); };
    const end = () => { const m = miss, ok = q.length - m.length; finish(ok, q.length, m.length ? 'Go round again' : 'You knew every word', m.length ? 'Do just the ones you missed, until none are left. They will come back tomorrow too.' : 'Test this list again tomorrow, and once more in a week.', `<a class="btn o" href="${id === 'all' ? `#/${s}/vocabulary` : base}">Finish</a>` + (m.length ? `<button class="btn p" id="ag">Do the ${m.length} I missed</button>` : `<a class="btn p" href="${base}/quiz">Try the quiz</a>`)); if (m.length) $('#ag').onclick = () => { q = shuffle(m); i = 0; miss = []; show(); }; };
    show(); });
  return player(deckName(s, id) + ': flashcards', base);
}
/* one engine for every multiple-choice question: {ask, q, ops, ok, after, k} */
function choices(make, o) {
  later(() => { let qs = make(), i = 0, ok = 0, wrong = [];
    const show = () => { step(i, qs.length); const x = qs[i]; stage(`<p class="ask">${x.ask}</p><h2 class="${x.en ? 'mn' : 'hw'}" tabindex="-1">${x.q}</h2><div class="opts">${x.ops.map((h, k) => `<button class="opt" data-k="${k}">${h}</button>`).join('')}</div>`); act(''); if (i) $('#stage h2').focus({ preventScroll: true });
      $('#stage').onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; const r = +b.dataset.k === x.ok; ok += r; if (!r) wrong.push(x); if (x.k) mark(o.s, x.k, r); if (x.kw && !r) mark(o.s, x.kw, false); $('#stage').querySelectorAll('.opt').forEach((y, k) => { y.disabled = true; y.classList.add(k === x.ok ? 'yes' : y === b ? 'no' : 'dim'); });
        act(`<div class="fb ${r ? 'y' : 'n'}"><div role="status"><b>${r ? 'Right' : 'Not quite'}</b><p>${x.after}</p></div><button class="btn p" id="nx">${i + 1 < qs.length ? 'Next' : 'See how you did'}</button></div>`); $('#act').className = 'up'; $('#nx').focus({ preventScroll: true }); $('#nx').onclick = () => { ++i < qs.length ? show() : end(); }; }; };
    keys = e => { const b = /^[1-4]$/.test(e.key) && document.querySelector(`#stage .opt:nth-child(${e.key})`); if (b) b.click(); };
    const end = () => { $('#stage').onclick = null; finish(ok, qs.length, ok === qs.length ? 'All right' : ok / qs.length >= .7 ? 'Nearly all of them' : 'Worth another go', wrong.length ? 'Look over the ones you missed. Any words will come back for another try.' : 'Try something harder next.', `<a class="btn o" href="${o.href}">Finish</a><button class="btn p" id="ag">${o.more}</button>`, wrong.length ? `<div class="missed">${wrong.map(x => `<p>${x.after}</p>`).join('')}</div>` : ''); $('#ag').onclick = () => { qs = make(); i = ok = 0; wrong = []; show(); }; };
    show(); });
  return player(o.name, o.href);
}
const toks = x => bare(x).replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter(t => t.length > 1 && !['of', 'to', 'the', 'be', 'in', 'or', 'for', 'as', 'plural'].includes(t));
function wordQ(s, c, dir, near) {
  const w = c.w, mine = new Set(toks(w[2])), same = y => y[2] === w[2] || y[0] === w[0] || toks(y[2]).some(t => mine.has(t)), key = dir ? 0 : 2;
  const pick = p => shuffle(p.filter(y => !same(y))).filter((y, k, a) => a.findIndex(z => z[key] === y[key]) === k); let ds = pick(near.map(x => x.w)); if (ds.length < 3) ds = pick(deck(s, 'all').map(x => x.w));
  const ops = shuffle([w, ...ds.slice(0, 3)]), face = (y, en) => en ? mix(y[2]) : lt(s, y[0]);
  return { ask: dir ? `Which is the ${subj(s).name}?` : 'What does it mean?', en: dir, q: face(w, dir), ops: ops.map(y => face(y, !dir)), ok: ops.indexOf(w), after: wordRow(s, w).join(' '), k: c.k };
}
function quiz(s, id) { const d = deck(s, id); if (!d || !d.length) return id === 'missed' ? nothing(s, 0) : null; const base = `#/${s}/vocabulary${id === 'all' ? '' : '/' + id}`;
  return choices(() => shuffle(d).slice(0, 12).map((c, i) => wordQ(s, c, i % 3 === 2, d)), { s, name: deckName(s, id) + ': quiz', href: base, more: 'Another quiz' }); }
const tagged = s => D(s).topics.flatMap(t => ['A', 'B'].flatMap(k => sv(t, k))).filter(y => y.x[2]);
const tagsOf = s => [...new Set(tagged(s).map(y => y.x[2]))];
const NEAR = { 'Purpose clause (PC)': ['Indirect command (IC)', 'Result clause (RC)'], 'Indirect command (IC)': ['Purpose clause (PC)', 'Result clause (RC)'], 'Result clause (RC)': ['Purpose clause (PC)', 'Indirect command (IC)'], 'Direct question': ['Indirect question'], 'Indirect question': ['Indirect statement'], 'Indirect command': ['Infinitive after another verb', 'Indirect statement'] };
const tagOps = (s, tag) => { const n = NEAR[tag] || []; return shuffle([tag, ...n, ...shuffle(tagsOf(s).filter(t => t !== tag && !n.includes(t)))].slice(0, 4)); };
function quick(s) {
  const d = D(s), all = deck(s, 'all');
  const make = () => { const back = shuffle(deck(s, 'missed')).slice(0, 2), rest = shuffle(all.filter(x => !back.some(y => y.k === x.k || y.w[0] === x.w[0]))).slice(0, 6 - back.length);
    const v = [...back, ...rest].map((c, i) => wordQ(s, c, i > 3, all));
    const plain = x => x.replace(/<[^>]+>/g, ''), mean = y => plain(y[1]).split(':').pop().trim(), f = shuffle(d.forms).slice(0, 2).map(x => { const ops = shuffle([x, ...shuffle(d.forms).filter((y, k, z) => mean(y) !== mean(x) && z.findIndex(q => mean(q) === mean(y)) === k).slice(0, 3)]); return { ask: 'What does this form mean?', q: lt(s, x[0]), ops: ops.map(y => plain(y[1]).split(':').pop().trim()), ok: ops.indexOf(x), after: `${lt(s, x[0])} is from ${x[1]}` }; });
    const by = {}; shuffle(tagged(s)).forEach(y => by[y.x[2]] = by[y.x[2]] || y); const c = shuffle(Object.values(by)).slice(0, 2).map(y => { const ops = tagOps(s, y.x[2]); return { ask: 'Which construction is this?', q: `<span class="long">${lt(s, y.x[0])}</span>`, ops, ok: ops.indexOf(y.x[2]), kw: y.id, after: `<b>${y.x[2]}.</b> ${mix(y.x[1].split(' / ')[0])}` }; });
    return shuffle([...v, ...f, ...c]); };
  return choices(make, { s, name: 'Ten quick questions', href: `#/${s}`, more: 'Ten more' });
}
const reveal = (its, q = x => x, a = x => x) => `<div class="rvs">${its.map(x => `<button class="rv" data-do="rv"><span class="q">${q(x[0])}</span><span class="a cov">${a(x[1])}</span></button>`).join('')}</div>`;
const table = (rows, head = true, cls = '') => `<div class="scroll"><table class="${cls}">${rows.map((r, i) => `<tr>${r.map(c => { const t = head && !i ? 'th' : 'td'; return `<${t}>${Array.isArray(c) ? `<button class="gapb" data-a="${esc(c[1])}" aria-label="Gap: show the answer"></button>` : head && !i ? c.replace(/<\/?b>/g, '') : c}</${t}>`; }).join('')}</tr>`).join('')}</table></div>`;
function alike(s) {
  const d = D(s);
  return ['Words that look alike', `${back(`#/${s}/vocabulary`, 'Vocabulary')}<h1 tabindex="-1">Words that look alike</h1>` + (s === 'latin' ? `<p class="lead">Say the meaning, then tap to check. Learn any you miss as a group, and say how they differ.</p><div class="sec">${reveal(d.alike, x => lt(s, x), esc)}</div><section class="sec"><h2>Small words, big differences</h2><ul class="recap">${d.small.split(/(?<=\.) (?=<i[^>]*>(?:ut|ne|quod|quam|num)<)/).map(x => `<li>${x}</li>`).join('')}</ul></section>` : `<p class="lead">Read each group aloud and say how you tell the words apart.</p><div class="sec">${d.alike.slice(1).map(r => `<div style="padding:14px 0;border-bottom:1px solid var(--line)"><h3 class="mut">${r[0].replace(/<\/?b>/g, '')}</h3><p style="margin-top:4px;line-height:1.75">${r[1]}</p></div>`).join('')}</div>`)];
}
function how(s) {
  const la = s === 'latin', L = subj(s).name;
  return ['How to learn a list', `${back(`#/${s}/vocabulary`, 'Vocabulary')}<h1 tabindex="-1">How to learn a list</h1><ol class="sec" style="padding-left:22px;display:grid;gap:10px;max-width:64ch"><li><b>Read</b> the list through once, saying each ${L} entry aloud with its meaning.</li><li><b>Cover</b> the English and say each meaning. Notice which words you miss or hesitate over.</li><li><b>Relearn</b> only those words, then test them again until none are left. The cards do this for you.</li><li><b>Test the whole list again</b> the next day, and once more about a week later.</li></ol>
  <p class="lead">Reading a list over and over feels like learning, but the words do not stay. Making yourself recall a word is what fixes it in your memory.</p>
  <section class="sec"><h2>Learn the extra parts too</h2><ul class="recap">${(la ? ['<b>Principal parts.</b> In a passage you rarely meet the first form. If you know <i lang="la">fero, ferre, tuli, latus</i>, you recognise <i lang="la">tulit</i> (he carried) at once.', '<b>Genitive and gender.</b> The genitive shows you the stem: <i lang="la">iter, itineris</i> explains <i lang="la">itinere</i>. The gender helps you match adjectives to nouns.', '<b>Notes such as + dative.</b> These tell you why a noun is in an unexpected case: <i lang="la">imperator militibus imperavit</i>, the general gave orders to the soldiers.', '<b>Deponent verbs</b> look passive but have active meanings: <i lang="la">conatus est</i> is ‘he tried’, not ‘he was tried’.'] : [`<b>Principal parts.</b> Many Greek verbs change their stem in the aorist, so ${lt(s, 'ἤγαγε')} is impossible to look up unless you know it comes from ${lt(s, 'ἄγω')}.`, `<b>Genitive and article.</b> In ${lt(s, 'ναῦς, νεώς, ἡ')} the genitive gives you the stem for the other cases, and the article gives the gender.`, `<b>+ dat, + gen, + inf</b> tell you what to expect next: with ${lt(s, 'ἕπομαι')} + dat, the person followed is in the dative.`]).map(x => `<li>${x}</li>`).join('')}</ul></section>
  <section class="sec"><h2>Other ways to test yourself</h2><ul class="recap"><li><b>Write everything you remember.</b> Give yourself three minutes to write down every word from a list, with meanings. Then check what you missed.</li><li><b>Ask someone at home.</b> They read out the ${L}; you give the meaning.</li><li><b>Make a link.</b> Think of an English word that comes from the ${L}. This also helps with the derivation question.</li></ul></section>`];
}
/* reference pages in Grammar */
const REF = { latin: [['tables', 'Noun and verb tables', 'Nouns, adjectives, pronouns and every tense'], ['parts', 'Principal parts', 'The patterns, then the exceptions'], ['forms', 'Form to dictionary', '30 verb forms as you meet them in a passage'], ['cases', 'What the cases do', 'The main uses of each case'], ['endings', 'Verb endings', 'Spot the person, tense and subjunctive'], ['questions', 'Answering grammar questions', 'What to write for each type']],
  greek: [['tables', 'Noun and verb tables', 'The article, nouns, παύω and infinitives'], ['parts', 'Principal parts', 'Verbs that change their stem'], ['forms', 'Form to dictionary', '20 verb forms as you meet them in a passage'], ['questions', 'Answering grammar questions', 'What to write for each type']] };
const lastScore = k => db.set[k] ? `Last time: ${db.set[k][0]} out of ${db.set[k][1]}` : '';
const sub = { c1: 'puella videns, servi liberati', c2: 'urbe capta', c3: 'dixit servum currere', c4: 'ut, ne, tam … ut', c5: 'timebat ne, cum, rogavit cur' };
const topicRow = (s, t) => go(`#/${s}/${t.group}/${t.id}`, mix(t.title), lastScore(`${s}-${t.id}-A`) || (s === 'latin' ? lt(s, sub[t.id]) : lt(s, t.ex.s)));
function grammar(s) {
  const t = topics(s, 'grammar');
  return ['Grammar', `<h1 tabindex="-1">Grammar</h1><p class="lead">Forms and endings: what a word is, before you decide what the sentence means.</p>${t.length ? `<section class="sec list"><h2>Topics</h2>${t.map(x => topicRow(s, x)).join('')}</section>` : ''}<section class="sec list"><h2>${t.length ? 'Tables and reference' : 'Tables and tests'}</h2>${REF[s].map(r => go(`#/${s}/grammar/${r[0]}`, r[1], mix(r[2]))).join('')}</section>`];
}
function ref(s, id) {
  const r = REF[s].find(x => x[0] === id); if (!r) return null; const d = D(s); let b = '';
  if (id === 'forms') b = `<p class="lead">Which verb does each form come from, and what does the form mean? Say both, then tap to check.</p><div class="sec">${reveal(d.forms, x => lt(s, x))}</div>`;
  if (id === 'parts') b = s === 'latin' ? `<p class="lead">Most perfect stems follow a handful of patterns. Learn the pattern, then the exceptions.</p>${table(d.pp)}` : `<p class="lead">The aorist stem is the one you meet most, in participles and infinitives too: ${lt(s, 'λαβών')} (having taken), ${lt(s, 'ἐλθεῖν')} (to come).</p>${table(d.pp, true, 'forms')}`;
  if (id === 'cases') b = table(d.cases);
  if (id === 'endings') b = table(d.endings, false);
  if (id === 'questions') b = `<p class="lead">Section A of the language paper has 10 marks of short questions on the grammar of the first passage. Each needs a short, precise answer.${s === 'greek' ? ' In Greek they are only asked about words on the Restricted Vocabulary List.' : ''}</p>${table(d.gq)}<p style="max-width:66ch">${s === 'latin' ? d.deriv : d.gqp[d.gqp.length - 1].replace(' The derivation column in Lists 1–9 gives you a bank of them.', ' The vocabulary lists give you a bank of them.')}</p>`;
  if (id === 'tables' && d.tool) { const secs = []; d.tool.slice(2).forEach(x => { const t = x.h && x.h.replace(/<\/?b>/g, ''); if (x.k === 'h' && !/^(Active)$/.test(t)) secs.push([t, []]); else if (/^Verb endings/.test(x.h || '')) secs.push(['Verbs: active', []]); else if (t !== 'Active') secs[secs.length - 1][1].push(x); });
    secs.forEach(x => x[0] = { 'The article': 'Article', 'First and second declension': 'Nouns 1 and 2', 'Third declension': 'Nouns 3', 'What the cases do': 'Cases', 'Middle and passive': 'Verbs: middle and passive', 'Spotting the tense and voice': 'Spot the tense' }[x[0]] || x[0]);
    b = tabbed(secs.map(([t, xs]) => ({ t, subs: [['', xs.map(x => x.k === 't' ? table(x.rows, x.rows[0].length > 2 || /If you see/.test(x.rows[0][0]), x.rows[0].length > 3 ? 'forms' : '') : `<p style="max-width:66ch">${x.h}</p>`).join('')]] }))); }
  if (id === 'tables' && d.tabs) b = tabbed(d.tabs.map(x => ({ t: x.t, subs: (x.subs || [['', x.rows, x.h]]).map(([n, rows, h]) => [n, table(rows, true, rows[0].length > 4 ? 'forms' : 'forms fit') + (h ? `<p style="max-width:66ch">${h}</p>` : '')]) })));
  return [r[1], `${back(`#/${s}/grammar`, 'Grammar')}<h1 tabindex="-1">${r[1]}</h1>${b}`];
}

/* tables, one at a time: a tab, sometimes a second row of tabs, and a way to cover the forms */
function tabbed(tabs) {
  later(() => { const T = $('#tabs'), U = $('#subs'), K = $('#hide'), B = $('#tab'); let a = 0, c = 0, hide = false;
    const press = (el, k) => [...el.children].forEach((y, j) => y.setAttribute('aria-pressed', j === k));
    const cells = () => { B.classList.toggle('hid', hide); K.setAttribute('aria-pressed', hide); B.querySelectorAll('td:not(:first-child)').forEach(x => { x.classList.remove('on'); hide ? x.setAttribute('tabindex', 0) : x.removeAttribute('tabindex'); if (hide) { x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Hidden: show the form'); } else { x.removeAttribute('role'); x.removeAttribute('aria-label'); } }); };
    const draw = () => { const t = tabs[a]; press(T, a); U.hidden = t.subs.length < 2; U.innerHTML = t.subs.map(x => `<button class="chip">${mix(x[0])}</button>`).join(''); press(U, c); B.innerHTML = t.subs[c][1]; cells(); };
    const show = x => { if (!hide || !x) return; x.classList.add('on'); x.removeAttribute('aria-label'); };
    const near = b => b.scrollIntoView({ block: 'nearest', inline: 'center' });
    T.onclick = e => { const y = e.target.closest('button'); if (y) { a = [...T.children].indexOf(y); c = 0; draw(); near(y); } };
    U.onclick = e => { const y = e.target.closest('button'); if (y) { c = [...U.children].indexOf(y); draw(); U.children[c].focus({ preventScroll: true }); near(U.children[c]); } };
    K.onclick = () => { hide = !hide; cells(); }; B.onclick = e => show(e.target.closest('td:not(:first-child)')); B.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { const x = e.target.closest('td[tabindex]'); if (x) { e.preventDefault(); show(x); } } }; draw(); });
  return `<div class="chips" id="tabs" role="group" aria-label="Which table">${tabs.map(x => `<button class="chip">${x.t}</button>`).join('')}</div><div class="chips sub" id="subs" role="group" aria-label="Which part"></div><div class="tool"><button class="chip" id="hide" aria-pressed="false">Hide the forms</button><span class="mut sm">Then tap each to check.</span></div><div id="tab"></div>`;
}
function constructions(s) {
  return ['Constructions', `<h1 tabindex="-1">Constructions</h1><p class="lead">How the parts of a sentence fit together.</p><a class="cta" href="#/${s}/sentences/mixed"><span><b>Can you spot them?</b><span>Ten mixed sentences: name it, then translate</span></span>${ic('ch')}</a><div class="sec list">${topics(s, 'constructions').map(t => topicRow(s, t)).join('')}</div>`];
}
/* a topic is a few short steps, not one long page */
function topic(s, t, at) {
  const p = `#/${s}/${t.group}`, me = `${p}/${t.id}`, L = subj(s).lang, st = [['learn', 'Recap']];
  if (t.ex) st.push(['example', 'Example']); if (t.warm) st.push(['warm', 'Warm-up']); if (t.tables && t.tables.length) st.push(['tables', 'Tables']); st.push(['practise', 'Practise']);
  const i = Math.max(0, st.findIndex(x => x[0] === (at || 'learn'))); if (at && st[i][0] !== at) return null; const k = st[i][0]; let b = '';
  if (k === 'learn') b = `${/gapb/.test(t.recap.join('')) ? '<p class="mut">Fill each gap in your head, then tap it to check.</p>' : ''}<ul class="points">${t.recap.map(x => `<li>${x}</li>`).join('')}</ul>`;
  if (k === 'example') { later(() => { let n = 0; const li = [...document.querySelectorAll('.ex li')], b = $('#more'); b.onclick = () => { if (n < li.length) { li[n].hidden = false; if (li[n].id === 'tr') b.remove(); n++; } }; });
    b = `<div class="ex"><p class="big" lang="${L}">${esc(t.ex.s)}</p><p class="mut">Try it yourself first, then go through it a step at a time.</p><ol>${t.ex.steps.map((x, j) => `<li hidden><i class="n">${j + 1}</i><span>${x}</span></li>`).join('')}<li hidden id="tr"><i class="n">${ic('tick')}</i><b>${esc(t.ex.t)}</b></li></ol><button class="btn w2" id="more">Show the next step</button></div>`; }
  if (k === 'warm') b = `<p class="mut">${mix(t.warm.q)} Then tap to check.</p>${reveal(t.warm.items, x => lt(s, x), mix)}`;
  if (k === 'tables') b = t.tables.map(x => x.k === 't' ? table([x.head, ...x.rows], true, x.head.length > 3 ? 'forms' : '') : x.k === 'h' ? `<h2 style="margin-top:18px">${x.h}</h2>` : `<p style="max-width:66ch;margin-top:8px">${x.h}</p>`).join('');
  if (k === 'practise') b = `<div class="sets">${[['A', 'Check A', 'Start here. Ten sentences.'], ['B', 'Set B', 'Ten more, if Check A showed you need them.']].map(([c, n, x]) => `<div class="setc"><h2><a href="${me}/${c}">${n}</a></h2><p>${lastScore(`${s}-${t.id}-${c}`) || x}</p><span class="btn ${c === 'A' ? 'p' : 'w2'}" aria-hidden="true">Start</span><a class="lk" href="${me}/${c}-page">See all ten on one page</a></div>`).join('')}</div>`;
  const nx = st[i + 1];
  return [t.title, `${back(p, cap(t.group))}<h1 tabindex="-1">${mix(t.title)}</h1><nav class="steps" aria-label="Steps in this topic">${st.map(([a, n], j) => `<a href="${me}${j ? '/' + a : ''}"${j === i ? ' aria-current="step"' : ''}>${n}</a>`).join('')}</nav><div class="body">${b}</div>${nx ? `<div class="next"><a class="btn p" href="${me}/${nx[0]}">Next: ${nx[1].toLowerCase()}${ic('ch')}</a></div>` : ''}`];
}
function sentences(s) {
  const d = D(s), all = d.topics;
  return ['Sentences', `<h1 tabindex="-1">Sentences</h1><p class="lead">Translate it, check it, and give yourself the mark if you got the construction right.</p>
  <a class="cta" href="#/${s}/sentences/mixed"><span><b>Ten mixed sentences</b><span>Name the construction, then translate</span></span>${ic('ch')}</a>
  ${dueOf(s, 1).length ? againLink(s, 1) : ''}<section class="sec"><h2>Choose what goes in</h2><p class="mut" style="margin-bottom:12px">Pick the topics you want, then do ten from those.</p><div class="chips wrap" id="pick">${all.map(t => `<button class="chip" data-id="${t.id}" aria-pressed="false">${mix(t.title)}</button>`).join('')}</div><button class="btn o" id="pickgo" style="margin-top:16px;width:100%;max-width:360px" disabled>Choose at least one topic</button></section>
  ${d.mixed ? `<section class="sec list"><h2>Harder practice</h2>${d.mixed.map(m => go(`#/${s}/sentences/${m.id}`, m.title === 'Polycrates’ ring' ? 'The story of Polycrates’ ring' : m.title, m.id === 'm1' ? 'One construction in each sentence' : m.id === 'm2' ? 'Two constructions in most sentences' : 'From Herodotus Book 3, in ten sentences')).join('')}</section>` : ''}
  <details class="sec"><summary>A method for any sentence</summary><ol style="padding-left:22px;display:grid;gap:8px;max-width:64ch"><li><b>Find the verb</b>, or verbs. Work out person, tense and voice from the ending.</li><li><b>Find the subject:</b> a nominative, or the person in the verb ending.</li><li><b>Find the object</b> and any other nouns, with their prepositions.</li><li><b>Find every participle</b> and the noun it agrees with.</li><li><b>Translate, then reread your English.</b> If it does not make sense, go back to the verb.</li></ol></details>`];
}
function pickSetup(s) { const el = $('#pick'); if (!el) return; const b = $('#pickgo'), on = () => [...el.querySelectorAll('[aria-pressed=true]')].map(x => x.dataset.id);
  el.onclick = e => { const c = e.target.closest('.chip'); if (!c) return; c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true'); const n = on().length; b.disabled = !n; b.className = 'btn ' + (n ? 'p' : 'o'); b.textContent = n ? `Start ten from ${pl(n, 'topic')}` : 'Choose at least one topic'; };
  b.onclick = () => { location.hash = `#/${s}/sentences/pick-${on().join('-')}`; }; }

/* ---------- a set of sentences ---------- */
function sv(t, k) { return t[k].map((x, i) => ({ x, gl: t['g' + k], id: `${t.id}~${k}~${i}` })); }
const noteOf = (x, tag) => (tag && x[2]) || x[3] ? `<p class="sm">${tag && x[2] ? `<b>${x[2]}.</b> ` : ''}${x[3] ? mix(x[3]) : ''}</p>` : '';
const plainW = y => bare(y).replace(/[^\p{L} ]/gu, '');
function glossFor(it) { if (!it.gl) return ''; const sent = plainW(it.x[0]).split(' '); const g = it.gl.split(' · ').filter(e => plainW(e).split(' ').filter(y => y.length > 2).some(y => sent.some(z => z === y || y.length > 3 && z.slice(0, 4) === y.slice(0, 4) || (y.length > 5 && z.includes(y.slice(0, 5)))))); return g.length ? `<p class="gl">${g.map(mix).join('<br>')}</p>` : ''; }
function setPage(s, o) { // name, back, items, key, tag, next, advice, page
  const lang = subj(s).lang; if (o.page) return onePage(s, o);
  later(() => { let q = o.items(), i = 0, ok = 0, miss = [], again = false;
    const show = () => { step(i, q.length); const it = q[i], x = it.x, name = o.tag && x[2]; stage(`<h2 class="hw s" lang="${lang}" tabindex="-1">${esc(x[0])}</h2>${glossFor(it)}<div id="st"></div>`); if (i || again) $('#stage h2').focus({ preventScroll: true }); name ? pick(x) : write(x); };
    const pick = x => { act(''); $('#st').innerHTML = `<p class="ask">Which construction is this?</p><div class="opts">${tagOps(s, x[2]).map(t => `<button class="opt" data-t="${t}">${t}</button>`).join('')}</div>`; $('#st').onclick = e => { const b = e.target.closest('.opt'); if (!b) return; $('#st').onclick = null; const r = b.dataset.t === x[2]; $('#st').innerHTML = `<p class="pill ${r ? 'y' : 'n'}" role="status"><b>${r ? '' : 'Not quite: '}${x[2]}</b></p>`; write(x); }; };
    const write = x => { $('#st').insertAdjacentHTML('beforeend', '<div id="wr"><p class="ask">Say or write your translation, then check it.</p><button class="lk" id="ty">Type it here</button></div>'); act('<button class="btn p" id="chk">Show the translation</button>'); if ($('.pill')) $('#chk').focus({ preventScroll: true });
      $('#ty').onclick = () => { $('#wr').innerHTML = '<label class="ask" for="ta">Your translation</label><textarea id="ta" spellcheck="false"></textarea>'; $('#ta').focus(); };
      $('#chk').onclick = () => { const mine = $('#ta') && $('#ta').value.trim(); $('#wr').innerHTML = `${mine ? `<p class="ask">You wrote</p><p>${esc(mine)}</p>` : ''}<div class="model" tabindex="-1">${x[1].split(/ \/ (?=[A-Z])/).map((a, k) => `<p>${k ? '<span class="mut">or</span> ' : ''}${mix(a)}</p>`).join('')}${noteOf(x, !o.tag && 0)}</div>`; act('<p>Did you get the construction right?</p><button class="btn no" data-r="0">Not yet</button><button class="btn yes" data-r="1">Yes</button>'); $('#act').className = 'up'; $('#act').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { rate(b.dataset.r === '1'); } }; $('#act [data-r="1"]').focus({ preventScroll: true }); $('#wr .model').scrollIntoView({ block: 'nearest' }); }; };
    const rate = y => { if (q[i].id) mark(s, q[i].id, y); y ? ok++ : miss.push(q[i]); ++i < q.length ? show() : end(); };
    keys = e => { const b = /^[1-4]$/.test(e.key) && e.target.id !== 'ta' && document.querySelector(`#st .opt:nth-child(${e.key})`); if (b) b.click(); };
    const end = () => { const n = q.length, r = ok / n, lv = r >= .9 ? 0 : r >= .6 ? 1 : 2, m = miss; if (o.key && !again) { db.set[o.key] = [ok, n]; save(); }
      const adv = (o.advice || ['Move on to something harder, or come back to this in a week.', 'Look at the ones you missed, then do another ten.', 'Go back to the recap for the ones you missed, then try again.'])[lv];
      finish(ok, n, ['Secure', 'Nearly', 'Not yet'][lv], again ? 'Those were just the ones you missed.' : adv, `<a class="btn o" href="${o.back[0]}">Finish</a>` + (m.length ? `<button class="btn ${o.next && lv && !again ? 'o' : 'p'}" id="ag">Do the ${m.length} I missed</button>` : '') + (o.next && lv && !again ? `<a class="btn p" href="${o.next[0]}">${o.next[1]}</a>` : !m.length && !o.once ? `<button class="btn p" id="al">${o.key ? 'Do this set again' : 'Ten more'}</button>` : ''), m.length ? `<div class="missed">${m.map(y => `<div><p class="big" lang="${lang}">${esc(y.x[0])}</p><p>${mix(y.x[1])}</p>${noteOf(y.x, o.tag)}</div>`).join('')}</div>` : '');
      if ($('#ag')) $('#ag').onclick = () => { q = m; i = ok = 0; miss = []; again = true; show(); }; if ($('#al')) $('#al').onclick = () => { q = o.items(); i = ok = 0; miss = []; again = false; show(); }; };
    show(); });
  return player(o.name, o.back[0]);
}
function onePage(s, o) { const q = o.items(), lang = subj(s).lang, gl = [...new Set(q.map(x => x.gl).filter(Boolean).flatMap(x => x.split(' · ')))];
  return [o.name, `${back(o.back[0], mix(o.back[1]))}<h1 tabindex="-1">${mix(o.name)}</h1>${gl.length ? `<p class="gl">${gl.map(mix).join('<br>')}</p>` : ''}<ol class="ten">${q.map((it, k) => `<li><p class="big" lang="${lang}"><span class="mut sm" lang="en">${k + 1}</span> ${esc(it.x[0])}</p><button class="lk" data-do="ans">Show the answer</button><div class="model" hidden><p>${mix(it.x[1])}</p>${noteOf(it.x, o.tag)}</div></li>`).join('')}</ol><button class="btn p" data-do="allans" style="margin-top:18px">Show all the answers</button>`];
}
function sentenceSet(s, id) {
  const page = /-page$/.test(id); id = id.replace(/-page$/, '');
  const d = D(s), B = [`#/${s}/sentences`, 'Sentences'];
  if (id === 'mixed') { const pool = tagged(s);
    const items = () => { const by = {}; shuffle(pool).forEach(y => (by[y.x[2]] = by[y.x[2]] || []).push(y)); const ks = shuffle(Object.keys(by)), out = []; for (let k = 0; out.length < 10; k++) { const a = by[ks[k % ks.length]]; if (a.length) out.push(a.pop()); } return shuffle(out); };
    return setPage(s, { name: 'Ten mixed sentences', back: B, items, tag: true }); }
  if (id.startsWith('pick-')) { const ids = id.slice(5).split('-'), ts = d.topics.filter(t => ids.includes(t.id)); if (!ts.length) return null; const pool = ts.flatMap(t => ['A', 'B'].flatMap(k => sv(t, k)));
    return setPage(s, { name: 'Ten from your topics', back: B, items: () => shuffle(pool).slice(0, 10), tag: ts.length > 1 }); }
  if (id === 'missed') { const all = [...d.topics.flatMap(t => ['A', 'B'].flatMap(k => sv(t, k))), ...(d.mixed || []).flatMap(m => sv(m, 'A'))], due = dueOf(s, 1), items = () => shuffle(all.filter(y => due.includes(y.id))).slice(0, 10);
    return items().length ? setPage(s, { name: 'Sentences to go back over', back: B, items, tag: true, once: true, advice: ['These will come back in a few days, to check that you still know them.', 'Look at the ones you missed. They will come back tomorrow.', 'Look at the ones you missed, and reread the recap for that topic. They will come back tomorrow.'] }) : nothing(s, 1); }
  const m = (d.mixed || []).find(x => x.id === id); if (!m) return null;
  return setPage(s, { name: m.title, back: B, items: () => sv(m, 'A'), key: `${s}-${m.id}`, page });
}

/* ---------- routes ---------- */
function route() {
  const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent); let [s, a, b, c] = p, r; keys = null; jobs = [];
  if ($('#dlg').open) $('#dlg').close(); let n = subj(s); if (!n) { n = subj(db.sub) || S[0]; if (s) a = 'missing'; s = n.id; } if (db.sub !== s) { db.sub = s; save(); }
  if (!a) r = home(s); else if (!n.language) r = null;
  else if (a === 'quick') r = quick(s);
  else if (a === 'vocabulary') r = !b ? vocab(s) : b === 'alike' ? alike(s) : b === 'how' ? how(s) : c === 'cards' ? cards(s, b) : c === 'quiz' ? quiz(s, b) : list(s, b);
  else if (a === 'sentences') r = b ? sentenceSet(s, b) : sentences(s);
  else if (a === 'grammar' || a === 'constructions') { const t = b && topics(s, a).find(x => x.id === b), base = `#/${s}/${a}/${b}`;
    if (!b) r = a === 'grammar' ? grammar(s) : constructions(s); else if (!t) r = a === 'grammar' ? ref(s, b) : null;
    else if (/^[AB](-page)?$/.test(c || '')) { const k = c[0]; r = setPage(s, { page: c.length > 1, name: `${t.title}: ${k === 'A' ? 'Check A' : 'Set B'}`, back: [base + '/practise', t.title], items: () => sv(t, k), key: `${s}-${t.id}-${k}`, tag: new Set([...t.A, ...t.B].map(x => x[2]).filter(Boolean)).size > 1, next: k === 'A' ? [`${base}/B`, 'Do Set B'] : null, advice: k === 'A' ? ['Move on to the next topic.', 'Do Set B.', 'Reread the recap and your class notes, do Set B, then try Check A again in a few days.'] : ['Move on to the next topic.', 'Look at the ones you missed, then move on. Come back to this in a week.', 'Reread the recap, then try Check A again in a few days. Bring any you are stuck on to your teacher.'] }); }
    else r = topic(s, t, c); }
  if (!r) { jobs = []; r = ['Not found', `<h1 tabindex="-1">That page is not here</h1><p class="lead"><a class="lk" href="#/${s}">Go back to ${n.name}</a></p>`]; }
  const stay = route.was === `${s}/${a}/${b}` && c !== undefined && !r[2]; route.was = `${s}/${a}/${b}`;
  const B = document.body; B.classList.toggle('playing', !!r[2]); B.classList.toggle('home', !a); B.dataset.s = s; shell(n, a);
  document.title = `${r[0]}, ${a ? n.name + ', ' : ''}EBC GCSE Classics Hub`; main.innerHTML = r[2] ? r[1] : `<div class="page">${r[1]}</div>`; window.scrollTo(0, 0);
  main.querySelectorAll('.points .gapb').forEach(x => x.setAttribute('aria-label', 'Gap: show the answer'));
  if (a === 'sentences' && !b) pickSetup(s); const js = jobs; jobs = []; js.forEach(f => f());
  if (route.on && !(r[2] && document.activeElement && main.contains(document.activeElement))) main.querySelector('h1')?.focus({ preventScroll: true }); route.on = true;
}
function shell(n, a) {
  $('#top').innerHTML = `<div id="bar"><a class="brand" href="#/${n.id}"><span>EBC GCSE</span> <span>Classics Hub</span></a><span class="sp"></span><div class="sw" role="navigation" aria-label="Subject">${S.map(x => `<a href="#/${x.id}${a && a !== 'quick' && x.language ? '/' + a : ''}"${n === x ? ' aria-current="true"' : ''}>${x.name}</a>`).join('')}</div><button class="round" data-do="look" aria-label="Text size and colours"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18L8.500 5 14 18M5 13.500h7M15.500 18l3-7 3 7M16.500 15.500h4"/></svg></button></div>`;
  const li = (x, l) => `<a href="#/${n.id}${x ? '/' + x : ''}"${(a || '') === x ? ' aria-current="page"' : ''}>${ic(x || 'home')}<span>${l || cap(x)}</span></a>`, all = n.language ? AREAS : [];
  $('#nav').innerHTML = li('', 'Home') + all.map(x => li(x)).join('');
  $('#rail').innerHTML = `<a class="brand" href="#/${n.id}"><span>EBC GCSE</span> <span>Classics Hub</span></a>${li('', n.name)}${all.map(x => li(x)).join('')}<hr>${n.texts.map(t => `<a href="${H.TEXTS_AT + t.to}">${t.title}</a>`).join('')}`;
}
function look() {
  const d = $('#dlg'), seg = (k, o) => `<div class="seg">${o.map(([v, t]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${String(db[k] || '') === String(v)}">${t}</button>`).join('')}</div>`;
  const draw = () => { d.innerHTML = `<h2 id="dt">Text size and colours</h2><div class="set"><b>Text size</b>${seg('size', [['', 'Normal'], [112, 'Large'], [125, 'Larger']])}</div><div class="set"><b>Colours</b>${seg('theme', [['', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']])}</div>${H.SAVING ? '<p class="sm mut" style="margin-top:14px">Your scores and missed words are kept in this browser only.</p><button class="lk" data-k="clear">Clear them</button>' : ''}<div class="act"><button class="btn p" data-k="x">Done</button></div>`; };
  draw(); d.showModal();
  d.onclick = e => { const b = e.target.closest('[data-k]'); if (e.target === d) return d.close(); if (!b) return; const k = b.dataset.k; if (k === 'x') return d.close(); if (k === 'clear') { db.miss = {}; db.set = {}; save(); b.outerHTML = '<p role="status" style="min-height:44px;padding-top:10px"><b>Cleared.</b></p>'; return; } db[k] = b.dataset.v; save(); applyLook(); draw(); d.querySelector(`[data-k=${k}][data-v="${db[k]}"]`).focus(); };
}
document.addEventListener('click', e => {
  const g = e.target.closest('.gapb'); if (g) { if (!g.textContent) { g.innerHTML = mix(g.dataset.a); g.classList.add('on'); g.removeAttribute('aria-label'); } return; }
  const b = e.target.closest('[data-do]'); if (!b) return; const k = b.dataset.do;
  if (k === 'look') look(); if (k === 'rv') b.querySelector('.a').classList.remove('cov');
  if (k === 'ans') { b.nextElementSibling.hidden = false; b.remove(); } if (k === 'allans') { main.querySelectorAll('.ten [hidden]').forEach(x => x.hidden = false); main.querySelectorAll('.ten [data-do=ans]').forEach(x => x.remove()); b.remove(); }
});
document.addEventListener('keydown', e => { if (keys && !$('#dlg').open && !e.metaKey && !e.ctrlKey) keys(e); if (e.key === 'Escape' && document.body.classList.contains('playing')) main.querySelector('header a').click(); });
document.querySelector('.skip').onclick = e => { e.preventDefault(); main.focus(); };
addEventListener('hashchange', route); route();
})();
