// Türkçe / İngilizce. Site Türkçe çizilir; İngilizce seçiliyken ekrana gelen her metin sözlükten çevrilir.
// translate="no" olan bölümler (sokak adları, Türkçe ad) çevrilmez, kullanıcının notlarına dokunulmaz.
(function () {
  'use strict';
  const DEPO = 'izmir-rehber-dil-v1', KOK = document.documentElement, dinle = [];
  let en = false; try { en = localStorage.getItem(DEPO) === 'en'; } catch { /* varsayılan Türkçe */ }
  const S = new Map(Object.entries(window.EN.SOZ)), Y = window.EN.YER;
  // İl değişince o ilin İngilizce adları sözlüğe eklenir.
  function yerler(l) { for (const p of l) { const e = Y[p.id]; if (e) { if (e[0]) S.set(p.n, e[0]); if (e[1] && p.d) S.set(p.d, e[1]); } else if (p.en && !S.has(p.n)) S.set(p.n, p.en); } }

  // saatler: "Pzt–Cum 09.00–17.00, Cmt–Paz kapalı" gibi kalıplar
  const ZAMAN = { 'Her gün': 'Every day', Pazartesi: 'Monday', Salı: 'Tuesday', Çarşamba: 'Wednesday', Perşembe: 'Thursday', Cumartesi: 'Saturday', Cuma: 'Friday', Pazar: 'Sunday', Pzt: 'Mon', Sal: 'Tue', Çar: 'Wed', Per: 'Thu', Cum: 'Fri', Cmt: 'Sat', Paz: 'Sun', 'Açık – saat yayımlanmamış': 'open – hours not published', kapalı: 'closed', '24 saat': '24 hours', gişe: 'ticket desk', 'Yamaç Evler': 'Terrace Houses', 'St. Jean': 'St John\'s', kale: 'castle', MEB: 'Ministry of Education', 'kendi sitesinde hafta içi': 'its own site says weekdays' };
  const ZK = Object.keys(ZAMAN).sort((a, b) => b.length - a.length), ZR = new RegExp(ZK.join('|'), 'g'), ZT = new RegExp(`^(?:${ZK.join('|')}|[\\d\\s.,:;–/()-])+$`);
  for (const g of ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']) S.set(g, ZAMAN[g]);
  const BOS = { 'kampüs noktası': 'campus places', 'gezi ve lezzet durağı': 'sights and food stops', 'kütüphane ve kafe': 'libraries and cafés', eczane: 'pharmacies', 'hastane ve sağlık merkezi': 'hospitals and health centres', 'market, banka ve ATM': 'shops, banks and ATMs' };
  const KALIP = [
    [/^([\d.,]+) (kampüs noktası|gezi ve lezzet durağı|kütüphane ve kafe|eczane|hastane ve sağlık merkezi|market, banka ve ATM)$/, (_, n, t) => n === '1' ? '1 place' : `${n} ${BOS[t]}`],
    [/^(\d+) üniversite kampüsü, ([\d.,]+) yer$/, (_, u, n) => `${u} university campus${u === '1' ? '' : 'es'}, ${n} places`], [/^([\d.,]+) yer$/, '$1 places'], [/^(\d+) notun var$/, 'you have $1 notes'],
    [/^(\S+) rehberi açıldı\.$/, 'Now showing $1.'], [/^(\S+) ilindesin, (\S+) rehberini açtım\.$/, 'You are in $1, so I opened its guide.'], [/^(\S+) ilinin verisi bu cihazda yok\. İnternete bağlanınca açılır\.$/, 'The data for $1 is not on this device yet. Connect to the internet to open it.'], [/^İl değiştir, şu an (.+)$/, 'Change province, now $1'],
    [/^Bu noktada (\d+) yer var$/, '$1 places at this point'],
    [/^(.+) ve aynı noktadaki (\d+) yer$/, (_, a, n) => `${c(a)} and ${n} more at the same point`],
    [/^([\d.,]+) yeri göster$/, (_, n) => `Show ${n} place${n === '1' ? '' : 's'}`], [/^en çok (.+)$/, 'up to $1'], [/^(.+) uzakta$/, '$1 away'],
    [/^(\d) yıldız: (.+)$/, (_, n, t) => `${n} star${n > 1 ? 's' : ''}: ${c(t)}`], [/^Puanın (\d)$/, 'Your rating: $1'],
    [/^Alternatif (\d)$/, 'Alternative $1'], [/^(.+?), (.+) üzerinden$/, '$1 via $2'], [/^Dönel kavşaktan (\d+)\. çıkışı kullan$/, 'At the roundabout take exit $1'],
    [/^(\d+) kayıt defterine eklendi\.$/, '$1 entries added to your notebook.'],
    [/^(\d{1,2})\.(\d{2})'\S+ kadar$/, 'until $1:$2'],
    [/^T\.C\. vatandaşı: Müzekart; yabancı: (\d+) €$/, 'Turkish citizens: Müzekart; foreign visitors: €$1'],
    [/^(?:(?:\d \S+ ?)?.*(?:seçkisinde|yıldız|Gourmand).*)$/, m => m.replace(/(\d{4}) seçkisinde/g, '$1 selection').replace(/yeşil yıldız/g, 'Green Star').replace(/2 Michelin yıldızı/, '2 Michelin stars').replace(/(\d) yıldız/g, '$1 star')],
    [/^(.+) (\d+)$/, (m, a, n) => S.has(a) ? `${S.get(a)} ${n}` : m]
  ];
  function cekirdek(s) {
    if (S.has(s)) return S.get(s);
    if (/\d|kapalı/.test(s) && ZT.test(s)) return s.replace(/(\d{1,2})\.(\d{2})/g, '$1:$2').replace(ZR, m => ZAMAN[m]);
    for (const [k, y] of KALIP) if (k.test(s)) { const r = s.replace(k, y); if (r !== s) return r; }
    if (s.includes(', ')) { const p = s.split(', '); if (S.has(p[0])) return p.map(cekirdek).join(', '); }
    const cumle = s.split(/(?<=[.!?])\s+/); if (cumle.length > 1 && cumle.some(x => S.has(x))) return cumle.map(x => S.get(x) ?? x).join(' ');
    return s;
  }
  // Baştaki ve sondaki boşluk/noktalama korunur.
  function c(s) {
    if (!en || !s) return s; if (S.has(s)) return S.get(s);
    const m = /^([\s,.]*)([\s\S]*?)([\s,:]*)$/.exec(s); if (!m[2]) return s;
    return m[1] + cekirdek(m[2]) + m[3];
  }

  /* ekrandaki metinler */
  const OZ = ['aria-label', 'placeholder', 'title', 'alt'], asil = new WeakMap(), yasak = e => e?.closest?.('[translate=no],textarea,script,style');
  function metin(n) {
    if (yasak(n.parentElement)) return; const k = asil.get(n);
    const tr = k && k.en === n.data ? k.tr : n.data, y = c(tr); if (y !== n.data) { n.data = y; } if (y !== tr) asil.set(n, { tr, en: y });
  }
  function ozellik(e, a) {
    const v = e.getAttribute(a); if (!v || e.closest('[translate=no]')) return; let k = asil.get(e); const o = k?.[a], tr = o && o.en === v ? o.tr : v, y = c(tr);
    if (y !== v) e.setAttribute(a, y); if (y !== tr) { if (!k) asil.set(e, k = {}); k[a] = { tr, en: y }; }
  }
  function gez(kok) {
    if (kok.nodeType === 3) return metin(kok); if (kok.nodeType !== 1) return;
    const g = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT); while (g.nextNode()) metin(g.currentNode);
    for (const a of OZ) { if (kok.hasAttribute(a)) ozellik(kok, a); kok.querySelectorAll(`[${a}]`).forEach(e => ozellik(e, a)); }
  }
  const goz = new MutationObserver(l => {
    if (!en) return;
    for (const m of l) { if (m.type === 'childList') m.addedNodes.forEach(gez); else if (m.type === 'characterData') metin(m.target); else ozellik(m.target, m.attributeName); }
    goz.takeRecords(); // kendi değişikliklerimiz yeniden işlenmesin
  });
  function uygula() { KOK.lang = en ? 'en' : 'tr'; gez(document.body); document.title = c('Türkiye Öğrenci Rehberi'); goz.takeRecords(); dugme(); }
  function dugme() { const b = document.getElementById('dil'); if (b) { b.textContent = en ? 'TR' : 'EN'; b.lang = en ? 'tr' : 'en'; b.setAttribute('aria-label', en ? 'Türkçeye geç' : 'Switch to English'); b.title = en ? 'Türkçe' : 'English'; } }
  window.Dil = { yerler,
    get en() { return en; }, get yerel() { return en ? 'en-GB' : 'tr'; }, c,
    ara: p => [Y[p.id]?.[0], p.en, S.get(p.c), ...(p.r || []).map(r => S.get(r[1]))].filter(Boolean).join(' '),
    degisince: f => dinle.push(f)
  };
  goz.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: OZ });
  document.getElementById('dil').onclick = () => { en = !en; try { localStorage.setItem(DEPO, en ? 'en' : 'tr'); } catch { /* yalnızca bu oturum */ } uygula(); dinle.forEach(f => f()); };
  uygula();
})();
