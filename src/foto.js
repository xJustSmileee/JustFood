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
    const e = (await s.run({ pixel_values: new ort.Tensor('float32', t, [1, 3, 224, 224]) }, ['pooler_output'])).pooler_output.data, n = Math.hypot(...e), best = {}; let no = -1;
    kiVec().forEach((v, i) => { let z = 0; for (let j = 0; j < v.length; j++) z += v[j] * e[j]; z /= n; const id = KIN.id[i]; if (id == null) no = Math.max(no, z); else if (!(best[id] >= z)) best[id] = z });
    const l = Object.entries(best).sort((a, b) => b[1] - a[1]); return { l: l.slice(0, 8).map(q => q[0]), food: l[0][1] >= no };
  } finally { kiBusy = false; clearTimeout(kiT); kiT = setTimeout(kiFree, 120000) }
}
const foPor = f => { const p = f.por[0]; if (!p) return [['100 g', 100], ['200 g', 200], ['300 g', 300]]; if (/^ganze/.test(p[0])) return [['halbe', p[1] / 2], ['ganze', p[1]]]; if (/^(Stück|Scheibe|Hälfte|Kugel|Filet|Pfännchen)/.test(p[0])) return [1, 2, 3].map(i => [i + ' ' + p[0].split(/[ ,(]/)[0].replace(/(Hälfte|Scheibe|Kugel)$/, i > 1 ? '$1n' : '$1'), i * p[1]]); return [['klein', p[1] * .7], ['mittel', p[1]], ['groß', p[1] * 1.4]].map(q => [q[0], p[1] < 40 ? Math.max(1, Math.round(q[1])) : Math.round(q[1] / 5) * 5]) };
const foSum = () => Object.entries(FO.s).reduce((s, [id, g]) => add(s, mul(food(id).k, g / 100)), zero());
function foOpen() {
  open('Was ist auf dem Teller?', () => {
    const on = Object.keys(FO.s), l = FO.l.filter(food).slice(0, FO.all ? 8 : 5);
    return `<img src="${FO.img}" alt="Dein Foto" style="width:100%;max-height:200px;object-fit:cover;border-radius:18px;display:block;margin-bottom:12px">${FO.food ? '' : '<div class="note">Auf dem Foto erkenne ich kein Essen. Fotografiere am besten nur den Teller, von schräg oben.</div>'}<p class="mut sm" style="margin-bottom:4px">Tippe an, was stimmt. Du kannst mehrere wählen.</p>` +
    l.map(id => { const f = food(id), g = FO.s[id], un = f.liq ? 'ml' : 'g'; return `<div class="fo${g != null ? ' on' : ''}"><button class="it" data-a="foT" data-v="${id}" aria-pressed="${g != null}"><span class="g t">${esc(f.n)}</span><span class="num mut" id="fk-${id}">${g != null ? fmt(f.k[0] * g / 100) + ' kcal' : fmt(f.k[0]) + ' kcal je 100 ' + un}</span><span class="ck">${g != null ? '✓' : ''}</span></button>${g != null ? `<div class="fp">${foPor(f).map(([t, w]) => `<button data-a="foP" data-v="${id}|${w}" class="${Math.abs(w - g) < .01 ? 'on' : ''}">${t}</button>`).join('')}<label><input inputmode="decimal" data-i="foG" data-id="${id}" value="${fmt(g).replace(/\./g, '')}" aria-label="Menge ${esc(f.n)}">${un}</label></div>` : ''}</div>` }).join('') +
    (FO.all ? '' : `<button class="it" data-a="foAll"><span class="g mut">Weitere Vorschläge</span><span class="mut">›</span></button>`) +
    `<div id="fs" style="margin-top:12px">${on.length ? nutBox(foSum()) : ''}</div>` + (on.length ? sel('Mahlzeit', 'fom', MEALS, mealSel).replace('<select', '<select data-i="ms"') + btn('Eintragen', 'foSave') + '<div style="height:8px"></div>' : '') +
    `<div class="two">${btn('Neues Foto', 'foto', '', 's')}${btn('Selbst suchen', 'foSearch', '', 's')}</div><p class="mut sm" style="margin-top:14px">Das ist eine Schätzung. Öl, Butter und Soßen sieht man auf Fotos kaum. Mit Küchenwaage wird es am genauesten. Dein Foto bleibt auf diesem Gerät und wird nicht gespeichert.</p>` });
}
async function foUse(src, w, h) {
  const c = document.createElement('canvas'), k = Math.min(1, 640 / Math.max(w, h)); c.width = Math.max(1, w * k | 0); c.height = Math.max(1, h * k | 0); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const img = c.toDataURL('image/jpeg', .8), m = $('#fm0'), b = $('#fob'), me = sheets[sheets.length - 1]; if (m) m.textContent = 'Ich schaue mir dein Essen an …'; if (b) b.disabled = true;
  await new Promise(r => setTimeout(r, 60));
  try { const r = await kiSee(src, w, h); if (sheets[sheets.length - 1] !== me) return; FO = { img, l: r.l, food: r.food, s: {}, all: false }; close(); foOpen() }
  catch (e) { console.warn('Foto', e); if (sheets[sheets.length - 1] === me) { if (m) m.textContent = 'Das Foto ließ sich nicht auswerten. Schließe JustFood einmal ganz und versuche es dann noch einmal.'; if (b) b.disabled = false } }
}
async function foCam() {
  open('Essen fotografieren', `<video id="cam" playsinline muted style="aspect-ratio:1"></video><p class="mut sm" id="fm0" style="margin:10px 0">Nur den Teller ins Bild, von schräg oben und bei gutem Licht.</p><button class="btn" id="fob" data-a="foShot" disabled>Foto machen</button><label class="btn s" style="margin-top:8px">Foto auswählen<input type="file" accept="image/*" data-i="foF" hidden></label>`, { off: camOff });
  const me = sheets[sheets.length - 1]; kiLoad().catch(() => {});
  try {
    const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }), v = $('#cam');
    if (!v || sheets[sheets.length - 1] !== me) { st.getTracks().forEach(t => t.stop()); return } cam = st; v.srcObject = st; await v.play(); if ($('#fob')) $('#fob').disabled = false;
  } catch (e) { if (sheets[sheets.length - 1] === me && $('#fm0')) $('#fm0').textContent = 'Die Kamera ist nicht verfügbar. Du kannst ein Foto auswählen.' }
}
Object.assign(A, {
  foto: async () => {
    if (KIOFF) return toast('Die Foto-Erkennung geht nur in der App.');
    if (FO && sheets.length && sheets[sheets.length - 1].title === 'Was ist auf dem Teller?') close();
    if (await kiHas()) return foCam();
    open('Essen erkennen', `<p style="margin-bottom:12px">Fotografiere dein Essen, und JustFood schlägt passende Gerichte vor. Danach wählst du nur noch die Portion.</p><div class="note">Dafür lädt JustFood einmal ${KIMB} MB, am besten im WLAN. Danach geht es auch ohne Internet. Deine Fotos bleiben auf diesem Gerät.</div><div id="kp" hidden>${bar(0, 1, 'var(--leaf)')}<p class="mut sm" id="kt" role="status" style="margin:8px 0 12px"></p></div><button class="btn" id="kb" data-a="kiGet">Jetzt laden (${KIMB} MB)</button>`);
  },
  kiGet: async () => {
    const b = $('#kb'), me = sheets[sheets.length - 1]; b.disabled = true; b.textContent = 'Wird geladen …'; $('#kp').hidden = false; let d = 0;
    try { await kiLoad(n => { d += n; const p = Math.min(1, d / (KIMB * 1e6)), i = $('#kp i'); if (i) { i.style.width = p * 100 + '%'; $('#kt').textContent = p < .995 ? `${Math.round(d / 1e6)} von ${KIMB} MB` : 'Gleich fertig …' } }); if (sheets[sheets.length - 1] === me) { close(); foCam() } }
    catch (e) { console.warn('KI', e); if ($('#kb')) { $('#kb').disabled = false; $('#kb').textContent = 'Noch einmal versuchen'; $('#kt').textContent = navigator.onLine === false ? 'Du bist offline.' : 'Das Laden hat nicht geklappt. Prüfe deine Verbindung und den freien Speicher.' } }
  },
  foShot: () => { const v = $('#cam'); if (!v || !v.videoWidth) return; const s = Math.min(v.videoWidth, v.videoHeight), c = document.createElement('canvas'); c.width = c.height = s; c.getContext('2d').drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, s, s); v.pause(); foUse(c, s, s).then(() => { const q = $('#cam'); if (q && cam) q.play().catch(() => {}) }) },
  foT: id => { if (FO.s[id] != null) delete FO.s[id]; else { const f = food(id); FO.s[id] = f.por[0] ? f.por[0][1] : 100 } drawSheet(true) },
  foP: v => { const [id, g] = v.split('|'); FO.s[id] = +g; drawSheet(true) },
  foAll: () => { FO.all = true; drawSheet(true) },
  foSearch: () => { close(); if (!sheets.length) openAdd(mealSel); const q = $('#fq'); if (q) q.focus() },
  foSave: () => { const l = Object.entries(FO.s).filter(q => q[1] > 0); if (!l.length) return toast('Bitte gib eine Menge ein.'); for (const [id, g] of l) { const f = food(id); put(cur, mealSel, f.n, fmt(g) + (f.liq ? ' ml' : ' g'), mul(f.k, g / 100), { fid: id, a: g, u: -1, g }) } FO = null; close(true); upd(); toast(l.length > 1 ? l.length + ' Einträge gespeichert' : 'Eingetragen') }
});
Object.assign(I, {
  foG: (v, el) => { const id = el.dataset.id, g = clamp(num(v), 0, 5000); FO.s[id] = g; $('#fk-' + id).textContent = fmt(food(id).k[0] * g / 100) + ' kcal'; $('#fs').innerHTML = nutBox(foSum()); el.closest('.fp').querySelectorAll('button').forEach(b => b.classList.toggle('on', Math.abs(+b.dataset.v.split('|')[1] - g) < .01)) },
  foF: async (v, el) => { const f = el.files[0]; if (!f) return; const u = URL.createObjectURL(f), i = new Image(); try { i.src = u; await i.decode() } catch (e) { URL.revokeObjectURL(u); return toast('Dieses Bild lässt sich nicht öffnen.') } await foUse(i, i.naturalWidth, i.naturalHeight); URL.revokeObjectURL(u) }
});
if (!NAT && window.caches) caches.keys().then(k => k.filter(n => n.startsWith('jfki-') && n !== KIC).forEach(n => caches.delete(n))).catch(() => {});
