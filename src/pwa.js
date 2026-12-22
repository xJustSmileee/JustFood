/* Web-App: offline starten und Updates selbst laden */
if ('serviceWorker' in navigator && !NAT) {
  const had = !!navigator.serviceWorker.controller; let fresh_ = false, last = 0;
  const swap = () => { if (fresh_ && !sheets.length && S.p) { fresh_ = false; try { sessionStorage.setItem('jf-neu', '1') } catch (e) {} location.reload() } };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { fresh_ = true; swap() } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    const look = () => { if (document.visibilityState === 'visible' && Date.now() - last > 60000) { last = Date.now(); r.update().catch(() => {}) } };
    document.addEventListener('visibilitychange', () => { look(); swap() }); setInterval(() => { look(); swap() }, 1800000); look();
  }).catch(() => {});
  document.addEventListener('click', () => setTimeout(swap, 400));
  try { if (sessionStorage.getItem('jf-neu')) { sessionStorage.removeItem('jf-neu'); toast('JustFood wurde aktualisiert.') } } catch (e) {}
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
