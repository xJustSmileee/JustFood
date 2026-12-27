/* ---------- Foto: Essen auf dem Gerät erkennen ---------- */
const KIC = 'jfki-' + KI.v, KIF = Object.keys(KI.files), KIMB = Math.round(KIF.reduce((s, n) => s + KI.files[n], 0) / 1e6);
const kiUrl = n => 'ki/' + n + '?v=' + KI.v, KIOFF = location.protocol === 'file:';
let kiS = null, kiT = 0, kiV = null, FO = null, kiBusy = false;
const camIc = '<svg viewBox="0 0 24 24" width="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>';
async function kiHas() { if (NAT) return true; try { const c = await caches.open(KIC); for (const n of KIF) if (!await c.match(kiUrl(n))) return false; return true } catch (e) { return false } }
async function kiFile(n, tick) {
  const c = NAT ? null : await caches.open(KIC).catch(() => null), hit = c && await c.match(kiUrl(n));
  if (hit) { const b = await hit.arrayBuffer(); if (b.byteLength === KI.files[n]) return b; await c.delete(kiUrl(n)) }
  const r = await fetch(kiUrl(n)); if (!r.ok) throw Error('Laden ' + r.status);
  const out = new Uint8Array(KI.files[n]); let p = 0;
  if (r.body && r.body.getReader) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; if (p + value.length > out.length) throw Error('Größe'); out.set(value, p); p += value.length; if (tick) tick(value.length) } }
  else { const b = new Uint8Array(await r.arrayBuffer()); if (b.length !== out.length) throw Error('Größe'); out.set(b); p = b.length; if (tick) tick(p) }
  if (p !== out.length) throw Error('Unvollständig');
  if (c) await c.put(kiUrl(n), new Response(out, { headers: { 'Content-Type': 'application/octet-stream' } }));
  return out.buffer;
}
async function kiLoad(tick) {
  const o = await (kiS || (kiS = (async () => {
    const js = await kiFile('ort.js', tick), mjs = await kiFile('ort-wasm.mjs', tick), wasm = await kiFile('ort.wasm', tick), net = await kiFile('essen.onnx', tick), url = b => URL.createObjectURL(new Blob([b], { type: 'text/javascript' }));
    if (!window.ort) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = url(js); s.onload = ok; s.onerror = () => no(Error('Start')); document.head.append(s) });
    Object.assign(ort.env.wasm, { numThreads: 1, wasmPaths: { mjs: url(mjs) }, wasmBinary: wasm }); ort.env.logLevel = 'error';
    return ort.InferenceSession.create(new Uint8Array(net), { executionProviders: ['wasm'] });
  })().catch(e => { kiS = null; throw e })));
  clearTimeout(kiT); kiT = setTimeout(kiFree, 120000); return o;
}
function kiFree() { const s = kiS; if (!s || kiBusy) return; kiS = null; s.then(x => x.release()).catch(() => {}) }
/* Lernen: jeder bestätigte Teller wird als kurzer Zahlencode gemerkt, nicht als Foto. i = Lebensmittel, g = Gramm, b = erste Schätzung, c = von Hand korrigiert */
const kiPack = e => { let m = 0; for (const x of e) m = Math.max(m, Math.abs(x)); return btoa(String.fromCharCode(...new Uint8Array(Int8Array.from(e, x => Math.round(x / m * 127)).buffer))) };
const kiMem = new Map(), kiOpen = t => { let r = kiMem.get(t); if (!r) { try { const q = new Int8Array(Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer), f = Float32Array.from(q), n = Math.hypot(...f); r = q.length === KIN.d && n ? f.map(x => x / n) : new Float32Array(KIN.d) } catch (e) { r = new Float32Array(KIN.d) } kiMem.set(t, r) } return r };
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s };
const kiNear = s => 1 / (1 + Math.exp((KIG.mid - s) / KIG.wid));
// Worin das Essen ist. Zahl = wie stark das Bild zählt: ohne Teller fehlt der Größenvergleich, dann zählt die übliche Portion mehr
const FOT = 'Was isst du?', FOO = { t: ['Teller', 1], s: ['Schüssel', 1], h: ['Ohne Teller', .3], b: ['Becher', .3], v: ['Verpackung', .3] };
// Gemessen mit ECUSTFD, SNAPMe und SimpleFood45: bei Stückware auf dem Teller zählt das Bild halb, Obst liegt meist lose
const foStk = f => /^(Stück|Scheibe|Hälfte|Kugel|Filet|Riegel)/.test((f.por[0] || [''])[0]) || /^(apfel|banane)$/.test(f.id), foMix = (f, o) => o === 't' && foStk(f) ? .5 : FOO[o][1];
const FOLOS = /^(apfel|banane|orange|mandarine|birne|pfirsich|pflaume|kiwi|avocado|mango|croissant|brezel)$/;
const foGuess = f => { for (let i = S.ki.length; i--;) if (S.ki[i].i === f.id && FOO[S.ki[i].o]) return S.ki[i].o; return f.liq ? 'b' : FOLOS.test(f.id) ? 'h' : /suppe|eintopf|müsli|bowl|haferbrei|cornflakes|milchreis|grießbrei/i.test(f.n) ? 's' : 't' };
function kiLearn(id, g, b, c, code, o) {
  if (!(g > 0) || !(b > 0)) return; S.ki.push({ i: id, g: Math.round(g), b: Math.round(b), c: c ? 1 : 0, o, e: code });
  const same = S.ki.filter(x => x.i === id && x.o === o); if (same.length > 12) S.ki.splice(S.ki.indexOf(same[0]), 1); while (S.ki.length > 300) S.ki.shift();
}
// Menge: gelernte Schätzung aus dem Bild, gemischt mit der üblichen Portion und deinen eigenen Korrekturen
const foTyp = f => f.por[0] ? f.por[0][1] : 100;
function kiGram(f, est, share = 1, dens = f.k[0], o = 't') {
  const typ = foTyp(f), mix = KIG.mix * foMix(f, o); if (f.liq) return typ; const g = Math.exp((1 - KIG.al) * Math.log(est.g) + KIG.al * Math.log(est.kcal / Math.max(.1, dens / 100)));
  return Math.exp(mix * Math.log(clamp(g * share, typ * (typ < 200 ? KIG.lo : .3), typ * (typ < 200 ? KIG.hi : 2))) + (1 - mix) * Math.log(typ));
}
// Jede Art lernt für sich, ältere Einträge ohne Angabe gelten für alle
function kiOwn(id, b, o) {
  let s = 0, n = 0, a = 0, m = 0, us = 0; const v = x => clamp(Math.log(x.g / x.b), -1.2, 1.2), w = x => x.c ? 1 : .25, l = S.ki.filter(x => x.g > 0 && x.b > 0 && (!x.o || x.o === o));
  for (const x of l) { s += v(x) * w(x); n += w(x) } const all = s / (n + 5);
  for (const x of l) if (x.i === id) { a += (v(x) - all) * w(x); m += w(x); us += Math.log(x.g) * w(x) } if (!m) return b * Math.exp(all);
  const u = .8 * m / (m + 1); return Math.exp((1 - u) * (Math.log(b) + all + a / (m + .5)) + u * us / m);
}
const foAuto = () => { const ids = Object.keys(FO.s); if (!FO.om && ids.length) FO.o = foGuess(food(ids.find(i => !food(i).liq) || ids[0])); const tot = ids.reduce((s, i) => s + (food(i).liq ? 0 : foTyp(food(i))), 0) || 1, dens = ids.reduce((s, i) => s + (food(i).liq ? 0 : foTyp(food(i)) * food(i).k[0]), 0) / tot; for (const i of ids) { const f = food(i), b = kiGram(f, FO.est, foTyp(f) / tot, dens, FO.o); FO.b[i] = b; if (!FO.man[i]) { const g = kiOwn(i, b, FO.o); FO.s[i] = g < 40 ? Math.max(1, Math.round(g)) : Math.round(g / 5) * 5 } } };
function kiVec() {
  if (kiV) return kiV; const b = Uint8Array.from(atob(KIN.q), c => c.charCodeAt(0)), q = new Int8Array(b.buffer), d = KIN.d; kiV = [];
  for (let i = 0; i < q.length; i += d) { const r = Float32Array.from(q.subarray(i, i + d)), n = Math.hypot(...r); kiV.push(r.map(x => x / n)) } return kiV;
}
async function kiSee(src, w, h) {
  const s = await kiLoad(), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); clearTimeout(kiT); kiBusy = true;
  try {
    // In Schritten verkleinern, damit feine Muster nicht flimmern
    let a = src, aw = w, ah = h; while (aw > 448 && ah > 448) { const k = document.createElement('canvas'); k.width = aw = aw >> 1; k.height = ah = ah >> 1; k.getContext('2d').drawImage(a, 0, 0, aw, ah); a = k }
    c.width = c.height = 224; x.fillStyle = '#fff'; x.fillRect(0, 0, 224, 224); x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, 224, 224);
    const p = x.getImageData(0, 0, 224, 224).data, t = new Float32Array(3 * 50176); for (let i = 0; i < 50176; i++) for (let j = 0; j < 3; j++) t[j * 50176 + i] = p[i * 4 + j] / 127.5 - 1;
    const R = await s.run({ pixel_values: new ort.Tensor('float32', t, [1, 3, 224, 224]) }, ['pooler_output', 'last_hidden_state']), e = R.pooler_output.data, H = R.last_hidden_state.data, q = new Float32Array(KIN.d), n = Math.hypot(...e), best = {}; let no = -1; for (let i = 0; i < e.length; i++) e[i] /= n; for (let i = 0; i < H.length; i++) q[i % KIN.d] += H[i]; const qn = Math.hypot(...q); for (let i = 0; i < KIN.d; i++) q[i] /= qn;
    kiVec().forEach((v, i) => { let z = 0; for (let j = 0; j < v.length; j++) z += v[j] * e[j]; const id = KIN.id[i]; if (id == null) no = Math.max(no, z); else if (!(best[id] >= z)) best[id] = z });
    const top = Math.max(...Object.values(best)), near = {}; for (const x of S.ki) if (food(x.i)) (near[x.i] = near[x.i] || []).push(kiNear(dot(kiOpen(x.e), e)));
    let known = false; for (const id in near) { const w = near[id].sort((a, b) => b - a).slice(0, 3), b = 1 - w.reduce((p, x) => p * (1 - x * .7), 1); if (w[0] > .8) known = true; if (best[id] != null) best[id] += KIG.h * b; else if (w[0] > .5) best[id] = top - KIG.h + 2 * KIG.h * b }
    const l = Object.entries(best).sort((a, b) => b[1] - a[1]), W = kiHead(), D = KIN.d, y = [0, 1].map(k => { const o = k * (2 * D + 1); let z = W[o + 2 * D]; for (let j = 0; j < D; j++) z += W[o + j] * e[j] + W[o + D + j] * q[j]; return Math.exp(z) });
    return { l: l.slice(0, 8).map(q => q[0]), food: known || top >= no, est: { kcal: clamp(y[0], 10, 2500), g: clamp(y[1], 10, 1500) }, code: kiPack(e) };
  } finally { kiBusy = false; clearTimeout(kiT); kiT = setTimeout(kiFree, 120000) }
}
let kiW = null; const kiHead = () => kiW || (kiW = new Float32Array(Uint8Array.from(atob(KIG.w), c => c.charCodeAt(0)).buffer));
const foPor = f => { const p = f.por[0]; if (!p) return [['100 g', 100], ['200 g', 200], ['300 g', 300]]; if (/^ganze/.test(p[0])) return [['halbe', p[1] / 2], ['ganze', p[1]]]; if (/^(Stück|Scheibe|Hälfte|Kugel|Filet|Pfännchen)/.test(p[0])) return [1, 2, 3].map(i => [i + ' ' + p[0].split(/[ ,(]/)[0].replace(/(Hälfte|Scheibe|Kugel)$/, i > 1 ? '$1n' : '$1'), i * p[1]]); return [['klein', p[1] * .7], ['mittel', p[1]], ['groß', p[1] * 1.4]].map(q => [q[0], p[1] < 40 ? Math.max(1, Math.round(q[1])) : Math.round(q[1] / 5) * 5]) };
let FOP = null;
const foTxt = () => '≈ ' + fmt(Math.round(foSum()[0] / 5) * 5) + ' kcal', foRange = () => { const k = foSum()[0], h = Object.keys(FO.s).every(i => FO.man[i]) ? 1.15 : FO.o === 'h' ? 1.6 : KIG.r, r = x => fmt(Math.round(x / 10) * 10); return `wahrscheinlich ${r(k / h)} bis ${r(k * h)}` };
const foSum = () => Object.entries(FO.s).reduce((s, [id, g]) => add(s, mul(food(id).k, g / 100)), zero());
function foOpen() {
  open(FOT, () => {
    const on = Object.keys(FO.s), l = FO.l.filter(food).slice(0, FO.all ? 8 : 5);
    return `<img src="${FO.img}" alt="Dein Foto" style="width:100%;max-height:200px;object-fit:cover;border-radius:18px;display:block;margin-bottom:12px">${FO.food ? '' : '<div class="note">Auf dem Foto erkenne ich kein Essen. Fotografiere am besten nur dein Essen, von schräg oben.</div>'}${on.length ? `<div class="note fe"><span class="mut">Geschätzt</span><b id="fek">${foTxt()}</b><span class="mut" id="fer">${foRange()}</span></div>` : ''}${on.length ? `<p class="mut sm" id="fol" style="margin-bottom:6px">Worin ist dein Essen?</p><div class="fp fw" role="group" aria-labelledby="fol">${Object.entries(FOO).map(([k, [t]]) => `<button data-a="foO" data-v="${k}" aria-pressed="${FO.o === k}" class="${FO.o === k ? 'on' : ''}">${t}</button>`).join('')}</div>${FO.o === 'v' ? `<div class="note">Mit dem Barcode wird es viel genauer.<div style="height:8px"></div>${btn('Barcode scannen', 'foScan', '', 's')}</div>` : ''}` : ''}<p class="mut sm" style="margin-bottom:4px">${on.length ? 'Stimmt das? Sonst ändere Gericht oder Menge. JustFood lernt daraus.' : 'Tippe an, was du isst. Du kannst mehrere wählen.'}</p>` +
    l.map(id => { const f = food(id), g = FO.s[id], un = f.liq ? 'ml' : 'g'; return `<div class="fo${g != null ? ' on' : ''}"><button class="it" data-a="foT" data-v="${id}" aria-pressed="${g != null}"><span class="g t">${esc(f.n)}</span><span class="num mut" id="fk-${id}">${g != null ? fmt(f.k[0] * g / 100) + ' kcal' : fmt(f.k[0]) + ' kcal je 100 ' + un}</span><span class="ck">${g != null ? '✓' : ''}</span></button>${g != null ? `<div class="fp">${foPor(f).map(([t, w]) => `<button data-a="foP" data-v="${id}|${w}" class="${Math.abs(w - g) < .01 ? 'on' : ''}">${t}</button>`).join('')}<label><input inputmode="decimal" data-i="foG" data-id="${id}" value="${fmt(g).replace(/\./g, '')}" aria-label="Menge ${esc(f.n)}">${un}</label></div>` : ''}</div>` }).join('') +
    (FO.all ? '' : `<button class="it" data-a="foAll"><span class="g mut">Weitere Vorschläge</span><span class="mut">›</span></button>`) +
    `<div id="fs" style="margin-top:12px">${on.length ? nutBox(foSum()) : ''}</div>` + (on.length ? sel('Mahlzeit', 'fom', MEALS, mealSel).replace('<select', '<select data-i="ms"') + btn('Eintragen', 'foSave') + '<div style="height:8px"></div>' : '') +
    `<div class="two">${btn('Neues Foto', 'foto', '', 's')}${btn('Selbst suchen', 'foSearch', '', 's')}</div><p class="mut sm" style="margin-top:14px">Das ist eine Schätzung. Öl, Butter und Soßen sieht man auf Fotos kaum. Mit Küchenwaage wird es am genauesten. Dein Foto bleibt auf diesem Gerät und wird nicht gespeichert.</p>` });
}
async function foUse(src, w, h) {
  const c = document.createElement('canvas'), k = Math.min(1, 640 / Math.max(w, h)); c.width = Math.max(1, w * k | 0); c.height = Math.max(1, h * k | 0); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const img = c.toDataURL('image/jpeg', .8), m = $('#fm0'), b = $('#fob'), me = sheets[sheets.length - 1]; if (m) m.textContent = 'Ich schaue mir dein Essen an …'; if (b) b.disabled = true;
  await new Promise(r => setTimeout(r, 60));
  try { const r = await kiSee(src, w, h); if (sheets[sheets.length - 1] !== me) return; FO = { img, l: r.l, food: r.food, est: r.est, code: r.code, o: 't', s: {}, b: {}, man: {}, all: false }; if (r.food) { FO.s[r.l[0]] = 1; foAuto() } close(); foOpen() }
  catch (e) { console.warn('Foto', e); if (sheets[sheets.length - 1] === me) { if (m) m.textContent = 'Das Foto ließ sich nicht auswerten. Schließe JustFood einmal ganz und versuche es dann noch einmal.'; if (b) b.disabled = false } }
}
async function foCam() {
  open('Essen fotografieren', `<video id="cam" playsinline muted style="aspect-ratio:1"></video><p class="mut sm" id="fm0" style="margin:10px 0">Nur dein Essen ins Bild, von schräg oben und bei gutem Licht.</p><button class="btn" id="fob" data-a="foShot" disabled>Foto machen</button><label class="btn s" style="margin-top:8px">Foto auswählen<input type="file" accept="image/*" data-i="foF" hidden></label>`, { off: camOff });
  const me = sheets[sheets.length - 1]; kiLoad().catch(() => {});
  try {
    const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }), v = $('#cam');
    if (!v || sheets[sheets.length - 1] !== me) { st.getTracks().forEach(t => t.stop()); return } cam = st; v.srcObject = st; await v.play(); if ($('#fob')) $('#fob').disabled = false;
  } catch (e) { if (sheets[sheets.length - 1] === me && $('#fm0')) $('#fm0').textContent = 'Die Kamera ist nicht verfügbar. Du kannst ein Foto auswählen.' }
}
Object.assign(A, {
  foto: async () => {
    if (KIOFF) return toast('Die Foto-Erkennung geht nur in der App.');
    if (FO && sheets.length && sheets[sheets.length - 1].title === FOT) close();
    if (await kiHas()) return foCam();
    open('Essen erkennen', `<p style="margin-bottom:12px">Fotografiere dein Essen, und JustFood schlägt passende Gerichte vor. Danach wählst du nur noch die Portion.</p><div class="note">Dafür lädt JustFood einmal ${KIMB} MB, am besten im WLAN. Danach geht es auch ohne Internet. Deine Fotos bleiben auf diesem Gerät.</div><div id="kp" hidden>${bar(0, 1, 'var(--leaf)')}<p class="mut sm" id="kt" role="status" style="margin:8px 0 12px"></p></div><button class="btn" id="kb" data-a="kiGet">Jetzt laden (${KIMB} MB)</button>`);
  },
  kiGet: async () => {
    const b = $('#kb'), me = sheets[sheets.length - 1]; b.disabled = true; b.textContent = 'Wird geladen …'; $('#kp').hidden = false; let d = 0;
    try { await kiLoad(n => { d += n; const p = Math.min(1, d / (KIMB * 1e6)), i = $('#kp i'); if (i) { i.style.width = p * 100 + '%'; $('#kt').textContent = p < .995 ? `${Math.round(d / 1e6)} von ${KIMB} MB` : 'Gleich fertig …' } }); if (sheets[sheets.length - 1] === me) { close(); foCam() } }
    catch (e) { console.warn('KI', e); if ($('#kb')) { $('#kb').disabled = false; $('#kb').textContent = 'Noch einmal versuchen'; $('#kt').textContent = navigator.onLine === false ? 'Du bist offline.' : 'Das Laden hat nicht geklappt. Prüfe deine Verbindung und den freien Speicher.' } }
  },
  foShot: () => { const v = $('#cam'); if (!v || !v.videoWidth) return; const s = Math.min(v.videoWidth, v.videoHeight), c = document.createElement('canvas'); c.width = c.height = s; c.getContext('2d').drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, s, s); v.pause(); foUse(c, s, s).then(() => { const q = $('#cam'); if (q && cam) q.play().catch(() => {}) }) },
  foT: id => { if (FO.s[id] != null) { delete FO.s[id]; delete FO.man[id] } else FO.s[id] = 1; foAuto(); drawSheet(true) },
  foP: v => { const [id, g] = v.split('|'); FO.s[id] = +g; FO.man[id] = 1; drawSheet(true) },
  foO: o => { FO.o = o; FO.om = 1; foAuto(); drawSheet(true) },
  foScan: () => { const p = FO; close(); if (!sheets.length) openAdd(mealSel); FOP = { est: p.est, code: p.code, o: 'v', sheet: sheets[sheets.length - 1] }; A.scan() },
  foAll: () => { FO.all = true; drawSheet(true) },
  foSearch: () => { const p = FO; close(); if (!sheets.length) openAdd(mealSel); FOP = { est: p.est, code: p.code, o: p.om ? p.o : null, sheet: sheets[sheets.length - 1] }; const q = $('#fq'); if (q) q.focus() },
  foSave: () => { const l = Object.entries(FO.s).filter(q => q[1] > 0); if (!l.length) return toast('Bitte gib eine Menge ein.'); for (const [id, g] of l) { const f = food(id); put(cur, mealSel, f.n, fmt(g) + (f.liq ? ' ml' : ' g'), mul(f.k, g / 100), { fid: id, a: g, u: -1, g }); kiLearn(id, g, FO.b[id], FO.man[id], FO.code, f.liq ? 'b' : FO.o) } FO = null; close(true); upd(); toast(l.length > 1 ? l.length + ' Einträge gespeichert' : 'Eingetragen') }
});
// Selbst gesuchtes Lebensmittel mit dem Foto verknüpfen, damit es beim nächsten Mal vorgeschlagen wird
const foodSave0 = A.foodSave; A.foodSave = (...a) => { const p = FOP, x = FX, g = x.g(), ok = p && !x.e && sheets.includes(p.sheet) && g > 0, r = foodSave0(...a); if (ok) { FOP = null; if (food(x.f.id)) { const o = p.o || foGuess(x.f); kiLearn(x.f.id, g, kiGram(x.f, p.est, 1, x.f.k[0], o), true, p.code, o); save() } } return r };
Object.assign(A, {
  kiInfo: () => open('Foto-KI', () => { const n = S.ki.length, k = new Set(S.ki.map(x => x.i)).size; return `<p style="margin-bottom:12px">Die Foto-KI läuft nur auf diesem Gerät. Sie wurde mit ${fmt(KIG.n)} Fotos von gewogenem Essen trainiert und lernt aus jedem Foto, das du einträgst. Mengen lernt sie getrennt, je nachdem, worin dein Essen ist.</p><div class="note"><b>${n ? `Gelernt aus ${n} ${n === 1 ? 'Eintrag' : 'Einträgen'}, ${k} ${k === 1 ? 'Gericht' : 'verschiedene Gerichte'}` : 'Noch nichts gelernt'}</b><br><span class="mut">Am meisten lernt sie, wenn du ab und zu wiegst und die Gramm einträgst.</span></div><p class="mut sm" style="margin-bottom:12px">Gespeichert werden nur Zahlen, keine Fotos. Das Gelernte ist in deiner Sicherung enthalten.</p>${n ? btn('Gelerntes löschen', 'kiWipe', '', 'd') : ''}<p class="mut sm" style="margin-top:14px">Trainingsdaten: Nutrition5k (Google Research, CC BY 4.0), Food Portion Benchmark (ISSAI, CC BY-NC 4.0) und Fotos von Wikimedia Commons (freie Lizenzen).</p>` }),
  kiWipe: () => ask('Gelerntes löschen?', 'Die Foto-KI fängt wieder von vorn an. Dein Tagebuch bleibt unverändert.', () => { S.ki = []; kiMem.clear(); close(); upd(); toast('Gelerntes gelöscht') })
});
Object.assign(I, {
  foG: (v, el) => { const id = el.dataset.id, g = clamp(num(v), 0, 5000); FO.s[id] = g; FO.man[id] = 1; $('#fek').textContent = foTxt(); $('#fer').textContent = foRange(); $('#fk-' + id).textContent = fmt(food(id).k[0] * g / 100) + ' kcal'; $('#fs').innerHTML = nutBox(foSum()); el.closest('.fp').querySelectorAll('button').forEach(b => b.classList.toggle('on', Math.abs(+b.dataset.v.split('|')[1] - g) < .01)) },
  foF: async (v, el) => { const f = el.files[0]; if (!f) return; const u = URL.createObjectURL(f), i = new Image(); try { i.src = u; await i.decode() } catch (e) { URL.revokeObjectURL(u); return toast('Dieses Bild lässt sich nicht öffnen.') } await foUse(i, i.naturalWidth, i.naturalHeight); URL.revokeObjectURL(u) }
});
if (!NAT && window.caches) caches.keys().then(k => k.filter(n => n.startsWith('jfki-') && n !== KIC).forEach(n => caches.delete(n))).catch(() => {});
