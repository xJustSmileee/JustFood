/* ---------- Updates der Android-App (die iPhone-Version aktualisiert sich selbst, siehe pwa.js) ---------- */
const UPN = NAT && NAT.updateCheck ? NAT : null, UPD = { s: '', v: '', mb: 0, neu: '', mobil: false, p: 0, hand: false, weg: false };
const upFound = () => !!UPD.v && !UPD.weg;
const upCard = () => UPN && upFound() ? `<div class="note row upc"><span class="g"><b>JustFood ${esc(UPD.v)} ist da</b></span>${lnk('Später', 'upLater')}${lnk('Ansehen', 'upOpen')}</div>` : '';
const upRow = () => UPN ? row('Nach Updates suchen', UPD.v ? 'JustFood ' + esc(UPD.v) + ' ist da' : 'Neue Versionen kommen von GitHub', 'upFind') : '';
function upBody() {
  const x = UPD, size = `${fmt(x.mb)} MB`;
  if (x.s === 'suchen') return '<p class="mut" role="status">Suche nach einer neuen Version …</p>';
  if (x.s === 'offline') return '<p class="mut" style="margin-bottom:16px">Die Suche hat nicht geklappt. Bitte prüfe deine Internetverbindung.</p>' + btn('Noch einmal suchen', 'upFind', 'neu');
  if (!x.v) return '<p class="mut">Du hast schon die neueste Version.</p>';
  if (x.s === 'laden') return `<p class="b num" role="status" id="upp" style="margin-bottom:10px">${x.p} % von ${size} geladen</p>${bar(x.p, 100, 'var(--leaf)')}<p class="mut" style="margin-top:14px">Lass JustFood so lange offen.</p>`;
  if (x.s === 'installieren') return '<p class="b" role="status">Fertig geladen</p><p class="mut" style="margin:8px 0 16px">Gleich fragt Android nach. Tippe dort auf „Aktualisieren“. JustFood schließt sich dabei, danach öffnest du es einfach wieder.</p>' + btn('Noch einmal fragen', 'upGet', '', 's');
  if (x.s === 'erlaubnis') return '<p style="margin-bottom:16px">Android braucht einmalig deine Erlaubnis. Schalte auf der nächsten Seite den Schalter für JustFood ein und geh dann zurück.</p>' + btn('Einstellung öffnen', 'upAllow') + '<div style="height:8px"></div>' + btn('Erledigt, weiter', 'upGet', '', 's');
  return (x.s === 'fehler' ? '<p class="note">Das Update hat nicht geklappt. Deine Daten sind unverändert.</p>' : x.s === 'abbruch' ? '<p class="note">Das Update wurde abgebrochen.</p>' : '') +
    `<h3>JustFood ${esc(x.v)}</h3>${x.neu ? `<p style="margin:8px 0">${esc(x.neu)}</p>` : ''}<p class="mut" style="margin:8px 0 16px">${size}. ${x.mobil ? 'Du bist gerade nicht im WLAN, der Download verbraucht mobile Daten.' : 'Deine Einträge bleiben erhalten.'}</p>` + btn(x.s === 'fehler' ? 'Noch einmal versuchen' : 'Jetzt aktualisieren', 'upGet');
}
const upSheet = () => sheets.find(s => s.up), upShow = () => { if (!upSheet()) open('Update', upBody, { up: 1 }) };
const upDraw = () => { if (sheets.length && sheets[sheets.length - 1].up) drawSheet(true) };
window.justfoodUpdate = o => {
  if (o.s === 'da') Object.assign(UPD, { v: o.v, mb: o.mb, neu: o.neu, mobil: o.mobil });
  if (o.s === 'aktuell') UPD.v = '';
  if (o.s === 'laden') { const run = UPD.s === 'laden'; UPD.p = o.p; UPD.s = 'laden'; const e = $('#upp'); if (run && e) { e.textContent = `${o.p} % von ${fmt(UPD.mb)} MB geladen`; const b = $('.sheet .bar i'); if (b) b.style.width = o.p + '%'; return } }
  UPD.s = o.s; if (o.s === 'da' && !sheets.length) render(); upDraw();
};
// Diese Datei steht vor app.js, deshalb erst nach dem Start verbinden
setTimeout(() => {
Object.assign(A, {
  upFind: () => { if (UPD.s === 'laden') return upShow(); UPD.s = 'suchen'; upShow(); upDraw(); UPN.updateCheck() },
  upOpen: () => { upShow() }, upLater: () => { UPD.weg = true; render() },
  upGet: () => { if (!UPN.updateAllowed()) { UPD.s = 'erlaubnis'; return upDraw() } UPD.p = 0; UPD.s = 'laden'; upDraw(); UPN.updateGet() },
  upAllow: () => UPN.updateAllow()
});
if (UPN) { setTimeout(() => UPN.updateCheck(), 2500); let last = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last > 6 * 36e5 && !sheets.length) { last = Date.now(); UPN.updateCheck() } }) }
});
