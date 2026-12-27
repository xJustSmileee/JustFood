'use strict';
/* ---------- Helfer ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) && n >= 0 ? n : 0 };
const fmt = (n, d = 0) => (+n || 0).toLocaleString('de-DE', { maximumFractionDigits: d });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12) };
const addD = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d) };
const nice = s => s === iso() ? 'Heute' : s === addD(iso(), -1) ? 'Gestern' : s === addD(iso(), 1) ? 'Morgen' : dt(s).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MEALS = [['f', 'Frühstück', 'var(--saf)'], ['m', 'Mittagessen', 'var(--leaf)'], ['a', 'Abendessen', 'var(--tom)'], ['s', 'Zwischendurch', 'var(--sky)']];
const NUT = ['kcal', 'Kohlenhydrate', 'Eiweiß', 'Fett', 'Zucker', 'Ballaststoffe', 'Gesättigte Fette', 'Salz'];
const zero = () => [0, 0, 0, 0, 0, 0, 0, 0];
const add = (a, b) => a.map((x, i) => x + (b[i] || 0));
const mul = (a, f) => a.map(x => x * f);

/* ---------- Speicher ---------- */
const KEY = 'justfood.v1';
const fresh = () => ({ v: 1, p: null, days: {}, body: [], foods: [], fav: [], recs: [], favR: [], no: [], tpl: [], fast: { plan: '16', start: null, hist: [] }, plan: null, shop: [], ki: [], set: { theme: 'auto', design: 'herbst', dz: 1, burn: true, online: true, wk: [100, 100, 100, 100, 100, 100, 100], water: 2000, glass: 250, rem: { f: '', m: '', a: '', w: '', k: '' } } });
// Aeltere Daten ohne dz bekommen einmalig das Standard-Design, eine spaetere Wahl bleibt erhalten
const merge = o => { const f = fresh(), s = { ...f, ...o, set: { ...f.set, ...o.set }, fast: { ...f.fast, ...o.fast } }; if (!Array.isArray(s.ki)) s.ki = []; if (!Array.isArray(s.no)) s.no = []; if (!(o.set && o.set.dz) && !s.set.design) s.set.design = 'herbst'; return s };
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), HOME = navigator.standalone === true || matchMedia('(display-mode:standalone)').matches;
const NAT = window.JustFoodNative || null;
let S = fresh();
try { const r = localStorage.getItem(KEY) || (NAT && NAT.load()); if (r) { const o = JSON.parse(r); S = merge(o) } } catch (e) { console.warn('Speicher', e) }
const save = () => { const j = JSON.stringify(S); if (NAT) NAT.save(j); try { localStorage.setItem(KEY, j) } catch (e) { if (!NAT) toast('Speicher voll. Bitte sichere deine Daten.') } remSync() };
const REM = { f: ['Zeit fürs Frühstück', 'Trag ein, was du isst.'], m: ['Zeit fürs Mittagessen', 'Trag ein, was du isst.'], a: ['Zeit fürs Abendessen', 'Trag ein, was du isst.'], w: ['Zeit für Wasser', 'Trink ein Glas und hake es ab.'], k: ['Zeit zum Wiegen', 'Trag dein Gewicht ein.'] };
let remLast = null;
function remSync() {
  if (!NAT) return; const l = Object.keys(REM).filter(k => S.set.rem[k]).map((k, i) => ({ id: i + 1 + 'fmawk'.indexOf(k) * 10, t: S.set.rem[k], title: REM[k][0], text: REM[k][1] })), f = S.fast;
  if (f.start) { const at = f.start + (f.h || FASTS.find(x => x.id === f.plan).h) * 36e5; if (at > Date.now()) l.push({ id: 90, at, title: 'Fastenziel erreicht', text: 'Du kannst jetzt wieder essen.' }) }
  const j = JSON.stringify(l); if (j !== remLast) { remLast = j; NAT.setReminders(j) }
}
const day = d => S.days[d] || { f: [], w: 0, a: [], steps: 0, note: '', mood: 0, done: false };
const dayW = d => S.days[d] || (S.days[d] = day(d));

/* ---------- Rechnen ---------- */
const age = p => { const b = dt(p.birth), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a };
const weightAt = d => { let w = null; for (const b of S.body) if (b.kg && b.d <= d && (!w || b.d > w.d)) w = b; return w ? w.kg : S.p.kg };
const curW = () => weightAt('9999-12-31');
const floorK = p => p.sex === 'm' ? 1500 : p.sex === 'w' ? 1200 : 1350;
function calcGoal(p, kg) {
  const bmr = 10 * kg + 6.25 * p.cm - 5 * age(p) + (p.sex === 'm' ? 5 : p.sex === 'w' ? -161 : -78);
  const need = bmr * p.act; let k = need;
  if (age(p) >= 18) { if (p.goal === 'ab') k -= p.rate * 1100; if (p.goal === 'auf') k += p.rate * 1100 }
  return { bmr, need, kcal: Math.round(Math.max(k, floorK(p)) / 10) * 10 };
}
const MIX = { bal: ['Ausgewogen', 48, 22, 30], pro: ['Mehr Eiweiß', 38, 32, 30], low: ['Weniger Kohlenhydrate', 25, 32, 43], own: ['Eigene Verteilung', 0, 0, 0] };
const mix = () => S.p.mix === 'own' ? S.p.own : MIX[S.p.mix].slice(1);
const burnOf = d => { const x = day(d); return x.a.reduce((s, a) => s + a.k, 0) + x.steps * .0005 * weightAt(d) };
const lightDay = d => { const f = FASTS.find(x => x.id === S.fast.plan); return !!(S.fast.on && f && f.light && f.light.includes(dt(d).getDay())) };
function goalOf(d) {
  let k = S.p.kcal * S.set.wk[dt(d).getDay()] / 100;
  if (lightDay(d)) k = Math.max(500, k * .25);
  if (S.set.burn) k += burnOf(d);
  k = Math.round(k); const m = mix();
  return [k, k * m[0] / 400, k * m[1] / 400, k * m[2] / 900];
}
const sumOf = (d, m) => day(d).f.filter(e => !m || e.m === m).reduce((s, e) => add(s, e.k), zero());
const allFoods = () => S.foods.concat(FOODS);
const food = id => S.foods.find(f => f.id === id) || FOODS.find(f => f.id === id);
const allRecs = () => S.recs.concat(RECIPES);
// Was man nicht mag: STECKT nennt Zutaten, die das Lebensmittel enthalten. Eigene Rezepte bleiben immer sichtbar
const STECKT = { kichererbsen: ['hummus'], ei: ['spaetzle', 'mayo'], parmesan: ['pesto'], cashew: ['pesto'], schwein: ['speck', 'schinken', 'salami', 'wiener'], rind: ['rindgulasch', 'hack'] };
const NOG = [['Fleisch und Wurst', 'haehnchen pute rind rindgulasch hack schwein schinken salami wiener speck'], ['Fisch und Meeresfrüchte', 'lachs seelachs thunfisch garnelen'], ['Käse', 'gouda mozzarella feta parmesan huettenkaese frischkaese'], ['Eier', 'ei'], ['Nüsse', 'mandeln walnuss cashew erdnussmus'], ['Hülsenfrüchte', 'linsen rotelinsen kichererbsen kidney weissebohnen erbsen edamame'], ['Pilze', 'champignon']].map(([n, l]) => [n, l.split(' ')]);
const noSet = () => new Set(S.no.concat(...S.no.map(i => STECKT[i] || [])));
const likeRecs = () => { const x = noSet(); return S.recs.concat(RECIPES.filter(r => !r.ing.some(([i]) => x.has(i)))) };
const noNames = () => { const g = NOG.filter(q => q[1].every(i => S.no.includes(i))), l = g.flatMap(q => q[1]); return g.map(q => q[0]).concat(S.no.filter(i => !l.includes(i)).map(i => food(i) ? food(i).n : '').filter(Boolean)) };
const recipe = id => allRecs().find(r => r.id === id);
const recN = r => mul(r.ing.reduce((s, [id, g]) => { const f = food(id); return f ? add(s, mul(f.k, g / 100)) : s }, zero()), 1 / r.por);
function streak() { let d = iso(), n = 0; if (!day(d).f.length) d = addD(d, -1); while (day(d).f.length) { n++; d = addD(d, -1) } return n }
// Eigene, einfache Einordnung statt fremder Punktesysteme
function traits(k) {
  const o = [];
  if (k[0] > 0 && k[2] * 4 / k[0] >= .2) o.push('eiweißreich');
  if (k[5] >= 6) o.push('ballaststoffreich');
  if (k[0] <= 60) o.push('wenig Energie'); if (k[0] >= 400) o.push('viel Energie');
  if (k[4] >= 22.5) o.push('viel Zucker'); if (k[6] >= 5) o.push('viel gesättigtes Fett'); if (k[7] >= 1.5) o.push('viel Salz');
  return o;
}

/* ---------- Grafiken ---------- */
const IC = {
  today: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>', kitchen: '<path d="M4 11h16v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM8 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>',
  fast: '<path d="M20 14.5A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10.5z"/>', stats: '<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>', me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', scan: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M12 8v8M16 8v8"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>', heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>', cart: '<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="19.500" r="1"/><circle cx="17" cy="19.500" r="1"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const DESIGNS = { herbst: ['Herbstküche', 'Igel, Kürbis und Ofenglut'], mond: ['Mondgarten', 'Hase, Heidelbeeren und Nachtblau'], zitrus: ['Zitronenküste', 'Otter, Zitronen und Abendmeer'], beere: ['Beerenzauber', 'Eichhörnchen, Himbeeren und Tee'] };
const DI = ['today', 'kitchen', 'plus', 'fast', 'stats', 'me', 'f', 'm', 'a', 's', 'water', 'act'];
const dimg = n => { const k = `ic-${S.set.design}-${DI.indexOf(n)}`; return S.set.design && typeof IMG !== 'undefined' && IMG[k] ? `<img class="di" src="${IMG[k]}" alt="">` : '' };
const LOGO = '<svg viewBox="0 0 100 100" width="84" role="img" aria-label="JustFood"><rect width="100" height="100" rx="24" fill="#4b2b66"/><ellipse cx="62" cy="28" rx="13" ry="17" fill="#f0a51e"/><path d="M62 42v24a14 14 0 0 1-28 0" fill="none" stroke="#f0a51e" stroke-width="8" stroke-linecap="round"/><path d="M58 56c-13 0-17-7-17-15 11 0 17 5 17 15z" fill="#8cc275"/></svg>';
const logo = () => typeof IMG !== 'undefined' && IMG.logo ? `<img src="${IMG.logo}" alt="JustFood" width="84" height="84" style="border-radius:22px;display:block">` : LOGO;
function wedge(cx, cy, r, a, b) { if (b - a >= .9999) return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; const p = t => [cx + r * Math.sin(2 * Math.PI * t), cy - r * Math.cos(2 * Math.PI * t)].map(x => x.toFixed(2)).join(' '); return `M${cx} ${cy}L${p(a)}A${r} ${r} 0 ${b - a > .5 ? 1 : 0} 1 ${p(b)}Z` }
function plate(d) {
  const g = Math.max(goalOf(d)[0], sumOf(d)[0], 1); let a = 0, s = '';
  for (const [m, n, c] of MEALS) { const k = sumOf(d, m)[0] / g; if (k > .002) s += `<path d="${wedge(80, 80, 54, a, Math.min(a + k, 1))}" fill="${c}" stroke="var(--plate)" stroke-width="3" stroke-linejoin="round"/>`; a += k }
  return `<svg viewBox="0 0 160 160" role="img" aria-label="Teller mit den Anteilen deiner Mahlzeiten"><circle cx="80" cy="80" r="77" fill="var(--plate)" stroke="var(--line)" stroke-width="2"/><circle cx="80" cy="80" r="59" fill="var(--track)"/>${s}</svg>`;
}
const CATC = { obst: '#d9486a', gemuese: '#5b9446', beilage: '#e8cf8e', brot: '#b9793f', milch: '#f8f5ec', eiweiss: '#c9694a', fett: '#d9b13b', suess: '#6d3f2e', getraenk: '#3c86b0', sonst: '#8c5b8c', gericht: '#d98232', eigene: '#8c6bb0' };
function art(r) {
  if (typeof IMG !== 'undefined' && IMG[r.id]) return `<img class="art" src="${IMG[r.id]}" alt="" loading="lazy" decoding="async">`;
  let h = 7; for (const c of r.id + r.n) h = (h * 31 + c.charCodeAt(0)) >>> 0; const rnd = () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296;
  const bg = ['#d8c8e8', '#f6d79a', '#c9dfbd', '#f0bcae', '#bcd9e8'][h % 5], big = r.ing.slice().sort((a, b) => b[1] - a[1]); let s = '', a = rnd();
  const tot = big.reduce((x, y) => x + Math.sqrt(y[1]), 0) || 1;
  big.forEach(([id, g]) => { const w = Math.sqrt(g) / tot, f = food(id); s += `<path d="${wedge(100, 76, 47, a, a + w)}" fill="${CATC[f ? f.cat : 'sonst']}"/>`; a += w });
  big.slice(0, 5).forEach(([id], j) => { const f = food(id), n = 5 + j; for (let i = 0; i < n; i++) { const t = rnd() * 6.28, q = 8 + rnd() * 32; s += `<ellipse cx="${(100 + q * Math.cos(t)).toFixed(1)}" cy="${(76 + q * Math.sin(t)).toFixed(1)}" rx="${(3 + rnd() * 5).toFixed(1)}" ry="${(2.5 + rnd() * 3).toFixed(1)}" transform="rotate(${(rnd() * 180) | 0} 100 76)" fill="${CATC[f ? f.cat : 'sonst']}" stroke="#0002"/>` } });
  return `<svg class="art" viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="150" fill="${bg}"/><circle cx="103" cy="81" r="64" fill="#0002"/><circle cx="100" cy="76" r="64" fill="#fff"/><circle cx="100" cy="76" r="50" fill="#eee"/>${s}</svg>`;
}
function bars(v, lab, goal, unit, col = 'var(--pri)', d = 0) {
  const mx = Math.max(goal || 0, ...v, 1) * 1.12, n = v.length, W = 320, H = 120, w = W / n;
  return `<svg viewBox="0 0 320 146" role="img" aria-label="Balkendiagramm">${v.map((x, i) => `<g data-a="tip" data-v="${esc(lab[i][1] + ': ' + fmt(x, d) + ' ' + unit)}"><rect x="${i * w}" y="0" width="${w}" height="146" fill="transparent"/>${x > 0 ? `<rect x="${i * w + w * .18}" y="${H - x / mx * H}" width="${w * .64}" height="${x / mx * H}" rx="${Math.min(5, w * .2)}" fill="${col}"/>` : ''}<text x="${(i + .5) * w}" y="138" font-size="11" text-anchor="middle" fill="var(--mut)">${esc(lab[i][0])}</text></g>`).join('')}<path d="M0 ${H}H320" stroke="var(--line)"/>${goal ? `<path d="M0 ${H - goal / mx * H}H320" stroke="var(--ink)" stroke-dasharray="3 5" stroke-width="1.5"/>` : ''}</svg>`;
}
function line(pts, unit, target) {
  if (pts.length < 2) return '<p class="mut sm">Ab zwei Einträgen siehst du hier den Verlauf.</p>';
  const xs = pts.map(p => +dt(p[0])), ys = pts.map(p => p[1]).concat(target ? [target] : []), a = Math.min(...ys) - .5, b = Math.max(...ys) + .5, x0 = xs[0], x1 = xs[xs.length - 1];
  const X = x => 8 + (x - x0) / (x1 - x0 || 1) * 300, Y = y => 10 + (b - y) / (b - a) * 105, L = pts.map((p, i) => X(xs[i]).toFixed(1) + ' ' + Y(p[1]).toFixed(1));
  return `<svg viewBox="0 0 320 142" role="img" aria-label="Verlauf">${target ? `<path d="M0 ${Y(target)}H320" stroke="var(--leaf)" stroke-width="1.5" stroke-dasharray="3 5"/>` : ''}<path d="M${L.join('L')}" fill="none" stroke="var(--pri)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${pts.map((p, i) => `<circle data-a="tip" data-v="${esc(dt(p[0]).toLocaleDateString('de-DE') + ': ' + fmt(p[1], 1) + ' ' + unit)}" cx="${X(xs[i])}" cy="${Y(p[1])}" r="${pts.length > 25 ? 3 : 5}" fill="var(--card)" stroke="var(--pri)" stroke-width="2"/>`).join('')}<text x="0" y="138" font-size="11" fill="var(--mut)">${dt(pts[0][0]).toLocaleDateString('de-DE')}</text><text x="320" y="138" font-size="11" text-anchor="end" fill="var(--mut)">${dt(pts[pts.length - 1][0]).toLocaleDateString('de-DE')}</text></svg>`;
}

/* ---------- Fenster ---------- */
let sheets = [], tT;
const toast = m => { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(tT); tT = setTimeout(() => t.style.display = 'none', 2600) };
function open(title, html, opt = {}) { sheets.push({ title, html, ...opt }); drawSheet() }
function drawSheet(keep) {
  const o = $('#ov'), s = sheets[sheets.length - 1], y = keep && $('.body', o) ? $('.body', o).scrollTop : 0;
  document.body.style.overflow = s ? 'hidden' : '';
  if (!s) { o.innerHTML = ''; return }
  o.innerHTML = `<div class="ov" data-a="bg"><section class="sheet" role="dialog" aria-modal="true" aria-label="${esc(s.title)}"><header><h2>${esc(s.title)}</h2><button class="ib" data-a="close" aria-label="${sheets.length > 1 ? 'Zurück' : 'Schließen'}">${ic(sheets.length > 1 ? 'back' : 'x')}</button></header><div class="body">${typeof s.html === 'function' ? s.html() : s.html}</div></section></div>`;
  $('.body', o).scrollTop = y; if (s.after) s.after();
}
function close(all) { const s = sheets.pop(); if (s && s.off) s.off(); if (all) while (sheets.length) { const q = sheets.pop(); if (q.off) q.off() } drawSheet() }
const field = (l, id, v = '', type = 'text', x = '') => `<label class="f"><span>${l}</span><input id="${id}" type="${type}" value="${esc(v)}" ${type === 'text' && x === 'n' ? 'inputmode="decimal"' : x}></label>`;
const nf = (l, id, v) => field(l, id, v, 'text', 'n');
const sel = (l, id, opts, v) => `<label class="f"><span>${l}</span><select id="${id}">${opts.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(v) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`;
const btn = (t, a, v = '', c = '') => `<button class="btn ${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const nutBox = k => `<div class="nut num"><div><b>${fmt(k[0])}</b><span>kcal</span></div><div><b>${fmt(k[1], 1)} g</b><span>Kohlenh.</span></div><div><b>${fmt(k[2], 1)} g</b><span>Eiweiß</span></div><div><b>${fmt(k[3], 1)} g</b><span>Fett</span></div></div>`;
const nutList = k => `<div class="sm">${[4, 5, 6, 7].map(i => `<div class="row" style="padding:5px 0"><span class="g mut">${NUT[i]}</span><span class="num">${fmt(k[i], 1)} g</span></div>`).join('')}</div>`;

/* ---------- Barcode: eigener EAN-Leser, funktioniert ohne Zusatzdienst ---------- */
const EANL = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'], PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
const eanOK = c => /^(\d{8}|\d{13})$/.test(c) && [...c].reverse().reduce((s, x, i) => s + x * (i % 2 ? 3 : 1), 0) % 10 === 0;
function decRuns(r) {
  const dig = (i, allowG) => { const q = r.slice(i, i + 4), t = q[0] + q[1] + q[2] + q[3]; let best = null, be = .9; for (let d = 0; d < 10; d++) for (const g of allowG ? [0, 1] : [0]) { let e = 0; for (let j = 0; j < 4; j++) e += Math.abs(q[j] / t * 7 - +EANL[d][g ? 3 - j : j]); if (e < be) { be = e; best = [d, g] } } return best };
  for (let s = 1; s < r.length - 42; s += 2) for (const n of [6, 4]) {
    const len = 3 + 4 * n + 5 + 4 * n + 3; if (s + len > r.length) continue;
    let tot = 0; for (let i = 0; i < len; i++) tot += r[s + i]; const u = tot / (n === 6 ? 95 : 67);
    if (r[s - 1] < u * 4 || [0, 1, 2].some(i => Math.abs(r[s + i] / u - 1) > .75)) continue;
    let c = '', p = '', ok = true;
    for (let i = 0; i < n && ok; i++) { const d = dig(s + 3 + i * 4, n === 6); if (d) { c += d[0]; p += d[1] ? 'G' : 'L' } else ok = false }
    for (let i = 0; i < n && ok; i++) { const d = dig(s + 3 + 4 * n + 5 + i * 4, false); if (d) c += d[0]; else ok = false }
    if (!ok) continue; if (n === 6) { const f = PAR.indexOf(p); if (f < 0) continue; c = f + c }
    if (eanOK(c)) return c;
  }
  return null;
}
function readEAN(ctx, w, h) {
  const im = ctx.getImageData(0, 0, w, h).data;
  for (let k = 1; k < 16; k++) {
    const y = (h * k / 16) | 0, L = new Float32Array(w); for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; L[x] = im[i] * .3 + im[i + 1] * .59 + im[i + 2] * .11 }
    const R = 24, pre = [0]; for (let x = 0; x < w; x++) pre.push(pre[x] + L[x]);
    let mn = 255, mx = 0; for (const v of L) { if (v < mn) mn = v; if (v > mx) mx = v } if (mx - mn < 40) continue;
    const mid = (mn + mx) / 2, runs = []; let cur = 0, len = 0;
    for (let x = 0; x < w; x++) { const a = Math.max(0, x - R), b = Math.min(w, x + R + 1), t = ((pre[b] - pre[a]) / (b - a) + mid) / 2, k2 = L[x] < t ? 1 : 0; if (k2 === cur) len++; else { runs.push(len); len = 1; cur = k2 } } runs.push(len);
    let c = decRuns(runs); if (c) return c; const rv = runs.slice().reverse(); if (runs.length % 2 === 0) rv.unshift(0); c = decRuns(rv); if (c) return c;
  }
  return null;
}

/* ---------- Offene Lebensmitteldatenbank (nur auf Wunsch) ---------- */
const OFF = 'https://world.openfoodfacts.org/', OFFF = 'fields=code,product_name,product_name_de,brands,nutriments,serving_quantity';
function fromOFF(p) {
  const n = p.nutriments || {}, v = k => num(n[k + '_100g']), kc = v('energy-kcal') || (v('energy-kj') || v('energy')) / 4.184, name = p.product_name_de || p.product_name;
  if (!name || !(n['energy-kcal_100g'] != null || n['energy-kj_100g'] != null || n.energy_100g != null)) return null;
  const br = String((Array.isArray(p.brands) ? p.brands[0] : p.brands) || '').split(',')[0].replace(/^[a-z]{2}:/, '').trim();
  const sv = num(p.serving_quantity);
  return { id: 'b' + p.code, code: String(p.code), n: name + (br && !name.toLowerCase().includes(br.toLowerCase()) ? ', ' + br : ''), cat: 'eigene', k: [kc, v('carbohydrates'), v('proteins'), v('fat'), v('sugars'), v('fiber'), v('saturated-fat'), v('salt')], por: sv ? [['Portion', sv]] : [] };
}
// Neue Suche zuerst; die alte weist Anfragen ohne Konto oft ab und dient nur als Reserve
async function searchOFF(q) {
  const s = encodeURIComponent(q.replace(/[^\p{L}\p{N}%.,' ]/gu, ' ').replace(/\s+/g, ' ').trim()), seen = new Set(), tidy = l => (l || []).map(fromOFF).filter(f => f && !seen.has(f.id) && seen.add(f.id)).slice(0, 30);
  if (!s) return [];
  try { const r = await getJSON('https://search.openfoodfacts.org/search?langs=de&page_size=60&' + OFFF + '&q=' + s); if (!Array.isArray(r.hits)) throw Error('Antwort'); return tidy(r.hits) }
  catch (e) { const r = await getJSON(OFF + 'cgi/search.pl?action=process&json=1&page_size=40&search_simple=1&search_terms=' + s + '&' + OFFF); return tidy(r.products) }
}
async function getJSON(u) { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok && r.status !== 404) throw Error(r.status); return await r.json() } finally { clearTimeout(t) } }
