{
/* SETTINGS. Change these two words and nothing else.
   SAVING   true:  progress and answers are kept in the pupil's own browser between visits (pupils can still switch it off).
            false: nothing is kept; everything clears when the page closes.
   PREVIEW  true:  shows the design notes for staff. Set in data.js: CFG.preview. */
const SAVING = true, PREVIEW = window.CFG.preview;
const C = window.CFG, LA = C.lang === 'la', LG = C.lang, LN = C.langName;
const OLD = PREVIEW ? C.live : 'old/';
const S = window.TEXT, KEY = window.CFG.key, DAY = 864e5, GAPS = [1, 1, 3, 7, 16, 35];
const $ = q => document.querySelector(q), main = $('#main');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = w => w.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
const STOP = new Set('the a an and or but of to in on at is are was were be been it its they them he him his we you that this these those with by for from as not so had has have would'.split(' '));
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const HUB = '../#/latin';
const I = { hub: icon('<path d="M12 3.500 21 8.500v1.500H3V8.500zM6 10v7M12 10v7M18 10v7M3 20h18"/>'), list: icon('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'), home: icon('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>'), text: icon('<path d="M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14"/>'),
  practise: icon('<path d="M4 12a8 8 0 0 1 14-5.300L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.300L4 15M4 20v-5h5"/>'), progress: icon('<path d="M5 20v-6M12 20V9M19 20V4"/>'),
  aa: icon('<path d="M3 18 8 6l5 12M5 14h6M15 18l3-8 3 8M16 15.500h4"/>'), x: icon('<path d="M6 6l12 12M18 6 6 18"/>'), l: icon('<path d="M15 5l-7 7 7 7"/>'), r: icon('<path d="M9 5l7 7-7 7"/>'), down: icon('<path d="M6 9l6 6 6-6"/>'), big: icon('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>') };

/* ---------- text helpers ---------- */
S.forEach((s, i) => { s.i = i; s.exam ||= {};
  /* texts without separate analysis notes use their style points as the notes */
  s.exam.notes ||= s.style.map(f => ({ ln: f.ref, gk: f.gk, en: f.en, type: f.tech, note: f.effect, star: true, plain: 1 })); s.flat = s.lines.flatMap(l => l.t); s.units = s.sense.map((q, u) => s.flat.filter(t => t.u === u));
  const seen = new Set(); s.flat.forEach(t => { if (t.link != null) t.to = s.flat[t.link]; }); s.vocab = s.flat.filter(t => !t.g && !t.name && !seen.has(t.h) && seen.add(t.h));
  s.stars = s.exam.notes.map((n, k) => ({ ...n, id: `${i}n${k}` })).filter(n => n.star); });
/* what a section is called: some texts have two authors and number each one */
const nm = s => s.lab || `Section ${s.n}`, nms = s => s.lab || `section ${s.n}`, no = s => s.no || s.n;
const rng = s => `${s.range}${s.alt ? ` (${C.altName} ${s.alt})` : ''}`;
/* a heading where the author changes, for texts that number each author separately */
const grp = x => x.lab && x.no === '1' ? `<h3 class="grp">${x.author}</h3>` : '';
const isArt = t => t.h === 'ὁ, ἡ, τό';
function near(a, b) { if (b.length < 4 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y; }
const tidy = a => a.map(x => x.trim()).filter(Boolean).join(' ').replace(/ ([,.;?:])/g, '$1');
/* Group tokens in English order. An article joins only the word that follows it in the English, so the English always reads correctly. */
/* -que and other enclitics with their own number become separate pieces */
const pieces = toks => toks.flatMap(t => !t.enc ? [t] : t.pc ||= [{ ...t, s: t.s.slice(0, -t.enc.s.length), p: '', enc: null, src: t, host: 1 }, { ...t, pre: '', s: t.enc.s, e: t.enc.e, k: t.enc.k, enc: null, to: null, src: t, isEnc: 1 }]);
const src = t => t.src || t;
function construe(toks) { toks = pieces(toks);
  const o = [...toks].sort((a, b) => a.k - b.k), items = []; let hold = [];
  o.forEach(t => { if (isArt(t) && t !== o[o.length - 1]) return hold.push(t);
    if (!(t.e || "").trim()) return;
    items.push({ toks: [...hold, t], en: tidy([...hold, t].map(x => x.e || '')) }); hold = []; });
  if (hold.length && items.length) items[items.length - 1].toks.push(...hold);
  toks.forEach(t => { if (t.to && !(t.e || '').trim()) items.find(x => x.toks.some(y => src(y) === t.to && !y.isEnc))?.toks.push(t); });
  return items;
}
/* a phrase set out for reading: verse keeps its lines, with the rest of each line faded */
const unitLat = (s, u) => !C.verse ? esc(s.sense[u].lat) : s.lines.filter(l => l.t.some(t => t.u === u)).map(l => `<span class="vl"><i>${l.n}</i><span>${l.t.map(t => { const w = esc((t.pre || '') + t.s + (t.p || '')); return t.u === u ? w : `<span class="ctx">${w}</span>`; }).join(' ')}</span></span>`).join('');
const clauses = s => { const out = []; let c = []; s.flat.forEach(t => { c.push(t); if (/[.;·]/.test(t.p || '')) { out.push(c); c = []; } }); if (c.length) out.push(c); return out; };
/* a line as printed, with -que joined to its word */
const whole = l => l.t.map(t => (t.pre || '') + t.s + (t.p || '')).join(' ').replace(/ -(?=\p{L})/gu, '');
const lineOf = (s, t) => s.lines.find(l => l.t.includes(t)).n;

/* ---------- saved state (this device only) ---------- */
const fresh = () => ({ v: 1, sec: 0, words: {}, units: {}, notes: {}, ex: {}, page: {}, disp: { size: 0, lead: 0, wide: 0, hc: 0 } });
let st;
let keep = SAVING;
try { if (localStorage.getItem(KEY + '-keep') === '0') keep = false; if (keep) st = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!st || st.v !== 1) st = fresh();
if (st.sample) st = fresh();
Object.values(st.ex).forEach(r => { if (r.t && !r.p) r.p = [r.t]; delete r.t; }); st.page ||= {};
const save = () => { if (keep) try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
function setKeep(on) { keep = on; try { if (on) { localStorage.removeItem(KEY + '-keep'); save(); } else { localStorage.removeItem(KEY); localStorage.setItem(KEY + '-keep', '0'); } } catch (e) {} }
const mark = (bag, id, ok) => { const w = bag[id] || { b: 0 }; w.b = ok ? Math.min(5, w.b + 1) : 0; w.due = Date.now() + GAPS[w.b] * DAY; bag[id] = w; save(); };
const isDue = w => w && w.due <= Date.now();
const pct = (a, f) => a.length ? a.reduce((n, x) => n + f(x), 0) / a.length : 0;
const prog = s => ({ words: pct(s.vocab, t => (st.words[t.h]?.b || 0) >= 2 ? 1 : 0), trans: pct(s.units, u => (st.units[`${s.i}u${s.units.indexOf(u)}`]?.r || 0) / 2),
  style: pct(s.stars, n => (st.notes[n.id]?.b || 0) >= 1 ? 1 : 0), exam: pct(['four', 'eight'].filter(k => s.exam[k]), k => st.ex[s.i + '-' + k]?.done ? 1 : 0) });
const overall = s => { const p = prog(s); return Math.round((p.words + p.trans + p.style + p.exam) * 25); };
const dueWords = () => { const m = new Map(); S.forEach(s => s.vocab.forEach(t => isDue(st.words[t.h]) && !m.has(t.h) && m.set(t.h, { t, s }))); return [...m.values()]; };
const dueNotes = () => S.flatMap(s => s.stars.filter(n => isDue(st.notes[n.id])).map(n => ({ n, s })));
const dueCount = () => dueWords().length + dueNotes().length;

/* ---------- routing and shell ---------- */
const STEPS = { read: 'Read', translate: 'Translate', analyse: 'Analyse', exam: 'Exam' };
let view = 'home', sub = {}, sel = null, quiz = null, lastStep = 'read', timer = null;
const cur = () => S[st.sec];
function go(v) { if (location.hash.slice(1) !== v) { try { history.pushState(null, '', '#' + v); } catch (e) { } } open(v); }
function open(v) { if (!STEPS[v] && !['home', 'practise', 'progress', ...(PREVIEW ? ['changes'] : [])].includes(v)) v = 'home';
  if (v !== view) { sel = null; clearInterval(timer); timer = null; } view = v; if (STEPS[v]) lastStep = v; if (v !== 'practise') quiz = null; render(); scrollTo(0, 0); }
addEventListener('hashchange', () => { const v = location.hash.slice(1) || 'home'; if (v !== view) open(v); });
addEventListener('popstate', () => { const v = location.hash.slice(1) || 'home'; if (v !== view) open(v); });
function shell() {
  const s = cur(), inText = !!STEPS[view], c = k => k ? ' aria-current="page"' : '';
  $('#top').hidden = view === 'home' && innerWidth < 1000 ? false : false;
  $('#bar').innerHTML = (inText ? `<button id="pick" data-a="pick" aria-label="Change section. Now ${nms(s)}, ${esc(s.title)}"><span class="n">${s.n}</span><span><b>${esc(s.title)}</b><span class="sm mut">${s.lab ? `${s.lab}, lines ` : "Lines "}${s.range}</span></span><span class="mut" style="width:20px">${I.down}</span></button><button class="ic" data-a="present" aria-label="Classroom view">${I.big}</button>`
    : `<div id="pick"><b>${{ home: C.title, practise: 'Practise', progress: 'Progress', changes: 'Design notes' }[view]}</b></div>`) + `<button class="ic" data-a="display" aria-label="Text size and spacing">${I.aa}</button>`;
  $('#steps').hidden = !inText;
  $('#steps').innerHTML = Object.entries(STEPS).map(([k, n]) => `<button data-go="${k}"${c(view === k)}>${n}</button>`).join('');
  const items = [['home', 'Contents', I.list], [lastStep, 'Text', I.text], ['practise', 'Practise', I.practise]];
  const on = k => k === view || (inText && !!STEPS[k]);
  $('#nav').innerHTML = `<a class="hub" href="${HUB}" aria-label="Back to the EBC GCSE Classics Hub">${I.hub}<span>Hub</span></a>` + items.map(([k, n, i]) => `<button data-go="${k}"${c(on(k))}>${i}<span>${n}</span></button>`).join('');
  $('#rail').innerHTML = `<a class="hub" href="${HUB}">${I.hub}<span>EBC GCSE Classics Hub</span></a><h1>${C.title}</h1>` + items.map(([k, n, i]) => `<button data-go="${k}"${c(on(k))}>${i}<span style="flex:1">${n}</span></button>`).join('') +
    '<hr>' + S.map(x => grp(x) + `<button class="s" data-sec="${x.i}"${inText && x === s ? ' aria-current="true"' : ''}><em>${no(x)}</em><span>${esc(x.title)}</span></button>`).join('') + '<hr>' + (PREVIEW ? `<button data-go="changes"${c(view === 'changes')}>Design notes for staff</button>` : '') + `<a href="${OLD}">Old version</a>`;
}
function disp() { const d = st.disp, r = document.documentElement.style; r.setProperty('--gk', 1.38 + d.size * .14 + 'rem'); r.setProperty('--lead', 1.95 + d.lead * .25); r.setProperty('--ls', d.wide ? '.04em' : 0); document.documentElement.classList.toggle('hc', !!d.hc); }
/* redrawing would lose the keyboard user's place, so go back to the same control, or to the top of the new screen */
function render() {
  const a = document.activeElement, box = a?.closest('#main,#nav,#steps,#rail'), at = box && a.matches('button,a') && [...a.attributes].filter(x => x.name.startsWith('data-')).map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join('');
  shell(); disp(); main.innerHTML = { home, read, translate, analyse, exam, practise, progress, changes }[view]();
  if (at && !a.isConnected) { const n = [...document.querySelectorAll(at)].find(x => x.offsetParent); if (n) n.focus({ preventScroll: true }); else { main.tabIndex = -1; main.style.outline = 'none'; main.focus({ preventScroll: true }); } }
}

/* ---------- home ---------- */
function home() {
  const s = cur(), stories = [...new Set(S.map(x => x.story))];
  const D = { read: 'Meanings, word order and English', translate: 'Write your own, then check it', analyse: 'Style points and what they do', exam: C.examLine };
  return `<section id="hero"><div class="in"><h1>${C.title}</h1><p>${C.tag}</p><button class="btn" data-sec="${s.i}" data-to="read">Open ${nms(s)}</button></div>${C.art}</section>
  <div class="two"><div class="box"><h3>${nm(s)}: ${esc(s.title)}</h3><div style="margin-top:6px">${Object.entries(STEPS).map(([k, n]) => `<button class="srow go" data-go="${k}"><span><b>${n}</b><span class="sm mut">${D[k]}</span></span><span class="mut">${I.r}</span></button>`).join('')}</div></div>
  <div class="box today"><h2>Ten quick questions</h2><p>Vocabulary, gaps, word order and style, mixed together. It takes about five minutes.</p><div><button class="btn p" data-quiz="mixed">Start</button></div></div></div>
  ${stories.map(t => `<section class="story"><h2>${esc(t)}</h2>${S.filter(x => x.story === t).map(x => `<button class="srow${x === s ? ' cur' : ''}" data-sec="${x.i}"><span class="n">${no(x)}</span><span><b>${esc(x.title)}</b><span class="sm mut">Lines ${rng(x)}</span></span></button>`).join('')}</section>`).join('')}
  <p class="sm mut" style="margin-top:28px">Built from the Eastbourne College ${C.booklet} booklet, with the literal translation as taught. Nothing you type is sent anywhere.</p>
  <div class="foot"><a href="${OLD}">Old version of this site</a>${PREVIEW ? '' : `<a href="${HUB}">EBC GCSE Classics Hub</a>`}<button data-go="progress">My progress</button>${PREVIEW ? '<button data-go="changes">Design notes for staff</button>' : ''}</div>`;
}
const NAMES = { words: 'Vocabulary', trans: 'Translation', style: 'Style points', exam: 'Exam questions' };
const seg = (key, opts) => `<div class="seg" role="group">${Object.entries(opts).map(([k, n]) => `<button data-sub="${key}:${k}" aria-pressed="${sub[key] === k}">${n}</button>`).join('')}</div>`;

/* ---------- read ---------- */
function textLines(s, cls) { return `<div class="greek" lang="${LG}">${s.lines.map(l => `<div class="ln"><i>${l.n % 5 === 0 || l === s.lines[0] ? l.n : ''}</i><div>${l.t.map(t => `${esc(t.pre)}<w tabindex="0" role="button" data-w="${s.flat.indexOf(t)}" class="${cls(t, s.flat.indexOf(t))}">${esc(t.s)}</w>${esc(t.p)}`).join(' ').replace(/ (<w [^>]*>)-/g, '$1')}</div></div>`).join('')}</div>`; }
function read() {
  const s = cur(); sub.read ||= 'text'; let h = seg('read', { text: LN, order: 'Word order', both: 'With English' });
  if (sub.read === 'text') {
    const t = s.flat[sel];
    h += `<div class="read${t ? ' has' : ' has'}"><div>${sel == null ? `<p class="mut" style="margin-bottom:12px">${s.before ? esc(s.before) + ' ' : ''}${esc(s.summary)} <b style="color:var(--ink)">Tap any word.</b></p>` : ''}${textLines(s, (x, i) => (x.g ? 'dvl ' : '') + (x.name ? 'name ' : '') + (i === sel ? 'on' : t && x.u === t.u ? 'phr' : ''))}
      <p class="sm mut" style="margin-top:16px">Grey words are on the Defined Vocabulary List. Underlined words are names.</p><div class="row" style="margin-top:14px"><button class="btn p" data-go="translate">Now translate it</button><button class="btn t" data-a="print">Print revision sheet</button></div></div><div class="sheet-home">${t ? wordSheet(s, t) : ''}</div></div>`;
  } else if (sub.read === 'order') {
    const on = sub.on ||= new Set();
    h += `<p class="mut">Tap a word to place its English. The numbers show the English order.</p><div class="row" style="margin-top:10px"><button class="btn" data-a="nextw">Next word</button><button class="btn t" data-a="allw">${sub.all ? 'Hide all' : 'Show all'}</button></div>` +
      clauses(s).map((c, ci) => { const it = construe(c);
        const w = t => { const n = it.findIndex(x => x.toks.includes(t)); return `<button class="wo${n < 0 ? ' no' : on.has(ci + '-' + n) ? ' on' : ''}${t.host ? ' host' : t.isEnc ? ' enc' : ''}" ${n < 0 ? 'disabled' : `data-o="${ci}-${n}"`}><i>${n < 0 ? '–' : n + 1}</i>${esc(t.pre)}${esc(t.s)}${esc(t.p)}</button>`; };
        const word = t => t.enc ? `<span class="pairq">${pieces([t]).map(w).join('')}</span>` : w(t);
        const body = !C.verse ? c.map(word).join('') : s.lines.filter(l => l.t.some(t => c.includes(t))).map(l => `<div class="vwo"><i>${l.n}</i><div>${l.t.map(t => c.includes(t) ? word(t) : `<span class="wo ctx"><i>&nbsp;</i>${esc(t.pre)}${esc(t.s)}${esc(t.p)}</span>`).join('')}</div></div>`).join('');
        return `<div class="cl"><div lang="${LG}">${body}</div><p class="bld">${tidy(it.map((x, n) => on.has(ci + '-' + n) ? esc(x.en) : '')) || '<em>…</em>'}</p></div>`; }).join('') + `<p class="sm mut" style="margin-top:12px">A dash means the word has no English of its own here.</p>`;
  } else {
    const on = sub.on2 ||= new Set();
    h += `<div class="row"><p class="mut" style="flex:1">Work each phrase out, then tap to check.</p><button class="btn t" data-a="allp">${on.size ? 'Hide all' : 'Show all'}</button></div>` + s.sense.map((q, i) => `<div class="pair"><div class="greek" lang="${LG}">${unitLat(s, i)}</div><button data-p="${i}" aria-expanded="${on.has(i)}" ${on.has(i) ? '' : 'aria-label="Show the English"'}><span class="${on.has(i) ? '' : 'hide'}">${esc(q.en)}</span></button></div>`).join('');
  }
  return h;
}
const POS = { SUBJ: 'Subject', OBJ: 'Object', VERB: 'Verb', GEN: 'Genitive', DAT: 'Dative', PREP: 'Preposition', CONJ: 'Conjunction', ADV: 'Adverb', PART: 'Participle', INF: 'Infinitive' };
function wordSheet(s, t) { const w = st.words[t.h], can = !t.g && !t.name;
  return `<div id="sheet" aria-live="polite"><div class="hd"><div><div class="gw" lang="${LG}">${esc(t.s)}</div><div class="sm mut">${esc(t.h)}${POS[t.pos] ? ' · ' + POS[t.pos] : ''}</div></div><button class="ic" data-a="prevw" aria-label="Previous word">${I.l}</button><button class="ic" data-a="nextword" aria-label="Next word">${I.r}</button><button class="ic" data-a="close" aria-label="Close">${I.x}</button></div>
  <p class="mean">${esc(t.m)}</p>${t.note ? `<p class="mut">${esc(t.note)}</p>` : ''}
  <div class="row" style="margin-top:12px">${can ? `<button class="btn" data-a="learn" ${w && isDue(w) ? 'disabled' : ''}>${w && isDue(w) ? 'In your practice' : 'Practise this word'}</button>` : ''}<button class="btn t" data-a="phrase">${sub.phrase ? 'Hide phrase' : 'Translate phrase'}</button></div>${sub.phrase ? `<p style="margin-top:8px">${esc(s.sense[t.u].en)}</p>` : ''}</div>`; }

/* ---------- translate ---------- */
function translate() {
  const s = cur(); sub.tr ||= 'write'; let h = seg('tr', { write: 'Write it', gaps: 'Fill the gaps' });
  if (sub.tr === 'write') {
    if (sub.u == null) { sub.u = s.units.findIndex((_, k) => !st.units[`${s.i}u${k}`]?.r); if (sub.u < 0) sub.u = 0; }
    const i = sub.u, q = s.sense[i], rec = st.units[`${s.i}u${i}`] || {}, line = lineOf(s, s.units[i][0]);
    h += `<div class="quiz stack"><div class="bars" aria-label="Phrases">${s.sense.map((_, k) => { const r = st.units[`${s.i}u${k}`]?.r; return `<button data-u="${k}" class="${r == null ? '' : 'r' + r}" ${k === i ? 'aria-current="true"' : ''} aria-label="Phrase ${k + 1}${r == null ? '' : ', ' + ['not yet', 'nearly', 'got it'][r]}"><i></i></button>`; }).join('')}</div>
    <p class="sm mut">Phrase ${i + 1} of ${s.sense.length}, line ${line}</p><div class="big-gk" lang="${LG}">${unitLat(s, i)}</div>
    ${sub.help ? `<div class="model sm">${s.units[i].filter(t => !t.g).map(t => `<div><span class="gk" lang="${LG}">${esc(t.s)}</span> ${esc(t.m)}</div>`).join('') || 'Every word here is on the Defined Vocabulary List.'}</div>` : ''}
    <textarea id="tr-in" aria-label="Your translation" placeholder="Your translation" ${sub.shown ? 'readonly' : ''}>${esc(rec.t)}</textarea>`;
    if (!sub.shown) h += `<div class="row"><button class="btn p" data-a="check">Check</button><button class="btn t" data-a="help">${sub.help ? 'Hide words' : 'Help with words'}</button><button class="btn t" data-a="oneword" ${sub.n >= q.en.split(' ').length ? 'disabled' : ''}>Next English word</button></div>${sub.n ? `<p class="bld" style="margin:0">${esc(q.en.split(' ').slice(0, sub.n).join(' '))}</p>` : ''}`;
    else { const mine = (rec.t || '').split(/\s+/).map(norm).filter(Boolean), has = w => mine.some(m => m === w || (w.length > 4 && m.length > 4 && m.slice(0, 5) === w.slice(0, 5)));
      let miss = 0; const m = q.en.split(' ').map(w => { const n = norm(w); if (mine.length && n && !STOP.has(n) && !has(n)) { miss++; return `<u>${esc(w)}</u>`; } return esc(w); }).join(' ');
      h += `<div class="model"><b class="sm">Booklet translation</b><p style="font-size:1.12rem">${m}</p>${miss ? '<p class="sm mut" style="margin-top:8px">The shaded words are not in yours. A different word can still be right.</p>' : ''}</div><div><p style="font-weight:700;margin-bottom:8px">How close were you?</p><div class="rate"><button class="btn" data-r="0">Not yet</button><button class="btn" data-r="1">Nearly</button><button class="btn" data-r="2">Got it</button></div></div>`; }
    return h + '</div>';
  }
  if (!sub.g) { const f = { few: .2, some: .4, many: .6 }[sub.lvl ||= 'some']; sub.g = s.sense.map(q => { const w = q.en.split(' '), c = shuffle(w.map((x, k) => k).filter(k => norm(w[k]).length > 2 && !STOP.has(norm(w[k])))); return new Set(c.slice(0, Math.round(c.length * f))); }); sub.gt = {}; sub.gc = 0; }
  let right = 0, all = 0, nearly = 0;
  const body = s.sense.map((q, i) => `<div class="pair"><div class="greek" lang="${LG}" style="font-size:1.15rem">${unitLat(s, i)}</div><div style="line-height:2.4">${q.en.split(' ').map((w, k) => { if (!sub.g[i].has(k)) return esc(w); all++; const a = norm(w), v = sub.gt[i + '-' + k] || '', ok = norm(v) === a, close = !ok && near(norm(v), a); ok && right++; close && nearly++; const core = w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''), at = w.indexOf(core); return `${esc(w.slice(0, at))}<input class="gap ${sub.gc ? ok ? 'ok' : close ? 'near' : 'no' : ''}" data-gap="${i}-${k}" id="gap-${i}-${k}" size="${Math.max(4, core.length)}" value="${esc(v)}" autocomplete="off" autocapitalize="off" ${sub.first ? `placeholder="${esc(core[0])}…"` : ''} aria-label="Missing word">${esc(w.slice(at + core.length))}${sub.gc && !ok ? ` <b style="color:var(--no)">${esc(core)}</b>` : ''}`; }).join(' ')}</div></div>`).join('');
  return h + `<div class="row"><div class="chips">${['few', 'some', 'many'].map(l => `<button class="chip" data-lvl="${l}" aria-pressed="${sub.lvl === l}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('')}</div><button class="btn t" data-a="first" aria-pressed="${!!sub.first}">First letters</button></div>${body}<div class="row" style="margin-top:16px">${sub.gc ? `<b>${right} of ${all} right${nearly ? `, and ${nearly} spelt nearly right` : ''}</b>` : ''}<span class="sp"></span><button class="btn" data-a="newgaps">New gaps</button><button class="btn p" data-a="checkgaps">Check</button></div>`;
}

/* ---------- analyse ---------- */
function analyse() {
  const s = cur(); sub.an ||= 'text'; let h = seg('an', { text: 'In the text', notes: 'All notes' });
  if (sub.an === 'text') {
    const f = sel == null ? null : s.style[sel], on = new Set(f?.toks), all = new Set(s.style.flatMap(x => x.toks));
    return h + `<div class="read has"><div>${f ? '' : '<p class="mut" style="margin-bottom:12px">Before you tap a shaded phrase, decide what is stylish about it.</p>'}${textLines(s, (t, i) => on.has(i) ? 'sty on' : all.has(i) ? 'sty' : '')}<p style="margin-top:18px"><button class="btn p" data-quiz="style">Test me on the key points</button></p></div><div class="sheet-home">${f ? `<div id="sheet" aria-live="polite"><div class="hd"><div><div class="tag">${f.tech}</div></div><button class="ic" data-a="prevs" aria-label="Previous feature">${I.l}</button><button class="ic" data-a="nexts" aria-label="Next feature">${I.r}</button><button class="ic" data-a="close" aria-label="Close">${I.x}</button></div><div class="gw" lang="${LG}" style="font-size:1.25rem;margin-top:4px">${esc(f.gk)}</div><p class="mut" style="margin:8px 0">${f.en}</p>${sub.eff ? `<p>${f.effect}</p>` : `<p style="font-weight:700">Why does ${s.author || C.author} do this here?</p><button class="btn p" style="margin-top:10px" data-a="eff">Show the effect</button>`}</div>` : ''}</div></div>`;
  }
  const N = s.exam.notes.filter(n => n.h || !sub.star || n.star), count = N.filter(n => !n.h).length;
  return h + `<div class="row">${s.exam.notes.some(n => !n.star && !n.h) ? `<button class="chip" data-a="star" aria-pressed="${!!sub.star}">Strongest only</button>` : ''}<span class="mut sm">${count} notes</span></div>${s.exam.intro ? `<p class="mut" style="margin-top:12px">${s.exam.intro}</p>` : ''}<div style="margin-top:12px">${N.map(n => n.h ? `<h3 style="margin:26px 0 8px">${n.h}</h3>` : `<div class="note${n.star && !n.plain ? ' star' : ''}"><div class="tag">${n.type === 'Both' ? 'Content and style' : n.type}, line ${esc(n.ln)}${n.star && !n.plain ? ', strongest' : ''}</div><div class="gk" lang="${LG}" style="font-size:1.2rem">${esc(n.gk)}</div><div class="mut">${esc(n.en)}</div><div style="margin-top:5px">${n.note}</div></div>`).join('')}</div><p style="margin-top:18px"><button class="btn p" data-quiz="style">Test me on the key points</button></p>`;
}

/* ---------- exam ---------- */
function exam() {
  const s = cur(), kinds = Object.fromEntries(Object.entries({ comp: C.compName || 'Quick check', four: '4 marks', eight: '8 marks', ten: '10 marks', tech: 'How to' }).filter(([k]) => window.PAGES?.[k] || S.some(x => x.exam[k])));
  if (!kinds[sub.ex]) sub.ex = Object.keys(kinds)[0];
  const k = sub.ex, h = Object.keys(kinds).length > 1 ? seg('ex', kinds) : '';
  if (k === 'ten' || k === 'tech') return h + page(k);
  if (k === 'comp') return h + compPage(s);
  if (!s.exam[k]) return h + `<div class="quiz stack"><h2>No question for this section yet</h2><p>These sections have an ${k === 'four' ? '4' : '8'}-mark question to practise:</p><div class="row">${S.filter(x => x.exam[k]).map(x => `<button class="btn" data-sec="${x.i}">${x.lab ? x.lab + ":" : x.n + "."} ${esc(x.title)}</button>`).join('')}</div></div>`;
  const q = s.exam[k], id = s.i + '-' + k, rec = st.ex[id] || {}, mins = k === 'four' ? 5 : 12;
  const L = q.r ? s.lines.filter(l => l.n >= q.r[0] && l.n <= q.r[1]) : null;
  const gk = L ? L.map(l => `<div class="ln"><i>${l.n % 5 === 0 || l === L[0] ? l.n : ''}</i><div>${esc(whole(l))}</div></div>`).join('') : esc(q.gk);
  const missed = rec.miss || {};
  return h + `<div class="quiz stack"><h2>${esc(q.q)}</h2>${q.bullets ? `<ul style="margin:0;padding-left:20px">${q.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` : `<p class="mut">${esc(q.ln[0].toUpperCase() + q.ln.slice(1))}</p>`}
  <details class="box" ${sub.pass === false ? '' : 'open'}><summary style="font-weight:700;cursor:pointer">The ${LN}</summary><div class="greek" lang="${LG}" style="line-height:1.7;font-size:1.25rem;margin-top:8px${L ? '' : ';white-space:pre-line'}">${gk}</div>${q.en ? `<p class="mut" style="margin-top:8px">${esc(q.en)}</p>` : ''}</details>
  <div class="row sm mut"><span style="flex:1">${k === 'four' ? 'Two points: quote, translate, explain.' : 'Five points, at least two on style. Link each one to the question.'}</span><button class="btn" data-a="timer" id="timer">${timer ? '' : `Start ${mins} minutes`}</button></div>
  ${Array.from({ length: k === 'four' ? 2 : 5 }, (_, i) => `<div><label class="lab" for="ex-${i}">Point ${i + 1}</label><textarea id="ex-${i}" data-exp="${i}" style="min-height:${k === 'four' ? 92 : 104}px">${esc(rec.p?.[i])}</textarea></div>`).join('')}
  ${sub.model ? `<h3>Which of these did you miss?</h3><p class="mut sm">Compare, then hand your answer in for marking. The points you missed are copied with it. The bold sentence is the link to the question: check that each of yours has one. Other good points earn the same marks.</p><div class="pts stack">${q.pts.map((p, i) => `<div class="box"><div class="row"><span class="tag">Point ${i + 1}${p.l ? ', ' + p.l[0].toLowerCase() + p.l.slice(1) : ''}</span></div><p style="margin:6px 0 12px">${p.t}</p><div class="row"><button class="btn" data-pt="${i}:0" aria-pressed="${missed[i] === 0}">I had this</button><button class="btn" data-pt="${i}:1" aria-pressed="${missed[i] === 1}">I missed this</button></div></div>`).join('')}</div>` : ''}
  <div class="row">${sub.model ? '' : `<button class="btn p" data-a="model">Compare with model points</button>`}<button class="btn" data-a="copy">Copy my answer</button><span class="sm mut" id="copied" aria-live="polite"></span></div>
  ${sub.model ? '' : '<p class="sm mut">Answer first, here or on paper. Copy your answer into OneNote to keep it.</p>'}</div>`;
}

/* short questions on the section, with answers where there are any */
function compPage(s) { const L = s.exam.comp || [];
  return `<div class="pagebody" style="max-width:760px;margin:auto"><p class="mut">${C.compIntro || ''}</p>${L.map((q, i) => { const id = `c${s.i}-${i}`; return `<div class="comp"><label class="lab" for="pg-${id}"><span>${esc(q.q)}</span>${q.m ? `<span>[${q.m}]</span>` : ''}</label><textarea id="pg-${id}" data-pg="${id}" rows="3" aria-label="${esc(q.q)}">${esc(st.page[id] || '')}</textarea>${q.a ? `<details><summary>Show what earns the marks</summary><p>${esc(q.a)}</p></details>` : ''}</div>`; }).join('')}</div><div class="row" style="max-width:760px;margin:20px auto 0"><button class="btn" data-a="copypage">Copy what I wrote</button><span class="sm mut" id="copied" aria-live="polite"></span></div>`; }

/* the 10-mark and technique pages keep their original wording */
function page(k) { const P = window.PAGES[k], c = P.find(x => x.id === sub[k]) || P[0], i = P.indexOf(c), d = document.createElement('div'); d.innerHTML = c.h;
  d.querySelectorAll('textarea').forEach((t, n) => { t.dataset.pg = `${c.id}-${n}`; t.id = `pg-${c.id}-${n}`; t.textContent = st.page[t.dataset.pg] || ''; });
  d.querySelectorAll('.xpar').forEach((p, n) => { p.dataset.par = n; });
  return `<div class="jump" role="group" aria-label="Parts of this page">${P.map(x => `<button class="chip" data-pgo="${k}:${x.id}" aria-pressed="${x === c}">${x.s}</button>`).join('')}</div><div class="pagebody" style="max-width:760px;margin:auto">${d.innerHTML}</div><div class="row" style="max-width:760px;margin:24px auto 0">${d.querySelector('textarea') ? '<button class="btn" data-a="copypage">Copy what I wrote</button><span class="sm mut" id="copied" aria-live="polite"></span>' : ''}<span class="sp"></span>${P[i + 1] ? `<button class="btn p" data-pgo="${k}:${P[i + 1].id}">Next: ${P[i + 1].s}</button>` : ''}</div>`; }

/* ---------- print ---------- */
function printSheet() { const s = cur(); $('#printView').innerHTML = `<h2>${C.title}</h2><p>${nm(s)}: ${esc(s.title)}. ${esc(s.loc)}, lines ${s.range}. ${esc(s.summary)}</p><h3>Text</h3>${s.lines.map(l => `<div class="pl"><span>${l.n}</span><span lang="${LG}">${esc(whole(l))}</span></div>`).join('')}<h3>Literal translation</h3><table>${s.sense.map(q => `<tr><td lang="${LG}">${esc(q.lat)}</td><td>${esc(q.en)}</td></tr>`).join('')}</table><h3>Style and technique</h3>${s.style.map(f => `<p class="ps"><b>Line ${esc(f.ref)}, ${f.tech}.</b> ${f.en} ${f.effect}</p>`).join('')}${C.verse && s.exam.eight ? `<h3>8-mark question</h3><p><b>${s.exam.eight.q}</b> [8]</p><ul>${s.exam.eight.bullets.map(x => `<li>${x}</li>`).join('')}</ul>${s.exam.eight.pts.map(p => `<p class="ps"><b>${p.l}.</b> ${p.t}</p>`).join('')}` : ''}`; dlg.open && dlg.close(); print(); }

/* ---------- practise ---------- */
const MODES = { mixed: ['Mixed', 'Words, gaps, word order and style'], words: ['Vocabulary', 'Choose the meaning'], cards: ['Flashcards', 'Recall it, then flip'], gaps: ['Gaps', 'Type the missing word'], order: ['Word order', `Tap the ${LN} in English order`], style: ['Style points', 'Say the point, then check'] };
const scopeSecs = () => sub.scope === 'all' ? S : sub.scope === 'far' ? (S.filter(s => overall(s) > 0).length ? S.filter(s => overall(s) > 0) : [cur()]) : [cur()];
function makeQuiz(mode) {
  const secs = scopeSecs(), seen = new Set();
  const words = shuffle(secs.flatMap(s => s.vocab.map(t => ({ t, s })))).filter(x => !seen.has(x.t.h) && seen.add(x.t.h)).sort((a, b) => rank(st.words[a.t.h]) - rank(st.words[b.t.h]));
  const due = shuffle(dueWords()), W = mode === 'mixed' ? [...due, ...words.filter(x => !due.some(d => d.t.h === x.t.h))] : words;
  const units = shuffle(secs.flatMap(s => s.units.map((u, ui) => ({ s, u, ui }))));
  const N = shuffle(secs.flatMap(s => s.stars.map(n => ({ n, s })))).sort((a, b) => rank(st.notes[a.n.id]) - rank(st.notes[b.n.id]));
  const w = x => { const o = [], own = x.t.m; shuffle(S.flatMap(s => s.vocab)).sort((a, b) => (b.pos === x.t.pos) - (a.pos === x.t.pos)).some(t => { if (t.m !== own && t.h !== x.t.h && !o.includes(t.m)) o.push(t.m); return o.length === 3; }); return { k: 'word', ...x, opts: shuffle([own, ...o]) }; };
  const c = x => ({ k: 'card', ...x }), n = x => ({ k: 'note', ...x });
  const g = units.map(x => { const en = x.s.sense[x.ui].en.split(' '), i = shuffle(en.map((_, j) => j)).find(j => norm(en[j]).length > 3 && !STOP.has(norm(en[j])) && !/^\W*[A-Z]/.test(en[j])); return i == null ? null : { k: 'gap', ...x, en, i }; }).filter(Boolean);
  const o = units.map(x => ({ k: 'order', ...x, u: pieces(x.u), items: construe(x.u) })).filter(x => x.items.length >= 3 && x.items.length <= 6).map(x => ({ ...x, tiles: shuffle(x.items.map((_, j) => j)), done: [], slips: 0 }));
  const dn = mode === 'mixed' ? [...shuffle(dueNotes()), ...N] : N;
  const qs = mode === 'mixed' ? [...W.slice(0, 5).map(w), ...g.slice(0, 2), ...o.slice(0, 2), ...dn.slice(0, 1).map(n)] : { words: W.map(w), cards: W.map(c), gaps: g, order: o, style: N.map(n) }[mode];
  return { mode, i: 0, qs: (mode === 'mixed' ? shuffle(qs) : qs).slice(0, 10), res: [] };
}
const rank = w => !w ? 1 : isDue(w) ? 0 : 2 + w.b;
function practise() {
  sub.scope ||= 'far';
  sub.scope === 'far' && !S.some(s => overall(s)) && (sub.scope = 'cur');
  if (!quiz) return `<h2>Ten questions, five minutes</h2><p class="mut" style="margin:6px 0 16px">Pick what to practise. If this device remembers your last visit, words you got wrong come up first.</p>
    <div class="chips" style="margin-bottom:18px">${[['cur', 'Section ' + cur().n], ['far', 'What I have started'], ['all', 'Whole text']].filter(([k]) => k !== 'far' || S.some(s => overall(s))).map(([k, n]) => `<button class="chip" data-scope="${k}" aria-pressed="${sub.scope === k}">${n}</button>`).join('')}</div>
    <div class="stack" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))">${Object.entries(MODES).map(([k, [n, d]]) => `<button class="box${k === 'mixed' ? ' today' : ''}" data-quiz="${k}"><h3>${n}</h3><span class="mut" ${k === 'mixed' ? 'style="color:var(--ink)"' : ''}>${d}</span></button>`).join('')}</div><div class="foot"><button data-go="progress">My progress</button></div>`;
  if (quiz.i >= quiz.qs.length) { const ok = quiz.res.filter(Boolean).length, bad = quiz.qs.filter((_, i) => !quiz.res[i]);
    return `<div class="quiz stack" style="padding-top:12px"><h2 style="font-size:2.6rem">${ok} of ${quiz.qs.length}</h2><p>${bad.length ? 'Look at these again before you stop.' : 'Everything right.'}</p>${bad.map(q => { const [a, b] = ans(q); return `<div class="note"><div class="gk" lang="${LG}" style="font-size:1.25rem">${a}</div><div>${b}</div></div>`; }).join('')}
    <div class="row">${bad.length ? '<button class="btn p" data-a="retry">Retry those</button>' : ''}<button class="btn" data-quiz="${quiz.mode}">Ten more</button></div></div>`; }
  const q = quiz.qs[quiz.i], done = quiz.res[quiz.i] != null, ok = quiz.res[quiz.i]; let b = '';
  if (q.k === 'word') b = `<p class="mut">What does this mean?</p><div class="big-gk" style="font-size:2.2rem" lang="${LG}">${esc(q.t.s)}</div>${done ? `<p class="mut">${esc(q.t.h)}${q.t.note ? ' · ' + esc(q.t.note) : ''}</p>` : ''}${q.opts.map((o, i) => `<button class="opt ${done ? o === q.t.m ? 'ok' : i === q.pick ? 'no' : '' : ''}" data-opt="${i}" ${done ? 'disabled' : ''}>${esc(o)}</button>`).join('')}`;
  if (q.k === 'gap') { const w = q.en[q.i], core = w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''); b = `<p class="mut">Type the missing word.</p><div class="big-gk" lang="${LG}">${unitLat(q.s, q.ui)}</div><form id="gapform"><p style="font-size:1.15rem;line-height:2.3">${q.en.map((x, i) => i !== q.i ? esc(x) : done ? `<b style="color:var(--${ok ? 'ok' : 'no'})">${esc(x)}</b>` : `<input id="gap-q" class="gap" size="${Math.max(6, core.length + 1)}" autocomplete="off" autocapitalize="off" aria-label="Missing word">`).join(' ')}</p>${done ? '' : '<button class="btn p" style="margin-top:12px">Check</button>'}</form>`; if (done && !ok) b += `<p class="fb no">You wrote ‘${esc(q.said || 'nothing')}’. The booklet has ‘${esc(core)}’.</p>`; }
  if (q.k === 'order') b = `<p class="mut">Tap the ${LN} in the order you would translate it.</p><div class="row" lang="${LG}">${q.u.filter(t => q.items.some(x => x.toks.includes(t))).reduce((a, t) => { const n = q.items.findIndex(x => x.toks.includes(t)); a.push(`<button class="tile${q.bad === n ? ' bad' : ''}" data-tile="${n}" ${q.done.includes(n) || done ? 'disabled' : ''}>${t.isEnc ? '-' : ''}${esc(t.s)}</button>`); return a; }, []).join('')}</div><p class="bld" style="margin:4px 0">${q.done.length ? esc(tidy(q.done.map(n => q.items[n].en))) : '<em>Your translation builds here.</em>'}</p>${done ? `<p class="fb ${ok ? 'ok' : 'no'}">${ok ? 'Right order.' : 'You got there, with ' + q.slips + ' wrong taps.'} This follows the booklet’s translation.</p>` : q.bad != null ? '<p class="fb no">Not that one next. Look for the subject and its verb.</p>' : ''}`;
  if (q.k === 'card' || q.k === 'note') { const [a, r] = ans(q); b = `<p class="mut">${q.k === 'card' ? 'Say the meaning, then flip.' : `${nm(q.s)}, line ${esc(q.n.ln)}. What would you say about this in the exam?`}</p><div class="big-gk" lang="${LG}" ${q.k === 'card' ? 'style="font-size:2.2rem"' : ''}>${a}</div>${q.k === 'note' ? `<p class="mut">${esc(q.n.en)}</p>` : ''}${q.flip ? `<div class="model">${q.k === 'note' ? q.n.note : r}</div><div class="rate" style="grid-template-columns:1fr 1fr"><button class="btn" data-know="0">Not yet</button><button class="btn" data-know="1">I had it</button></div>` : '<div><button class="btn p" data-a="flip">Show me</button></div>'}`; }
  return `<div class="quiz stack"><div class="row"><div class="meter" style="flex:1"><i style="width:${(quiz.i + (done ? 1 : 0)) / quiz.qs.length * 100}%"></i></div><span class="sm mut">${quiz.i + 1} of ${quiz.qs.length}</span><button class="ic" data-a="quit" aria-label="Stop practising">${I.x}</button></div>${b}${done ? `<div class="row"><button class="btn p" data-a="nextq" id="nextq">Next</button><button class="btn t" data-a="see">See it in the text</button></div>` : ''}</div>`;
}
const ans = q => q.k === 'note' ? [esc(q.n.gk), q.n.note] : q.t ? [esc(q.t.s), `<b>${esc(q.t.m)}</b> <span class="mut">${esc(q.t.h)}</span>`] : [unitLat(q.s, q.ui), esc(q.s.sense[q.ui].en)];
function result(ok) { const q = quiz.qs[quiz.i]; quiz.res[quiz.i] = ok; if (q.t) mark(st.words, q.t.h, ok); if (q.n) mark(st.notes, q.n.id, ok); render(); $('#nextq')?.focus({ preventScroll: true }); }

/* ---------- progress ---------- */
function progress() {
  const weak = S.filter(s => overall(s)).flatMap(s => Object.entries(prog(s)).filter(([k]) => k !== 'exam' || s.exam.four || s.exam.eight).map(([k, v]) => ({ s, k, v }))).sort((a, b) => a.v - b.v)[0];
  const to = { words: 'practise', trans: 'translate', style: 'analyse', exam: 'exam' };
  return `${weak && weak.v < 1 ? `<div class="box today" style="margin-bottom:22px"><h2>Work on this next</h2><p>${NAMES[weak.k]} in ${nms(weak.s)}, ${esc(weak.s.title)}: ${Math.round(weak.v * 100)}% secure.</p><div><button class="btn p" data-sec="${weak.s.i}" data-to="${to[weak.k]}">${weak.k === 'words' ? 'Practise these words' : 'Go there'}</button></div></div>` : `<h2 style="margin-bottom:14px">${weak ? 'Every section secure' : 'Nothing saved on this device yet'}</h2>`}
  <table class="pg"><thead><tr><th>Section</th><th>Words</th><th>Translate</th><th>Style</th><th>Exam</th></tr></thead><tbody>${S.map(s => { const p = prog(s); return `<tr><td><button data-sec="${s.i}">${s.lab ? s.lab + ":" : s.n + "."} ${esc(s.title)}</button></td>${Object.keys(NAMES).map(k => k === 'exam' && !s.exam.four && !s.exam.eight ? '<td class="mut">None yet</td>' : `<td>${Math.round(p[k] * 100)}%<div class="meter"><i style="width:${p[k] * 100}%"></i></div></td>`).join('')}</tr>`; }).join('')}</tbody></table>
  <p class="sm mut" style="margin:16px 0">A word counts once you have got it right at least twice in a row. Translation uses your own check against the booklet. Exam counts questions you have attempted, not marks. ${keep ? 'This is a rough guide only. It is kept in this browser on this device, so it can disappear if the browser is cleared. Copy anything you need to keep into OneNote.' : 'This clears when you close the page.'}</p><button class="btn" data-a="clear">Clear my progress</button>`;
}

/* ---------- staff notes ---------- */
function changes() {
  const { moved: M, fresh: N } = C.notes;
  const dl = a => `<dl style="margin:10px 0 28px">${a.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('')}</dl>`;
  return `<h2>Where the old tabs went</h2>${dl(M)}<h2>For you to check</h2>${dl(N)}`;
}

/* ---------- events ---------- */
function setSec(i) { st.sec = i; sub = { read: sub.read, tr: sub.tr, an: sub.an, ex: sub.ex, scope: sub.scope }; sel = null; clearInterval(timer); timer = null; save(); }
const again = () => { const y = scrollY; render(); scrollTo(0, y); };
const dlg = $('#dlg');
function display() { const d = st.disp, r = (k, n, lo, hi) => `<div class="set"><span>${n}</span><button class="btn" data-d="${k}:-1" ${d[k] <= lo ? 'disabled' : ''} aria-label="${n}: less">−</button><button class="btn" data-d="${k}:1" ${d[k] >= hi ? 'disabled' : ''} aria-label="${n}: more">+</button></div>`;
  dlg.innerHTML = `<div class="row"><h2 class="sp" style="flex:1">Reading</h2><button class="ic" data-a="shut" aria-label="Close">${I.x}</button></div>${r('size', LN + ' text size', -2, 5)}${r('lead', 'Line spacing', -2, 3)}<div class="set"><span>Wider letter spacing</span><button class="btn" data-d="wide:t" aria-pressed="${!!d.wide}">${d.wide ? 'On' : 'Off'}</button></div><div class="set"><span>High contrast</span><button class="btn" data-d="hc:t" aria-pressed="${!!d.hc}">${d.hc ? 'On' : 'Off'}</button></div>${SAVING ? `<div class="set"><span>Remember my work on this device<br><small class="mut" style="font-weight:400">Turn this off on a shared computer. It clears what is saved.</small></span><button class="btn" data-a="keep" aria-pressed="${keep}">${keep ? 'On' : 'Off'}</button></div>` : ''}<p style="margin-top:14px"><button class="btn" data-a="print">Print this section</button></p>`; }
const nextBox = d => { const s = cur(), n = s.style.length; sel = ((sel ?? 0) + d + n) % n; sub.eff = 0; again(); };
const word = d => { sel = Math.max(0, Math.min(cur().flat.length - 1, sel + d)); sub.phrase = 0; again(); const r = $('w.on')?.getBoundingClientRect(); if (r && (r.top < 120 || r.bottom > innerHeight * .5)) scrollBy({ top: r.top - innerHeight * .3 }); };
const copyText = t => { const say = x => $('#copied').textContent = x, no = () => say('Could not copy. Select the text instead.'); navigator.clipboard ? navigator.clipboard.writeText(t).then(() => say('Copied. Paste it into OneNote.'), no) : no(); };
const A = {
  pick() { dlg.innerHTML = `<div class="row"><h2 style="flex:1">Sections</h2><button class="ic" data-a="shut" aria-label="Close">${I.x}</button></div>` + S.map(x => grp(x) + `<button class="srow${x === cur() ? ' cur' : ''}" data-sec="${x.i}" data-to="${view}"><span class="n">${no(x)}</span><span><b>${esc(x.title)}</b><span class="sm mut">Lines ${rng(x)}</span></span></button>`).join(''); dlg.showModal(); },
  display() { display(); dlg.showModal(); }, shut() { dlg.close(); }, keep() { setKeep(!keep); display(); again(); }, print() { printSheet(); }, copypage() { const out = [...document.querySelectorAll('.pagebody textarea')].filter(t => t.value.trim()).map(t => `${t.getAttribute('aria-label')}:\n${t.value.trim()}`).join('\n\n'); out ? copyText(out) : $('#copied').textContent = 'Nothing written yet.'; }, present() { document.body.classList.toggle('present'); },
  clear() { st = Object.assign(fresh(), { disp: st.disp }); save(); setSec(0); go('home'); render(); },
  close() { sel = null; again(); }, prevw() { word(-1); }, nextword() { word(1); }, phrase() { sub.phrase = !sub.phrase; again(); },
  learn() { st.words[cur().flat[sel].h] = { b: 0, due: Date.now() }; save(); again(); },
  nextw() { const c = clauses(cur()); for (let i = 0; i < c.length; i++) for (let n = 0, m = construe(c[i]).length; n < m; n++) if (!sub.on.has(i + '-' + n)) { sub.on.add(i + '-' + n); again(); const r = document.querySelectorAll('.cl')[i].getBoundingClientRect(); if (r.bottom > innerHeight - 80 || r.top < 110) scrollBy({ top: r.top - 180 }); return; } },
  allw() { sub.all = !sub.all; sub.on = new Set(); if (sub.all) clauses(cur()).forEach((c, i) => construe(c).forEach((_, n) => sub.on.add(i + '-' + n))); again(); },
  allp() { sub.on2 = sub.on2.size ? new Set() : new Set(cur().sense.keys()); again(); },
  oneword() { sub.n = (sub.n || 0) + 1; again(); }, help() { sub.help = !sub.help; again(); }, check() { sub.shown = 1; again(); },
  first() { sub.first = !sub.first; again(); }, newgaps() { sub.g = null; render(); }, checkgaps() { sub.gc = 1; again(); },
  star() { sub.star = !sub.star; render(); }, eff() { sub.eff = 1; again(); }, prevs() { nextBox(-1); }, nexts() { nextBox(1); },
  model() { sub.model = 1; const id = st.sec + '-' + sub.ex; st.ex[id] = { ...st.ex[id], done: 1 }; save(); again(); },
  timer() { if (timer) { clearInterval(timer); timer = null; return again(); } const end = Date.now() + (sub.ex === 'four' ? 5 : 12) * 6e4; const tick = () => { const b = $('#timer'), l = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (b) b.textContent = l ? `${l / 60 | 0}:${String(l % 60).padStart(2, '0')} left` : 'Time is up'; }; timer = setInterval(tick, 500); tick(); },
  copy() { const q = cur().exam[sub.ex], r = st.ex[st.sec + '-' + sub.ex] || {}, plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; }, m = q.pts.filter((_, i) => r.miss?.[i] === 1);
    const mine = (r.p || []).some(x => x?.trim()) ? r.p.map((x, i) => `${i + 1}. ${x || ''}`).join('\n') : '(answered on paper)';
    copyText(`Section ${cur().n}: ${cur().title}\n${plain(q.q)} [${sub.ex === 'four' ? 4 : 8}]\n\n${mine}` + (m.length ? '\n\nPoints I missed:\n' + m.map(p => '• ' + plain(p.t)).join('\n') : '')); },
  flip() { quiz.qs[quiz.i].flip = 1; render(); }, quit() { quiz = null; render(); },
  nextq() { quiz.i++; render(); scrollTo(0, 0); }, retry() { const bad = quiz.qs.filter((_, i) => !quiz.res[i]).map(q => ({ ...q, pick: null, flip: 0, done: [], slips: 0, bad: null })); quiz = { mode: quiz.mode, i: 0, qs: shuffle(bad), res: [] }; render(); scrollTo(0, 0); },
  see() { const q = quiz.qs[quiz.i]; setSec(q.s.i); const at = q.t ? q.s.flat.findIndex(t => t.h === q.t.h) : q.u ? q.s.flat.indexOf(src(q.u[0])) : null; sub.read = 'text'; go(q.n ? 'analyse' : 'read'); if (at != null) { sel = at; render(); $('w.on')?.scrollIntoView({ block: 'center' }); } },
};
document.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const b = e.target.closest('button,w'); if (!b || b.disabled) return; const d = b.dataset, s = cur();
  if (d.a) return A[d.a]();
  if (d.quiz) { sub.scope = d.quiz === 'style' && view === 'analyse' ? 'cur' : sub.scope || 'far'; quiz = makeQuiz(d.quiz); if (view !== 'practise') return go('practise'); render(); return scrollTo(0, 0); }
  if (d.sec) { const to = d.to || (STEPS[view] ? view : 'read'); setSec(+d.sec); if (dlg.open) dlg.close(); if (to === 'practise') sub.scope = 'cur'; if (to === view) { render(); return scrollTo(0, 0); } return go(to); }
  if (d.go) { quiz = null; return d.go === view ? open(view) : go(d.go); }
  if (d.sub) { const [k, v] = d.sub.split(':'); sub[k] = v; sel = null; sub.model = 0; clearInterval(timer); timer = null; return render(); }
  if (d.w) { if (view === 'read') { sel = sel === +d.w ? null : +d.w; sub.phrase = 0; } else { const hits = s.style.map((f, i) => f.toks.includes(+d.w) ? i : -1).filter(i => i >= 0); if (!hits.length) return; sel = hits[(hits.indexOf(sel) + 1) % hits.length]; sub.eff = 0; } again(); const r = $('w.on')?.getBoundingClientRect(), sh = $('#sheet')?.getBoundingClientRect(); if (r && sh && innerWidth < 1000 && r.bottom > sh.top - 10) scrollBy({ top: r.bottom - sh.top + 40 }); return; }
  if (d.o) { sub.on.has(d.o) ? sub.on.delete(d.o) : sub.on.add(d.o); return again(); }
  if (d.p) { const i = +d.p; sub.on2.has(i) ? sub.on2.delete(i) : sub.on2.add(i); return again(); }
  if (d.u) { sub.u = +d.u; sub.shown = sub.help = sub.n = 0; return render(); }
  if (d.r) { const id = `${s.i}u${sub.u}`; st.units[id] = { ...st.units[id], r: +d.r }; if (+d.r === 0) s.units[sub.u].filter(t => !t.g && !t.name).forEach(t => st.words[t.h] = { b: 0, due: Date.now() }); save(); sub.u = (sub.u + 1) % s.units.length; sub.shown = sub.help = sub.n = 0; return render(); }
  if (d.lvl) { sub.lvl = d.lvl; sub.g = null; return render(); }
  if (d.scope) { sub.scope = d.scope; return render(); }
  if (d.pt) { const [i, v] = d.pt.split(':').map(Number), id = s.i + '-' + sub.ex, r = st.ex[id] ||= {}; r.miss = { ...r.miss, [i]: v }; save(); return again(); }
  if (d.d) { const [k, v] = d.d.split(':'); st.disp[k] = v === 't' ? +!st.disp[k] : st.disp[k] + +v; save(); disp(); return display(); }
  if (d.pgo) { const [k, id] = d.pgo.split(':'); sub[k] = id; render(); scrollTo(0, 0); $('.jump [aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'center' }); return; }
  if (d.pick) { const p = b.closest('.xpar'); p.querySelectorAll('[data-pick]').forEach(z => z.setAttribute('aria-pressed', z === b)); p.querySelector('.xvd').textContent = (d.pick === p.dataset.v ? 'Yes: ' : 'Not quite. Our verdict: ') + p.dataset.v.toLowerCase() + '.'; p.querySelector('.xfb').hidden = false; return; }
  if (d.know) return result(d.know === '1');
  if (d.opt) { const q = quiz.qs[quiz.i]; q.pick = +d.opt; return result(q.opts[q.pick] === q.t.m); }
  if (d.tile) { const q = quiz.qs[quiz.i], n = +d.tile; if (n === q.done.length) { q.done.push(n); q.bad = null; if (q.done.length === q.items.length) return result(q.slips < 2); } else { q.slips++; q.bad = n; } return render(); }
});
document.addEventListener('input', e => { const t = e.target, s = cur(); if (t.id === 'tr-in') { const id = `${s.i}u${sub.u}`; st.units[id] = { ...st.units[id], t: t.value }; save(); } if (t.dataset.exp) { const id = s.i + '-' + sub.ex, r = st.ex[id] ||= {}; r.p = Array.from({ length: sub.ex === 'four' ? 2 : 5 }, (_, i) => r.p?.[i] || ''); r.p[+t.dataset.exp] = t.value; save(); } if (t.dataset.pg) { st.page[t.dataset.pg] = t.value; save(); } if (t.dataset.gap) sub.gt[t.dataset.gap] = t.value; });
document.addEventListener('submit', e => { e.preventDefault(); const q = quiz.qs[quiz.i], v = $('#gap-q').value, a = norm(q.en[q.i]), b = norm(v); q.said = v; result(a === b || near(b, a)); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'W') { e.preventDefault(); e.target.click(); } if (e.key === 'Escape' && sel != null && !dlg.open) A.close(); });
open(location.hash.slice(1) || 'home');
}
