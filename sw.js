// Site dosyaları ilk açılışta cihaza kaydedilir. Ayrıntılı harita karolarından yalnızca gezilenler saklanır.
// Dosya değişince SURUM'u artır.
const SURUM = 'rehber-16', KARO = 'karo-2', ENCOK = 700, TAZE = 30 * 864e5;
const DOSYA = ['./', 'index.html', 'stil.css', 'uygulama.js', 'erisim.js', 'dil.js', 'cevrimdisi.js', 'rota.js', 'manifest.webmanifest', 'simge.svg', 'simge-192.png', 'simge-512.png',
  'lib/leaflet.js', 'lib/leaflet.css', 'data/yerler.js', 'data/ingilizce.js', 'data/yol.js', 'data/altlik.js',
  'fonts/baloo2-latin.woff2', 'fonts/baloo2-latin-ext.woff2', 'fonts/nunito-latin.woff2', 'fonts/nunito-latin-ext.woff2'];
addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYA.map(d => new Request(d, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => /^(rehber|karo)-/.test(k) && k !== SURUM && k !== KARO).map(k => caches.delete(k)))).then(() => clients.claim())));
let sayac = 0;
async function karo(q) {
  const c = await caches.open(KARO), u = new URL(q.url), m = /\/(\d+\/\d+\/\d+)\.pbf$/.exec(u.pathname);
  // Adresteki sürüm haftalık değişir; karo sürümden bağımsız saklanır ki internetsiz de bulunsun.
  const ad = u.origin + (m ? '/karo/' + m[1] : u.pathname), v = await c.match(ad);
  if (m && v && Date.now() - Date.parse(v.headers.get('date') || 0) < TAZE) return v;
  try {
    const y = await fetch(q);
    if (y.ok) { await c.put(ad, y.clone()); if (++sayac % 40 === 0) { const k = await c.keys(); await Promise.all(k.slice(0, Math.max(0, k.length - ENCOK)).map(x => c.delete(x))); } }
    return y.ok || !v ? y : v;
  } catch (h) { if (v) return v; throw h; }
}
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.hostname === 'tiles.openfreemap.org') return e.respondWith(karo(e.request));
  if (u.origin !== location.origin) return;
  // Önce kayıtlı kopya; yoksa ağ.
  e.respondWith(caches.open(SURUM).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
