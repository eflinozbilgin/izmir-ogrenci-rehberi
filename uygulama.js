(function () {
  'use strict';
  const $ = s => document.getElementById(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const kucuk = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IK = {
    kampus: '<path d="m12 5 10 4.500-10 4.500L2 9.500Z"/><path d="M6 12v4.500c3.500 2.500 8.500 2.500 12 0V12"/>',
    gezi: '<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5Z"/>',
    kafe: '<path d="M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5Z"/><path d="M17 10.500h1.500a2.500 2.500 0 0 1 0 5H17M9 3v3M13 3v3"/>',
    eczane: '<g transform="rotate(45 12 12)"><path class="hap1" d="M7.200 12V6.800a4.800 4.800 0 0 1 9.600 0V12Z"/><path class="hap2" d="M7.200 12v5.200a4.800 4.800 0 0 0 9.600 0V12Z"/></g>',
    hastane: '<path d="M9.500 4h5v5.500H20v5h-5.500V20h-5v-5.500H4v-5h5.500Z"/>',
    para: '<rect x="3" y="6" width="18" height="12" rx="2.500"/><circle cx="12" cy="12" r="2.500"/><path d="M6.500 9.500v5M17.500 9.500v5"/>', ucak: '<path d="M12 3c1.200 0 1.800 1.200 1.800 3v3.500L21 14v2l-7.200-2v4l2.200 1.500V21l-4-1-4 1v-1.500L10.200 18v-4L3 16v-2l7.200-4.500V6c0-1.800.6-3 1.800-3Z"/>', gemi: '<path d="M4 14h16l-2.500 5h-11ZM7 14V9h10v5M12 9V5M3 21.500c2 0 2-1 4.500-1s2.500 1 4.500 1 2-1 4.500-1 2.500 1 4.500 1"/>',
    kitap: '<path d="M12 6.500C9.500 4.500 6 4.500 3 5.500v13c3-1 6.500-1 9 1 2.500-2 6-2 9-1v-13c-3-1-6.500-1-9 1Zm0 0v13"/>',
    catal: '<path d="M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 3v18M17 21v-7h-2V8c0-3 1-5 2-5Z"/>',
    yatak: '<path d="M3 5v14M3 16h18v3M21 16v-2a4 4 0 0 0-4-4h-6v6"/><circle cx="7" cy="12" r="2"/>',
    sepet: '<path d="M5 9h14l-1.500 10h-11ZM9 9l1.500-5M15 9l-1.500-5"/>', top: '<circle cx="12" cy="12" r="9"/><path d="M3.500 9.500c5 1.500 12 1.500 17 0M12 3c-3 5-3 13 0 18M12 3c3 5 3 13 0 18"/>',
    wifi: '<path d="M3 9.500a13 13 0 0 1 18 0M6.500 13a8 8 0 0 1 11 0M12 18h.01"/>', bina: '<path d="M5 21V4h10v17M15 10h4v11M3 21h18M9 8h2M9 12h2M9 16h2"/>', nota: '<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
    ses: '<path d="M4 10v4h4l5 4V6L8 10ZM16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',
    geri: '<path d="m14 6-6 6 6 6"/>', rota: '<circle cx="6" cy="19" r="2.500"/><circle cx="18" cy="5" r="2.500"/><path d="M8.500 19H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h6.500"/>',
    tel: '<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z"/>',
    yildiz: '<path d="m12 3 2.700 5.700 6.200.8-4.500 4.300 1.100 6.200L12 17l-5.500 3 1.100-6.200L3.100 9.500l6.200-.8Z"/>',
    kilit: '<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    car: '<path d="M4 16v-4l2-6h12l2 6v4ZM4 12h16M6 16v2.500M18 16v2.500"/>', bike: '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="m6 16 4-8h5l3 8M10 8l3 8H6M14 5h2"/>',
    foot: '<circle cx="13" cy="4" r="1.800"/><path d="m8 21 3-6-1.500-3 1-4.500h3l2 3.500 3 1M11 15l4 2 1 4M8 12l2.500-4.500"/>', bus: '<rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16M8 17v3M16 17v3M8 14h.01M16 14h.01"/>'
  };
  const SEKME = {
    kampus: { kisa: 'Kampüs', ad: 'Kampüs Rehberi', ara: 'Üniversite, yurt, otogar…', bos: 'kampüs noktası' },
    gezi: { kisa: 'Gezi', ad: 'Gezi Rehberi', ara: 'Müze, kale, plaj, lokanta…', bos: 'gezi ve lezzet durağı' },
    kafe: { kisa: 'Kütüphane & Kafe', ad: 'Kütüphane & Kafe', ara: 'Kafe veya kütüphane ara', bos: 'kütüphane ve kafe' },
    eczane: { kisa: 'Eczane', ad: 'Eczaneler', ara: 'Eczane veya ilçe ara', bos: 'eczane' },
    hastane: { kisa: 'Hastane', ad: 'Hastaneler', ara: 'Hastane veya ilçe ara', bos: 'hastane ve sağlık merkezi' },
    gunluk: { kisa: 'Market & ATM', ad: 'Market & ATM', ara: 'Market, banka, ATM…', bos: 'market, banka ve ATM' }
  };
  IK.gunluk = IK.sepet;
  const TURIK = { 'Üniversite kampüsü': 'kampus', 'Fakülte ve yüksekokul': 'bina', 'Öğrenci yurdu': 'yatak', 'Otogar': 'bus', 'Otobüs aktarma': 'bus', 'Metro ve hafif raylı': 'bus', 'Tren istasyonu': 'bus', 'Tramvay durağı': 'bus', 'İskele': 'gemi', 'Havalimanı': 'ucak', 'Banka': 'para', 'ATM': 'para', 'Yemek': 'catal', 'Yeme-içme bölgesi': 'catal', 'Lokanta': 'catal', 'Ulaşım': 'bus', 'Raylı sistem ve aktarma': 'bus', 'Kampüs girişi ve ring': 'bus', 'Barınma': 'yatak', 'KYK yurdu': 'yatak', 'Günlük ihtiyaç': 'sepet', 'Spor': 'top', 'Ücretsiz Wi-Fi': 'wifi', 'Binalar': 'bina', 'Kültür ve sosyal yaşam': 'nota', 'Sağlık ve destek': 'hastane', 'BİSİM istasyonu': 'bike', 'Kütüphane ve çalışma': 'kitap' };
  const simgeYolu = p => IK[TURIK[p.c] || (/kütüphane/i.test(p.c) ? 'kitap' : p.s)], simge = p => svg(simgeYolu(p));
  const NOTLU = s => s === 'kafe' || s === 'gezi';
  const ILLER = window.ILLER, ILK = new Map(ILLER.map(i => [i.k, i])), VERI = 'veri-2'; // VERI, sw.js'tekiyle aynı olmalı
  let il = null, Y = [], ID = new Map();
  const aranan = p => p.z ||= kucuk([p.n, p.c, p.i, p.a, ...(p.r || []).map(r => r[1]), Dil.ara(p)].join(' '));
  // OpenStreetMap çalışma saatini ("Mo-Fr 09:00-17:00; Sa 10:00-14:00") yedi güne açar; çözemezse null.
  const GK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  function saatCoz(s) {
    if (/^24\/7$/.test(s.trim())) return Array(7).fill('00.00–24.00');
    const h = Array(7).fill('Kapalı');
    for (const p of s.split(';').map(x => x.trim()).filter(Boolean)) {
      if (/^(PH|SH)\b/.test(p)) continue;
      const m = /^((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:\s*[-,]\s*(?:Mo|Tu|We|Th|Fr|Sa|Su|PH))*)?\s*:?\s*(off|closed|\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}(?:\s*,\s*\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2})*)$/.exec(p); if (!m) return null;
      const g = new Set();
      if (!m[1]) for (let i = 0; i < 7; i++) g.add(i); else for (const a of m[1].split(',')) { const [b, c] = a.trim().split(/\s*-\s*/).map(x => GK.indexOf(x)); if (b < 0) continue; for (let i = b, n = 0; n < 7; i = (i + 1) % 7, n++) { g.add(i); if (c === undefined || i === c) break; } }
      const v = /^\d/.test(m[2]) ? m[2].replace(/\s/g, '').replace(/:/g, '.').replace(/-/g, '–').replace(/,/g, ', ') : 'Kapalı'; for (const i of g) h[i] = v;
    }
    return h.some(x => x !== 'Kapalı') ? h : null;
  }
  function hazirla(l) {
    for (const p of l) {
      if (p.o) { p.id = 'OSM-' + p.o; p.k = 'OpenStreetMap'; p.u = `https://www.openstreetmap.org/${{ n: 'node', w: 'way', r: 'relation' }[p.o[0]]}/${p.o.slice(1)}`; }
      else if (!p.g) p.g = p.id === 'KMP-001' ? 11 : p.c === 'Üniversite kampüsü' ? 10 : 9; // elle hazırlanan İzmir kayıtları önde
      // Eczane ve hastanede nöbet ve acil olabildiği için "açık/kapalı" denmez, saat yazıyla gösterilir.
      if (p.oh) { const h = p.s === 'eczane' || p.s === 'hastane' ? null : saatCoz(p.oh); if (h) p.h = h; else (p.r ||= []).push(['Saatler', p.oh]); }
    }
    return l;
  }

  /* ---- yalnızca bu cihazda duran bilgiler ---- */
  const cerceve = window.self !== window.top;
  const DEPO = 'izmir-rehber-defter-v1'; let depoVar = true, defter = {};
  const gecerli = k => { const o = {}; if (k && typeof k === 'object') for (const [i, v] of Object.entries(k)) { if (i.length > 60 || !v) continue; const p = Math.round(+v.p) || 0, n = typeof v.n === 'string' ? v.n.slice(0, 4000) : ''; if (p >= 1 && p <= 5 || n) o[i] = { p: p >= 1 && p <= 5 ? p : 0, n, t: +v.t || Date.now(), il: ILK.has(v.il) ? v.il : '35' }; } return o; };
  try { defter = gecerli(JSON.parse(localStorage.getItem(DEPO) || '{}')); } catch { depoVar = false; }
  function defterYaz(id, d) {
    const y = { p: 0, n: '', ...defter[id], ...d, t: Date.now(), il };
    if (!y.p && !y.n.trim()) delete defter[id]; else defter[id] = y;
    try { localStorage.setItem(DEPO, JSON.stringify(defter)); navigator.storage?.persist?.().catch(() => {}); return true; } catch { return false; }
  }

  /* ---- durum ---- */
  const bosF = () => ({ kat: new Set(), ilce: '', acik: false, wifi: false, michelin: false, acil: false, erisim: false, puanli: false, notlu: false, km: 0, sira: '' });
  const F = Object.fromEntries(Object.keys(SEKME).map(s => [s, bosF()]));
  let sekme = 'kampus', ara = '', grup = null, konum = null, secili = null, gorunum = 'gListe', gosterilen = 40, sonuc = [];
  const mobil = matchMedia('(max-width:820px) and (min-height:481px),(max-width:560px)');

  const uzak = p => konum ? Rota.metre([konum.y, konum.x], [p.y, p.x]) : null;
  const km = m => m < 950 ? Math.max(10, Math.round(m / 10) * 10) + ' m' : (m / 1000).toLocaleString(Dil.yerel, { maximumFractionDigits: m < 10000 ? 1 : 0 }) + ' km';
  const sure = s => { const d = Math.max(1, Math.round(s / 60)); const [sa, dk] = Dil.en ? [' h', ' min'] : [' sa', ' dk']; return d < 60 ? d + dk : Math.floor(d / 60) + sa + (d % 60 ? ' ' + d % 60 + dk : ''); };
  const GUN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  const araliklar = s => [...(s || '').matchAll(/(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})/g)].map(m => { const a = +m[1] * 60 + +m[2]; let b = +m[3] * 60 + +m[4]; if (b <= a) b += 1440; return [a, b]; });
  function acikMi(p) { // true / false / null (bilinmiyor)
    if (!p.h) return null;
    const d = new Date(), g = (d.getDay() + 6) % 7, m = d.getHours() * 60 + d.getMinutes();
    if (araliklar(p.h[(g + 6) % 7]).some(([, b]) => b > 1440 && m < b - 1440)) return true;
    const l = araliklar(p.h[g]); if (l.length) return l.some(([a, b]) => m >= a && m < b);
    return /^kapalı/i.test(p.h[g]) ? false : null;
  }

  const adi = p => Dil.en ? (p.ing ||= Dil.c(p.n)) : p.n;
  const HAFTA = { Mo: ['Pzt', 'Mon'], Tu: ['Sal', 'Tue'], We: ['Çar', 'Wed'], Th: ['Per', 'Thu'], Fr: ['Cum', 'Fri'], Sa: ['Cmt', 'Sat'], Su: ['Paz', 'Sun'] };
  function suz(f = F[sekme]) {
    const q = kucuk(ara.trim()).split(/\s+/).filter(Boolean);
    const l = Y.filter(p => p.s === sekme && (!grup || grup.has(p.id)) && q.every(k => aranan(p).includes(k)) && (!f.kat.size || f.kat.has(p.c)) && (!f.ilce || p.i === f.ilce) && (!f.acik || acikMi(p) === true) && (!f.wifi || p.w) && (!f.michelin || p.m) && (!f.acil || p.ac) && (!f.erisim || p.er) && (!f.puanli || defter[p.id]?.p) && (!f.notlu || defter[p.id]?.n) && (!f.km || !konum || uzak(p) <= f.km * 1000));
    const s = f.sira || (konum ? 'yakin' : 'one'), sirala = new Intl.Collator(Dil.yerel).compare, ad = (a, b) => sirala(adi(a), adi(b));
    if (s === 'yakin' && konum) { const u = new Map(l.map(p => [p, uzak(p)])); l.sort((a, b) => u.get(a) - u.get(b)); }
    else if (s === 'puan') l.sort((a, b) => (defter[b.id]?.p || 0) - (defter[a.id]?.p || 0) || ad(a, b));
    else if (s === 'ad') l.sort(ad); else l.sort((a, b) => (b.g || 0) - (a.g || 0) || ad(a, b));
    return l;
  }
  const filtreSayisi = f => f.kat.size + ['ilce', 'acik', 'wifi', 'michelin', 'acil', 'erisim', 'puanli', 'notlu'].filter(k => f[k]).length + (f.km && konum ? 1 : 0);

  /* ---- harita ---- */
  const harita = L.map('harita', { zoomControl: false, minZoom: 5, maxZoom: 19, maxBounds: [[22, 20], [45, 50]] }).setView([39, 35.2], 6);
  harita.attributionControl.setPrefix(false);
  L.control.zoom({ position: 'bottomright', zoomInTitle: 'Yaklaş', zoomOutTitle: 'Uzaklaş' }).addTo(harita);
  harita.createPane('cevrimdisi').style.zIndex = 150;
  const altlik = new Cevrimdisi.Katman().addTo(harita);
  const isaretler = L.layerGroup().addTo(harita), rotaKat = L.layerGroup().addTo(harita), benKat = L.layerGroup().addTo(harita);
  // Uzaktan bakınca il sınırları görünür; bir ile dokununca o ilin rehberi açılır.
  harita.createPane('iller').style.zIndex = 380;
  const ilKat = L.layerGroup(), ilCizer = L.svg({ pane: 'iller', padding: 0.2 }), ilYol = new Map();
  for (const i of ILLER) { i.w = i.g.map(Cevrimdisi.coz); const y = L.polygon(i.w.map(h => [h]), { renderer: ilCizer, pane: 'iller', interactive: false, weight: 1.5, fillOpacity: 0 }).addTo(ilKat); ilYol.set(i.k, y); }
  function ilCiz() { const g = harita.getZoom() < 9; if (g !== harita.hasLayer(ilKat)) g ? ilKat.addTo(harita) : ilKat.remove(); if (g) for (const [k, y] of ilYol) { const b = k === il; y.setStyle({ color: b ? Erisim.renk('yazi') : '#B08968', weight: b ? 3 : 1.5, fillColor: Erisim.renk('gok'), fillOpacity: b ? 0.25 : 0 }); if (b) y.bringToFront(); } }
  function ilBul(y, x) { // noktanın ili; kıyıda sadeleşme payı için en yakın sınıra bakılır
    const ic = h => { let v = false; for (let i = 0, j = h.length - 1; i < h.length; j = i++) if (h[i][0] > y !== h[j][0] > y && x < (h[j][1] - h[i][1]) * (y - h[i][0]) / (h[j][0] - h[i][0]) + h[i][1]) v = !v; return v; };
    const t = ILLER.find(i => y >= i.b[0] && y <= i.b[2] && x >= i.b[1] && x <= i.b[3] && i.w.some(ic)); if (t) return t;
    let en = null, d = 8000; for (const i of ILLER) for (const h of i.w) for (const p of h) { const m = Rota.metre(p, [y, x]); if (m < d) { d = m; en = i; } } return en;
  }
  // Yer olan noktada simgeli iğne, sıkışık yerde küçük nokta. Yaklaştıkça noktalar iğneye döner.
  harita.createPane('noktalar').style.zIndex = 390;
  const noktaCizer = L.canvas({ pane: 'noktalar', tolerance: 9, padding: 0.3 });
  const yerAnahtari = p => p.y.toFixed(5) + ',' + p.x.toFixed(5);
  function igne(p, sec, yigin) {
    const o = Erisim.buyuk ? 1.35 : 1, w = Math.round(36 * o), h = Math.round(47 * o), damla = 'M18 45C15 40 3 28.500 3 17.500a15 15 0 0 1 30 0C33 28.500 21 40 18 45Z';
    return L.divIcon({ className: '', iconSize: [w, h], iconAnchor: [w / 2, h - 2], html: `<svg class="igne${sec ? ' secili' : ''}" style="--r:var(--${p.s})" viewBox="0 0 36 47">${yigin ? `<path class="arka" d="${damla}" transform="rotate(13 18 45)"/>` : ''}<path class="govde" d="${damla}"/><circle class="yuz" cx="18" cy="17.500" r="11"/><svg x="10" y="9.500" width="16" height="16" viewBox="0 0 24 24">${simgeYolu(p)}</svg>${defter[p.id] ? '<path class="rozet" d="m29 1 2.100 4.300 4.700.7-3.400 3.300.8 4.700-4.200-2.200-4.200 2.200.8-4.700L22.200 6l4.700-.7Z"/>' : ''}</svg>` });
  }
  function isaretCiz() {
    isaretler.clearLayers();
    const secCiz = () => { if (secili) L.marker([secili.y, secili.x], { icon: igne(secili, true), zIndexOffset: 900, alt: secili.n, keyboard: false }).addTo(isaretler); };
    if (gorunum === 'gRota') return secCiz();
    const z = harita.getZoom(), sinir = harita.getBounds().pad(0.15), H = Erisim.buyuk ? 58 : 44, izg = new Map(), yer = new Map(), sik = new Set(), renk = Erisim.renk(sekme), r = (z < 11 ? 4.500 : z < 14 ? 5.500 : 7) * (Erisim.buyuk ? 1.4 : 1);
    for (const p of sonuc) { const k = yerAnahtari(p); yer.has(k) ? yer.get(k).push(p) : yer.set(k, [p]); }
    const gruplar = [...yer.values()].sort((a, b) => b.some(p => defter[p.id]) - a.some(p => defter[p.id]) || (b.length > 1) - (a.length > 1));
    if (secili) { const w = harita.project([secili.y, secili.x], z); izg.set(Math.floor(w.x / H) + ',' + Math.floor(w.y / H), [w]); }
    for (const l of gruplar) {
      const p = l[0]; if (p === secili && l.length === 1) continue;
      const w = harita.project([p.y, p.x], z), gx = Math.floor(w.x / H), gy = Math.floor(w.y / H); let bos = true;
      for (let a = -1; a < 2 && bos; a++) for (let c = -1; c < 2; c++) if ((izg.get((gx + a) + ',' + (gy + c)) || []).some(k => Math.hypot(k.x - w.x, k.y - w.y) < H)) { bos = false; break; }
      if (bos) { const h = gx + ',' + gy; izg.has(h) ? izg.get(h).push(w) : izg.set(h, [w]); }
      if (!sinir.contains([p.y, p.x])) continue;
      if (!bos) { const n = Math.floor(w.x / 9) + ',' + Math.floor(w.y / 9); if (sik.has(n)) continue; sik.add(n); } // üst üste binen noktalardan biri yeter
      const cok = l.length > 1, ad = cok ? `${p.n} ve aynı noktadaki ${l.length - 1} yer` : p.n, ac = () => { if (cok) { grup = new Set(l.map(q => q.id)); listeAc(); } else detayAc(p.id); };
      if (bos) L.marker([p.y, p.x], { icon: igne(p, false, cok), title: ad, alt: ad }).on('click', ac).addTo(isaretler);
      else { const y = document.createElement('span'); y.textContent = ad; L.circleMarker([p.y, p.x], { renderer: noktaCizer, radius: r, color: '#fff', weight: 2, fillColor: renk, fillOpacity: 1 }).on('click', e => { L.DomEvent.stop(e); ac(); }).bindTooltip(y, { direction: 'top', offset: [0, -6] }).addTo(isaretler); }
    }
    secCiz();
  }
  harita.on('moveend', () => { ilCiz(); isaretCiz(); });
  function bosluk() {
    const p = $('panel');
    return mobil.matches ? { paddingTopLeft: [36, 66], paddingBottomRight: [36, Math.min(p.offsetHeight, harita.getSize().y * 0.6) + 24] } : { paddingTopLeft: [p.classList.contains('kapali') ? 40 : 440, 60], paddingBottomRight: [50, 50] };
  }
  const odakla = (y, x, z, dur) => harita.fitBounds([[y, x], [y, x]], { ...bosluk(), maxZoom: z, ...(dur ? { animate: false } : {}) });

  /* ---- liste ---- */
  function satir(p) {
    const a = acikMi(p), u = uzak(p), d = defter[p.id];
    return `<button type="button" class="yer" data-id="${esc(p.id)}"><i>${simge(p)}</i><span><strong>${esc(p.n)}</strong><small>${esc([p.c === 'Eczane' ? '' : p.c, p.i].filter(Boolean).join(', ') || p.a || '')}${d?.p ? ` <b class="yildizcik" aria-label="Puanın ${d.p}">★ ${d.p}</b>` : ''}${d?.n ? ' <b class="yildizcik">Notun var</b>' : ''}</small></span><span class="sag">${u == null ? '' : km(u)}${a == null ? '' : `<br><span class="${a ? 'acik">Açık' : 'kapaliY">Kapalı'}</span>`}</span></button>`;
  }
  function ustKart() {
    if (sekme === 'eczane') return `<div class="kart"><strong>Gece mi arıyorsun?</strong><p>Nöbetçi listesi her gün değişir, buradaki liste nöbeti göstermez. Güncel liste internet ister.</p><div class="dugmeler"><a class="ikincil" target="_blank" rel="noopener" href="${il === '35' ? 'https://www.izmireczaciodasi.org.tr/nobetci-eczaneler' : 'https://www.turkiye.gov.tr/saglik-titck-nobetci-eczane-sorgulama'}">Nöbetçi eczaneler</a></div></div>`;
    if (sekme === 'hastane') return `<div class="kart"><strong>Acil bir durum mu var?</strong><p>Yol aramadan önce 112'yi ara. İnternet gerekmez.</p><div class="dugmeler"><a class="ana" href="tel:112">${svg(IK.tel)}112'yi ara</a></div></div>`;
    return '';
  }
  function listeCiz(basa) {
    if (basa) { gosterilen = 40; $('liste').scrollTop = 0; }
    sonuc = suz(); const n = filtreSayisi(F[sekme]);
    $('filtreSayi').hidden = !n; $('filtreSayi').textContent = n;
    $('sayac').textContent = grup ? `Bu noktada ${sonuc.length} yer var` : `${sonuc.length.toLocaleString(Dil.yerel)} ${SEKME[sekme].bos}`;
    $('temizle').hidden = !(n || ara || grup); $('temizle').textContent = grup && !n && !ara ? 'Hepsini göster' : 'Filtreleri kaldır';
    const konumK = !konum && !grup && !ara ? `<div class="kart"><strong>Sana en yakını hangisi?</strong><p>Konumunu paylaşırsan yerleri yakından uzağa sıralarım. Konumun bu sitede kaydedilmez.</p><div class="dugmeler"><button type="button" class="ana" data-is="konum">Konumumu bul</button><button type="button" class="ikincil" data-is="sec">Haritadan seç</button></div></div>` : '';
    $('liste').innerHTML = (grup ? '' : ustKart()) + konumK + (sonuc.length ? sonuc.slice(0, gosterilen).map(satir).join('') : `<div class="kart"><strong>Burada bir şey çıkmadı</strong><p>${F[sekme].puanli || F[sekme].notlu ? 'Henüz puanladığın ya da not aldığın bir yer yok. Bir yere girip yıldız ver, burada toplansın.' : 'Aramayı kısaltmayı veya bir filtreyi kaldırmayı dene.'}</p></div>`) + (sonuc.length > gosterilen ? `<button type="button" class="ikincil dahasi" data-is="daha">Daha fazla göster</button>` : '');
    isaretCiz();
  }
  function goster(id) { Erisim.sus(); gorunum = id; for (const g of ['gListe', 'gDetay', 'gRota']) $(g).hidden = g !== id; }
  function listeAc() { rotaBirak(); secili = null; goster('gListe'); filtreKapat(); panelGoster(); listeCiz(true); adres(); }
  function sekmeAc(s) {
    if (!SEKME[s]) s = 'kampus';
    const degisti = s !== sekme || !document.body.dataset.s; sekme = s; document.body.dataset.s = s;
    if (degisti) { ara = ''; $('ara').value = ''; } grup = null; $('ara').placeholder = SEKME[s].ara;
    for (const b of $('sekmeler').children) { const e = b.dataset.s === s; b.setAttribute('aria-current', e);  }
    listeAc();
    if (degisti && !konum) ilGoster(adresKilit);
  }
  // Bölüme göre başlangıç görünümü: il merkezi, kampüs bölümünde yakındaki üniversitelerle birlikte.
  function ilGoster(dur) {
    const i = ILK.get(il); if (!i) return; let b = [[i.y - 0.05, i.x - 0.07], [i.y + 0.05, i.x + 0.07]];
    if (il === '35') b = sekme === 'kampus' ? [[38.572, 26.952], [38.592, 26.985]] : [[38.33, 26.98], [38.52, 27.26]];
    else if (sekme === 'kampus') b = b.concat(Y.filter(p => p.c === 'Üniversite kampüsü' && Rota.metre([p.y, p.x], [i.y, i.x]) < 12000).map(p => [p.y, p.x]));
    harita.fitBounds(b, { ...bosluk(), ...(dur ? { animate: false } : {}) });
  }

  /* ---- il seçimi ---- */
  const ILDEPO = 'ogrenci-rehberi-il-v1'; let ilSira = 0, ilHazir = new Set();
  async function ilAc(k) { // veriyi yükler ve ekranı o ile geçirir; olmazsa eski ilde kalır
    const i = ILK.get(k); if (!i) return false; if (k === il) return true;
    const no = ++ilSira; let veri; window.IL_VERI = v => { veri = v; }; // [yerler, mahalle ve köy adları]
    try { await Cevrimdisi.betik('data/il/' + k + '.js'); } catch { if (no === ilSira) bildir(`${i.n} ilinin verisi bu cihazda yok. İnternete bağlanınca açılır.`); return false; }
    if (no !== ilSira) return false;
    notBitir(); rotaBirak(); filtreKapat(); secili = null; grup = null; sonuc = []; il = k; Y = hazirla(veri[0]); ID = new Map(Y.map(p => [p.id, p])); Dil.yerler(Y);
    for (const s in F) F[s] = bosF(); Cevrimdisi.ilKoy(k, veri[1]); altlik.redraw(); ilCiz();
    $('ilAd').textContent = i.n; $('ilAc').setAttribute('aria-label', 'İl değiştir, şu an ' + i.n);
    try { localStorage.setItem(ILDEPO, k); } catch { /* yalnızca bu oturum */ }
    ilSakla(k); return true;
  }
  // Açılan ilin yerleri ve yolları internetsiz kullanım için cihaza kaydedilir.
  async function ilSakla(k) { try { const c = await caches.open(VERI); for (const u of [`data/il/${k}.js`, `data/yol/${k}.js`]) if (!await c.match(u)) await c.add(u); } catch { /* depo yok ya da internet kesildi */ } }
  async function ilSec(k) { const e = il; if (!await ilAc(k)) return; konumIlde(); adresKilit = true; listeAc(); adresKilit = false; ilGoster(); adres(); if (e && e !== k) bildir(`${ILK.get(k).n} rehberi açıldı.`); }
  // Konum başka ildeyse liste "yakından uzağa" anlamsızlaşır; konum yalnızca kendi ilinde veya rota için tutulur.
  function konumIlde() { if (konum && ilBul(konum.y, konum.x)?.k !== il) { konum = null; benKat.clearLayers(); } }
  function ilListe() {
    const q = kucuk($('ilAra').value.trim()), not = {}; for (const d of Object.values(defter)) not[d.il] = (not[d.il] || 0) + 1;
    const l = ILLER.filter(i => !q || kucuk(i.n).includes(q) || i.k === q.padStart(2, '0')).sort((a, b) => a.n.localeCompare(b.n, 'tr'));
    $('ilListe').innerHTML = l.map(i => { const t = i.s.reduce((a, b) => a + b, 0).toLocaleString(Dil.yerel); return `<button type="button" class="il" data-il="${i.k}" aria-current="${i.k === il}"><b>${i.k}</b><span><strong translate="no">${esc(i.n)}</strong><small>${i.u ? `${i.u} üniversite kampüsü, ${t} yer` : `${t} yer`}</small>${not[i.k] ? `<small class="yildizcik">${not[i.k]} notun var</small>` : ''}</span>${ilHazir.has(i.k) ? '<em>İnternetsiz hazır</em>' : ''}</button>`; }).join('') || '<div class="kart"><strong>Böyle bir il yok</strong><p>Adını ya da plaka kodunu yaz.</p></div>';
  }
  async function ilPencere() {
    $('ilAra').value = ''; ilListe(); $('iller').showModal(); if (mobil.matches) $('illerKapat').focus(); else $('ilAra').focus(); $('ilListe').querySelector('[aria-current=true]')?.scrollIntoView({ block: 'center' });
    try { const v = (await (await caches.open(VERI)).keys()).map(r => /\/(il|yol)\/(\d\d)\.js$/.exec(r.url)).filter(Boolean), y = new Set(v.filter(m => m[1] === 'yol').map(m => m[2])); ilHazir = new Set(v.filter(m => m[1] === 'il' && y.has(m[2])).map(m => m[2])); if (ilHazir.size) { const s = $('ilListe').scrollTop; ilListe(); $('ilListe').scrollTop = s; } } catch { /* depo yok */ }
  }
  $('ilAc').onclick = ilPencere; $('illerKapat').onclick = () => $('iller').close(); $('iller').addEventListener('click', e => { if (e.target === $('iller')) $('iller').close(); });
  $('ilAra').addEventListener('input', () => { ilListe(); $('ilListe').scrollTop = 0; });
  $('ilAra').addEventListener('keydown', e => { if (e.key === 'Enter') $('ilListe').querySelector('.il')?.click(); });
  $('ilListe').addEventListener('click', e => { const b = e.target.closest('.il'); if (!b) return; $('iller').close(); ilSec(b.dataset.il); });
  $('ilKonum').onclick = () => { $('iller').close(); konumBul(); };

  /* ---- kayan filtre penceresi ---- */
  let filtreOncesi;
  function filtreCiz() {
    const f = F[sekme], B = Y.filter(p => p.s === sekme), say = k => { const m = new Map(); for (const p of B) if (p[k]) m.set(p[k], (m.get(p[k]) || 0) + 1); return m; };
    const kat = [...say('c')].sort((a, b) => b[1] - a[1]), ilce = [...say('i')].sort((a, b) => a[0].localeCompare(b[0], 'tr'));
    const cip = (ad, k, v, on, tur = 'checkbox') => `<label class="cip"><input type="${tur}" name="${ad}" value="${esc(v)}"${on ? ' checked' : ''}><span>${k}</span></label>`;
    const oz = [[B.some(p => p.h), 'acik', 'Şu an açık'], [sekme === 'kafe' && B.some(p => p.w), 'wifi', 'Wi-Fi var'], [sekme === 'gezi' && B.some(p => p.m), 'michelin', 'Michelin rehberinde'], [sekme === 'hastane', 'acil', 'Acil servisi var'], [B.some(p => p.er), 'erisim', 'Engelli erişimi bilgisi var'], [NOTLU(sekme), 'puanli', 'Puanladıklarım'], [NOTLU(sekme), 'notlu', 'Not aldıklarım']].filter(o => o[0]);
    const sira = f.sira || (konum ? 'yakin' : 'one');
    $('filtreIc').innerHTML = (kat.length > 1 ? `<fieldset><legend>Tür</legend><div class="cipler">${kat.map(([k, n]) => cip('kat', `${esc(k)} ${n}`, k, f.kat.has(k))).join('')}</div></fieldset>` : '')
      + (oz.length ? `<fieldset><legend>Olsun</legend><div class="cipler">${oz.map(o => cip('oz', o[2], o[1], f[o[1]])).join('')}</div></fieldset>` : '')
      + (ilce.length > 1 ? `<fieldset><label class="fEtiket" for="fIlce">İlçe</label><select id="fIlce"><option value="">Bütün ilçeler</option>${ilce.map(([k, n]) => `<option value="${esc(k)}"${f.ilce === k ? ' selected' : ''}>${esc(k)} (${n})</option>`).join('')}</select></fieldset>` : '')
      + `<fieldset><label class="fEtiket" for="fKm">Uzaklık: <span id="kmYazi"></span></label>${konum ? `<input type="range" id="fKm" min="0" max="7" step="1" value="${f.km ? KM.indexOf(f.km) : 7}">` : '<button type="button" class="ikincil" data-is="konum">Önce konumumu bul</button>'}</fieldset>`
      + `<fieldset><legend>Sırala</legend><div class="cipler">${konum ? cip('sira', 'En yakın', 'yakin', sira === 'yakin', 'radio') : ''}${cip('sira', 'Öne çıkanlar', 'one', sira === 'one', 'radio')}${cip('sira', 'Ada göre', 'ad', sira === 'ad', 'radio')}${NOTLU(sekme) ? cip('sira', 'Benim puanım', 'puan', sira === 'puan', 'radio') : ''}</div></fieldset>`
      + (NOTLU(sekme) ? `<fieldset><legend>Defterini yedekle</legend><p style="margin:0 0 10px;font-size:.92rem">Puan ve notların yalnızca bu tarayıcıda durur. Telefon değiştirirken dosya olarak taşıyabilirsin.</p><div class="cipler"><button type="button" class="ikincil" data-is="disa">Dosyaya kaydet</button><button type="button" class="ikincil" data-is="ice">Dosyadan al</button></div></fieldset>` : '');
    filtreSay();
  }
  const KM = [0.5, 1, 2, 5, 10, 25, 50, 0];
  function filtreSay() { const f = F[sekme], n = suz().length; $('fUygula').textContent = n ? `${n.toLocaleString(Dil.yerel)} yeri göster` : 'Sonuç yok'; const k = $('kmYazi'); if (k) k.textContent = !konum ? '' : f.km ? `en çok ${km(f.km * 1000)}` : 'fark etmez'; }
  function filtreAc() { filtreOncesi = document.activeElement; filtreCiz(); $('filtre').classList.add('acik'); $('filtre').inert = false; $('filtreAc').setAttribute('aria-expanded', true); if (mobil.matches) yukseklik(2); $('filtreKapat').focus({ preventScroll: true }); }
  function filtreKapat() { if (!$('filtre').classList.contains('acik')) return; $('filtre').classList.remove('acik'); $('filtre').inert = true; $('filtreAc').setAttribute('aria-expanded', false); if (mobil.matches) yukseklik(1); filtreOncesi?.focus?.({ preventScroll: true }); }
  $('filtreIc').addEventListener('input', e => {
    const f = F[sekme], t = e.target;
    if (t.name === 'kat') t.checked ? f.kat.add(t.value) : f.kat.delete(t.value); else if (t.name === 'oz') f[t.value] = t.checked; else if (t.name === 'sira') f.sira = t.value; else if (t.id === 'fIlce') f.ilce = t.value; else if (t.id === 'fKm') f.km = KM[+t.value];
    grup = null; filtreSay(); listeCiz(true);
  });
  function sonucaGit() { if (sonuc.length && filtreSayisi(F[sekme])) harita.fitBounds(L.latLngBounds(sonuc.map(p => [p.y, p.x])), { ...bosluk(), maxZoom: 15 }); }
  $('filtreAc').onclick = filtreAc; $('filtreKapat').onclick = filtreKapat; $('fUygula').onclick = () => { filtreKapat(); sonucaGit(); };
  $('fSifirla').onclick = () => { F[sekme] = bosF(); filtreCiz(); listeCiz(true); };
  $('temizle').onclick = () => { F[sekme] = bosF(); ara = ''; $('ara').value = ''; grup = null; listeCiz(true); };

  /* ---- detay, puan ve not ---- */
  const PUAN = ['', 'Bir daha gitmem', 'Eh işte', 'Fena değil', 'Severim', 'Favorim!'];
  function detayAc(id, sessiz) {
    const p = ID.get(id); if (!p) return listeAc();
    notBitir(); rotaBirak(); filtreKapat(); secili = p; goster('gDetay'); panelGoster(); if (mobil.matches) yukseklik(1);
    const a = acikMi(p), u = uzak(p), g = (new Date().getDay() + 6) % 7, S = [];
    if (p.a && !/^https?:/.test(p.a)) S.push(['Adres', esc(p.a)]);
    if (p.h && p.h.some(h => araliklar(h).length)) S.push(['Saatler', `<div class="saatler">${GUN.map((n, i) => `<span class="${i === g ? 'bugun' : ''}">${n}</span><span class="${i === g ? 'bugun' : ''}">${esc(p.h[i])}</span>`).join('')}</div>`]);
    else if (p.hs || p.h) S.push(['Saatler', esc(p.hs || p.h[g])]);
    if (p.hn && !/^Saat yayımlanmamış$/.test(p.hn)) S.push(['Saat notu', esc(p.hn)]);
    if (p.t) S.push(['Telefon', `<a href="tel:${esc(p.t.replace(/[^\d+]/g, ''))}">${esc(p.t)}</a>`]);
    if (/^https?:\/\//.test(p.w2 || '')) S.push(['Web', `<a target="_blank" rel="noopener" href="${esc(p.w2)}">${esc(p.w2.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</a>`]);
    for (const [k, v] of p.r || []) S.push([esc(k), esc(k === 'Saatler' ? v.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, g => HAFTA[g][+Dil.en]) : v)]);
    if (Dil.en && Dil.c(p.n) !== p.n) S.unshift(['Türkçe adı', `<span translate="no" lang="tr">${esc(p.n)}</span>`]);
    const d = defter[id] || { p: 0, n: '' };
    $('gDetay').innerHTML = `<div class="dBas"><button type="button" class="yuvarlak" data-is="liste" aria-label="Listeye dön">${svg(IK.geri)}</button><div><h2 tabindex="-1">${esc(p.n)}</h2><p>${esc([p.c, p.i].filter(Boolean).join(', '))}${u == null ? '' : ', ' + km(u) + ' uzakta'}${a == null ? '' : `, <span class="${a ? 'acik">şu an açık' : 'kapaliY">şu an kapalı'}</span>`}</p></div></div>
    <div class="kaydir"><div class="dIc" id="okunacak"><div class="eylemler"><button type="button" class="ana" data-is="rota">${svg(IK.rota)}Nasıl giderim?</button>${p.t ? `<a class="ikincil" href="tel:${esc(p.t.replace(/[^\d+]/g, ''))}">${svg(IK.tel)}Ara</a>` : ''}<button type="button" class="ikincil sesli" data-is="oku">${svg(IK.ses)}<span>Sesli oku</span></button></div>
    ${p.q ? '<p class="uyari">Bu yerin konumu yaklaşık. Yakınına gelince tabelaya bak.</p>' : ''}${p.ac ? '<p class="uyari">Kaynaklara göre acil servisi var. Acil durumda 112\'yi ara.</p>' : ''}${p.d ? `<p style="margin:0">${esc(p.d)}</p>` : ''}
    ${NOTLU(p.s) ? `<section class="defter" aria-labelledby="defB"><h3 id="defB">Senin defterin</h3><p class="gizli">${svg(IK.kilit)}Yalnızca bu cihazda durur, hiçbir yerde yayımlanmaz.</p><div class="yildizlar" role="group" aria-label="Puanın">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-puan="${i}" class="${i <= d.p ? 'dolu' : ''}" aria-pressed="${i === d.p}" aria-label="${i} yıldız: ${PUAN[i]}">${svg(IK.yildiz)}</button>`).join('')}</div><textarea id="notum" maxlength="4000" aria-label="Notun" placeholder="Neyi sevdin, kimle gidilir, ne ısmarlamalı?">${esc(d.n)}</textarea><div class="kayit"><span id="puanYazi">${PUAN[d.p]}</span><span id="kayitYazi" role="status">${depoVar ? '' : (cerceve ? '' : 'Bu tarayıcı kayda izin vermiyor')}</span></div>${!depoVar && cerceve ? '<p class="uyari" style="margin:8px 0 0">Bu pencerede puan ve not kaydedilemiyor. Kaydetmek için siteyi <a class="tamEkranB" href="./" target="_blank" rel="noopener">tam ekran aç</a>.</p>' : ''}</section>` : ''}
    <dl class="bilgi">${S.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    <p class="kaynak">Kaynak: ${/^https?:\/\//.test(p.u || '') ? `<a target="_blank" rel="noopener" href="${esc(p.u)}">${esc(p.k)}</a>` : esc(p.k)}. Saatler değişebilir, gitmeden teyit et.</p></div></div>`;
    if (!sonuc.length) sonuc = suz();
    odakla(p.y, p.x, sessiz ? 16 : Math.max(harita.getZoom(), 16), sessiz); isaretCiz(); if (!sessiz) $('gDetay').querySelector('h2').focus({ preventScroll: true }); adres();
  }
  let notZ = 0, notIs = null;
  function notBitir() { if (notIs) { clearTimeout(notZ); const i = notIs; notIs = null; i(); } }
  const kaydedildi = o => { const k = $('kayitYazi'); if (k) k.textContent = o ? 'Kaydedildi' : 'Kaydedilemedi: tarayıcı izin vermiyor'; };
  $('gDetay').addEventListener('input', e => { if (e.target.id !== 'notum') return; const id = secili.id, n = e.target; $('kayitYazi').textContent = '…'; clearTimeout(notZ); notIs = () => { kaydedildi(defterYaz(id, { n: n.value })); }; notZ = setTimeout(notBitir, 450); });
  addEventListener('pagehide', notBitir); document.addEventListener('visibilitychange', () => { if (document.hidden) notBitir(); });

  /* ---- rota ---- */
  let rotaTur = 'car', rotalar = [], rotaSec = 0, rotaIptal = null, rotaBasla = null;
  const AKTARMA = new Set(['Raylı sistem ve aktarma', 'Metro ve hafif raylı', 'Tramvay durağı', 'Tren istasyonu', 'Otobüs aktarma', 'Otogar', 'İskele']);
  const TUR = { car: 'Araba', foot: 'Yürü', bike: 'Bisiklet', bus: 'Toplu taşıma' };
  function rotaBirak() { rotaIptal?.abort(); rotaIptal = null; rotaKat.clearLayers(); rotalar = []; }
  function rotaAc() {
    notBitir(); goster('gRota'); panelGoster(); if (mobil.matches) yukseklik(1);
    if (!konum) { rotaCiz('konum'); isaretCiz(); return; }
    rotaHesapla();
  }
  async function rotaHesapla() {
    rotaBirak(); isaretCiz(); if (rotaTur === 'bus') { rotaCiz('bus'); harita.fitBounds([[konum.y, konum.x], [secili.y, secili.x]], bosluk()); return; }
    const k = rotaIptal = new AbortController(); rotaCiz('bekle');
    try { const l = await Rota.bul([konum.y, konum.x], [secili.y, secili.x], rotaTur, k.signal); if (k.signal.aborted) return; rotalar = l; rotaSec = 0; rotaCiz(l.length ? 'hazir' : 'yok'); if (l.length) yolCiz(true); }
    catch (h) { if (!k.signal.aborted) { console.error(h); rotaCiz('yok'); } }
  }
  function yolCiz(sigdir) {
    rotaKat.clearLayers(); const r0 = Erisim.renk(secili.s);
    rotalar.map((r, i) => [r, i]).sort((a, b) => (a[1] === rotaSec) - (b[1] === rotaSec)).forEach(([r, i]) => {
      const s = i === rotaSec, sec = () => { rotaSec = i; rotaCiz('hazir'); yolCiz(); };
      L.polyline(r.g, { color: '#fff', weight: s ? 11 : 8, opacity: .95 }).on('click', sec).addTo(rotaKat);
      L.polyline(r.g, { color: s ? r0 : Erisim.kontrast ? '#333' : '#8A6F68', weight: s ? 6.5 : 4.5, opacity: 1, dashArray: s ? null : '10 8' }).on('click', sec).addTo(rotaKat);
      if (s) for (const u of [r.bas, r.son]) if (Rota.metre(u[0], u[1]) > 25) L.polyline(u, { color: r0, weight: 4, dashArray: '1 9' }).addTo(rotaKat);
    });
    if (sigdir) { const b = L.latLngBounds([[konum.y, konum.x], [secili.y, secili.x]]); rotalar.forEach(r => b.extend(L.latLngBounds(r.g))); harita.fitBounds(b, bosluk()); }
  }
  function rotaCiz(d) {
    const p = secili, r = rotalar[rotaSec]; let ic = '';
    if (d === 'konum') ic = `<div class="kart"><strong>Nereden çıkıyorsun?</strong><p>Konumunu bul ya da haritada bir noktaya dokun.</p><div class="dugmeler"><button type="button" class="ana" data-is="konum">Konumumu bul</button><button type="button" class="ikincil" data-is="sec">Haritadan seç</button></div></div>`;
    else if (d === 'bekle') ic = '<div class="yukleniyor" role="status">Yollara bakıyorum…</div>';
    else if (d === 'yok') ic = '<div class="kart"><strong>Yol bulunamadı</strong><p>İki noktadan biri yol ağının dışında kalıyor. İnternet yokken yalnızca aynı il içinde yol çizebilirim.</p></div>';
    else if (d === 'bus') {
      const yakin = o => Y.filter(q => AKTARMA.has(q.c)).map(q => [Rota.metre([o.y, o.x], [q.y, q.x]), q]).sort((a, b) => a[0] - b[0])[0];
      const s = (t, o) => { const [m, q] = yakin(o) || [9e9]; return m < 5000 ? `<dt>${t}</dt><dd><b>${esc(q.n)}</b>, ${km(m)}${q.r?.[0]?.[0] === 'Hatlar' ? '<br>' + esc(q.r[0][1]) : ''}</dd>` : `<dt>${t}</dt><dd>5 km içinde aktarma noktası yok</dd>`; };
      ic = `<div class="kart"><strong>Metro, tren, tramvay, otobüs</strong><p>Sefer saatleri anlık değiştiği için tarifi Google Haritalar'da açıyorum. İnternet gerekir.</p><div class="dugmeler"><a class="ana" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${konum.y.toFixed(5)},${konum.x.toFixed(5)}&destination=${p.y},${p.x}&travelmode=transit">Toplu taşıma tarifi</a></div></div><dl class="bilgi" style="margin:0 16px 16px">${s('Sana yakın aktarma', konum)}${s('Varışa yakın aktarma', p)}</dl>`;
    } else {
      ic = rotalar.map((o, i) => { const ana = o.adim.filter(a => a.ad).sort((a, b) => b.m - a.m).slice(0, 2).map(a => a.ad).join(', '); return `<button type="button" class="rota" data-rota="${i}" aria-pressed="${i === rotaSec}"><b>${sure(o.sn)}</b><em>${i ? 'Alternatif ' + i : 'En hızlısı'}</em><small>${km(o.m)}${ana ? ', ' + esc(ana) + ' üzerinden' : ''}</small></button>`; }).join('')
        + `<p class="not">${r.yerel ? 'İnternetsiz hesaplandı: yalnızca ana yollar var, süre yaklaşık.' : `Yol tarifi: OSRM / FOSSGIS, © OpenStreetMap. ${rotaTur === 'car' ? 'Süreye trafik dahil değil.' : ''}`}${rotalar.length === 1 ? ' Belirgin farklı bir alternatif çıkmadı.' : ''}</p><button type="button" class="ikincil sesli" style="margin:0 16px 4px" data-is="oku">${svg(IK.ses)}<span>Tarifi sesli oku</span></button><ol class="adimlar">${r.adim.map(a => `<li><span>${esc(a.t)}${a.ad ? `, <b translate="no">${esc(a.ad)}</b>` : ''}</span><span>${a.m >= 5 ? km(a.m) : ''}</span></li>`).join('')}</ol>`;
    }
    $('gRota').innerHTML = `<div class="dBas"><button type="button" class="yuvarlak" data-is="detay" aria-label="Yer bilgisine dön">${svg(IK.geri)}</button><div><h2>Nasıl giderim?</h2></div></div><div class="kaydir">
      <div class="uclar"><div><i></i><span>${konum ? esc(konum.ad) : 'Başlangıç seçilmedi'}</span>${konum ? '<button type="button" class="metinD" data-is="sec">Değiştir</button>' : ''}</div><div><i class="son"></i><span>${esc(p.n)}</span></div></div>
      <div class="turler" role="group" aria-label="Ulaşım şekli">${Object.entries(TUR).map(([k, a]) => `<button type="button" data-tur="${k}" aria-pressed="${k === rotaTur}">${svg(IK[k])}${a === 'Toplu taşıma' ? 'Toplu' : a}</button>`).join('')}</div>${ic}</div>`;
  }

  /* ---- konum ---- */
  async function konumKoy(y, x, ad) {
    const i = ilBul(y, x); if (!i) { bildir('Bu nokta Türkiye dışında kalıyor. Haritadan bir başlangıç seçebilirsin.'); return; }
    // Listeye bakarken konum başka ildeyse o ilin rehberi açılır; bir yere yol tarif edilirken il değişmez.
    if (gorunum === 'gListe' && i.k !== il) { if (!await ilAc(i.k)) return; listeAc(); bildir(`${i.n} ilindesin, ${i.n} rehberini açtım.`); }
    konum = { y, x, ad }; benKat.clearLayers(); L.marker([y, x], { icon: L.divIcon({ className: '', iconSize: [20, 20], html: '<div class="ben"></div>' }), zIndexOffset: 1000, alt: ad }).addTo(benKat);
    if (gorunum === 'gRota') rotaHesapla(); else if (gorunum === 'gDetay') detayAc(secili.id); else { listeCiz(true); if ($('filtre').classList.contains('acik')) filtreCiz(); else odakla(y, x, 14); }
  }
  function konumBul() {
    if (!navigator.geolocation) return bildir('Bu tarayıcı konum veremiyor. Haritadan seçebilirsin.');
    bildir('Konumuna bakıyorum…');
    navigator.geolocation.getCurrentPosition(k => { bildir(''); konumKoy(k.coords.latitude, k.coords.longitude, 'Konumum'); }, h => bildir(h.code === 1 ? 'Konum izni kapalı. Tarayıcıdan izin verebilir ya da haritadan seçebilirsin.' : 'Konumunu bulamadım. Haritadan seçmeyi dene.'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }
  function seciyor(a) { $('secim').hidden = !a; document.body.classList.toggle('seciyor', a); if (mobil.matches) yukseklik(a ? 0 : 1); if (a) { filtreKapat(); if (harita.getZoom() > 13) secili ? harita.setView([secili.y, secili.x], 12) : harita.setZoom(12); } }
  harita.on('click', e => {
    if ($('secim').hidden) { if (harita.getZoom() < 9 && gorunum === 'gListe') { const i = ilBul(e.latlng.lat, e.latlng.lng); if (i && i.k !== il) ilSec(i.k); } return; }
    seciyor(false); konumKoy(e.latlng.lat, e.latlng.lng, 'Haritada seçtiğin nokta'); });
  $('secimIptal').onclick = () => seciyor(false); $('konumum').onclick = konumBul;

  /* ---- ortak ---- */
  let bz; function bildir(m) { clearTimeout(bz); $('bildirim').textContent = m; $('bildirim').hidden = !m; if (m) bz = setTimeout(() => $('bildirim').hidden = true, 5000); }
  const IS = {
    konum: konumBul, sec: () => seciyor(true), liste: () => { notBitir(); listeAc(); }, detay: () => detayAc(secili.id), rota: rotaAc,
    oku: () => {
      if (Erisim.konusuyor()) return Erisim.sus();
      const e = Dil.en, C = Dil.c, m = s => e ? s.replace(/(\d) km/g, '$1 kilometres').replace(/(\d) m(?![a-z])/g, '$1 metres').replace(/ min/g, ' minutes').replace(/(\d) h /g, '$1 hours ') : s.replace(/(\d) km/g, '$1 kilometre').replace(/(\d) m(?![a-zçğıöşü])/g, '$1 metre').replace(/ dk/g, ' dakika').replace(/ sa /g, ' saat ');
      let p;
      if (gorunum === 'gRota') { const r = rotalar[rotaSec]; p = [e ? `Route to ${C(secili.n)}, ${C(TUR[rotaTur])}.` : `${secili.n} için ${TUR[rotaTur]} rotası.`, `${km(r.m)}, ${e ? 'about' : 'yaklaşık'} ${sure(r.sn)}.`, ...r.adim.map(a => `${C(a.t)}${a.ad ? ', ' + a.ad : ''}${a.m >= 5 ? '. ' + km(a.m) : ''}.`)]; }
      else { const g = $('gDetay'); p = [g.querySelector('h2').textContent + '.', g.querySelector('.dBas p').textContent + '.', C(secili.d || ''), ...[...g.querySelectorAll('.bilgi dd')].filter(d => !d.querySelector('.saatler,a[target],[translate]')).map(d => d.previousElementSibling.textContent + ': ' + d.textContent + '.'), secili.h ? (e ? 'Today: ' : 'Bugün: ') + C(secili.h[(new Date().getDay() + 6) % 7]) + '.' : '']; }
      if (!Erisim.oku(p.filter(Boolean).map(m))) bildir('Bu cihazda uygun ses bulunamadı. Cihaz ayarlarından ekleyebilirsin.');
    },
    daha: () => { const n = gosterilen; gosterilen += 60; listeCiz(); $('liste').querySelectorAll('.yer')[n]?.focus({ preventScroll: true }); },
    disa: () => { const n = Object.keys(defter).length; if (!n) return bildir('Defterin boş. Önce bir yere puan ver ya da not yaz.'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ tur: DEPO, defter }, null, 1)], { type: 'application/json' })); a.download = 'ogrenci-rehberi-defterim.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
    ice: () => $('yedekDosya').click()
  };
  $('panel').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.is) IS[d.is]?.(); else if (d.id) detayAc(d.id); else if (d.tur) { rotaTur = d.tur; konum ? rotaHesapla() : rotaCiz('konum'); } else if (d.rota) { rotaSec = +d.rota; rotaCiz('hazir'); yolCiz(); $('gRota').querySelector('[aria-pressed=true].rota')?.focus({ preventScroll: true }); }
    else if (d.puan) { const p = +d.puan === (defter[secili.id]?.p || 0) ? 0 : +d.puan; const o = defterYaz(secili.id, { p }); $('gDetay').querySelectorAll('[data-puan]').forEach(b => { b.classList.toggle('dolu', +b.dataset.puan <= p); b.setAttribute('aria-pressed', +b.dataset.puan === p); }); $('puanYazi').textContent = PUAN[p]; kaydedildi(o); isaretCiz(); }
  });
  $('yedekDosya').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (j.tur !== DEPO) throw 0; const g = gecerli(j.defter); let n = 0; for (const [i, v] of Object.entries(g)) if (!defter[i] || defter[i].t < v.t) { defter[i] = v; n++; } localStorage.setItem(DEPO, JSON.stringify(defter)); listeCiz(true); filtreCiz(); bildir(n ? `${n} kayıt defterine eklendi.` : 'Dosyadaki her şey zaten defterinde.'); } catch { bildir('Bu dosya bir defter yedeği değil.'); }
  };
  $('ara').addEventListener('input', e => { ara = e.target.value; grup = null; listeCiz(true); });
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('secim').hidden) seciyor(false); else if ($('filtre').classList.contains('acik')) filtreKapat(); });

  /* panel: masaüstünde yana, telefonda aşağı kayar */
  function panelGoster(a = true) { $('panel').classList.toggle('kapali', !a); $('panelAc').setAttribute('aria-expanded', a); $('panelAc').setAttribute('aria-label', a ? 'Paneli gizle' : 'Paneli göster'); }
  $('panelAc').onclick = () => panelGoster($('panel').classList.contains('kapali'));
  let duzey = 1; const tam = () => document.querySelector('main').clientHeight, duzeyPx = d => [92, Math.round(tam() * 0.5), tam() - 8][d];
  function yukseklik(d) { duzey = d; const p = duzeyPx(d); $('panel').style.setProperty('--yuk', p + 'px'); document.documentElement.style.setProperty('--yukPx', Math.min(p, duzeyPx(1)) + 'px'); }
  let sur = null;
  $('tutamac').addEventListener('pointerdown', e => { sur = { y: e.clientY, h: $('panel').offsetHeight, k: 0 }; $('tutamac').setPointerCapture(e.pointerId); $('panel').classList.add('surukle'); });
  $('tutamac').addEventListener('pointermove', e => { if (!sur) return; sur.k = sur.y - e.clientY; $('panel').style.setProperty('--yuk', Math.max(80, Math.min(tam() - 8, sur.h + sur.k)) + 'px'); });
  const birak = () => { if (!sur) return; $('panel').classList.remove('surukle'); const h = sur.h + sur.k, k = sur.k; sur = null; if (Math.abs(k) < 6) return; let en = [0, 1, 2].sort((a, b) => Math.abs(duzeyPx(a) - h) - Math.abs(duzeyPx(b) - h))[0]; if (en === duzey && Math.abs(k) > 50) en = Math.max(0, Math.min(2, duzey + Math.sign(k))); yukseklik(en); kaydi = true; };
  let kaydi = false; $('tutamac').addEventListener('pointerup', birak); $('tutamac').addEventListener('pointercancel', birak);
  $('tutamac').addEventListener('click', () => { if (kaydi) { kaydi = false; return; } yukseklik(duzey === 2 ? 1 : duzey + 1); });
  new ResizeObserver(() => { if (mobil.matches && !sur) yukseklik(duzey); harita.invalidateSize(); }).observe(document.querySelector('main'));
  yukseklik(1);

  /* adres çubuğu: paylaşılabilir ve geri tuşu çalışır */
  function adres() { const h = '#/' + il + '/' + sekme + (secili ? '/' + secili.id : ''); if (location.hash !== h) history[location.hash ? 'pushState' : 'replaceState'](null, '', h); }
  // Adres: #/il/bölüm/yer. Eski bağlantılarda il yoktur, onlar İzmir'dir.
  async function adresten() {
    notBitir(); let [, k, s, id] = location.hash.split('/'), kayit = null; if (SEKME[k]) [k, s, id] = ['35', k, s];
    try { kayit = localStorage.getItem(ILDEPO); } catch { /* depo yok */ }
    const ilk = !ILK.has(k) && !ILK.has(kayit); if (!ILK.has(k)) k = ILK.has(kayit) ? kayit : '35';
    const once = il; if (!await ilAc(k) && !il) { sekmeAcSessiz(s); $('liste').innerHTML = '<div class="kart"><strong>Bu il henüz cihazında yok</strong><p>İnternete bağlanıp yeniden dene ya da daha önce açtığın bir ili seç.</p></div>'; return ilPencere(); }
    const p = ID.get(id); if (once !== il) { konumIlde(); delete document.body.dataset.s; } sekmeAcSessiz(p ? p.s : s); if (p) detayAc(p.id, true); if (!location.hash) adres(); if (ilk) ilPencere();
  }
  function sekmeAcSessiz(s) { const h = location.hash, a = adres; adresKilit = true; sekmeAc(s); adresKilit = false; }
  let adresKilit = false; { const eski = adres; adres = function () { if (!adresKilit) eski(); }; }
  addEventListener('popstate', adresten);

  /* başka bir sitenin içine gömülüyken (Experience Builder) kendi penceresinde açma yolu */
  $('tamEkran').hidden = !cerceve;
  document.addEventListener('click', e => { const a = e.target.closest('#tamEkran,.tamEkranB'); if (a) a.href = location.href; }, true);

  /* internet durumu */
  function durum() {
    if (navigator.onLine !== false) return;
    bildir('İnternet yok, sorun değil. Cihazındaki haritayla devam ediyorsun.');
  }
  addEventListener('offline', durum); addEventListener('online', () => altlik.redraw());
  // Kısıtlı çerçevede (ör. Experience Builder içinde) serviceWorker'a dokunmak bile hata verir; site yine de açılsın.
  try { if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(h => console.warn('Çevrimdışı kayıt açılamadı', h)); } catch { /* çevrimdışı kayıt yok */ }

  $('sekmeler').innerHTML = Object.entries(SEKME).map(([k, s]) => `<button type="button" data-s="${k}" style="--r:var(--${k})" aria-label="${esc(s.ad)}">${svg(IK[k])}<span class="uzun">${esc(s.ad)}</span><span class="kisa">${esc(s.kisa)}</span></button>`).join('');
  $('sekmeler').onclick = e => { const b = e.target.closest('button'); if (b) { notBitir(); sekmeAc(b.dataset.s); } };
  $('atla').onclick = e => { e.preventDefault(); panelGoster(); $('ara').offsetParent ? $('ara').focus() : $('panel').querySelector('.gorunum:not([hidden]) button').focus(); };
  Erisim.degisince(() => { harita.invalidateSize(); ilCiz(); isaretCiz(); if (gorunum === 'gRota' && rotalar.length) yolCiz(); });
  Dil.degisince(() => { notBitir(); Erisim.sus(); if (gorunum === 'gDetay') detayAc(secili.id, true); else if (gorunum === 'gRota') rotaCiz(!konum ? 'konum' : rotaTur === 'bus' ? 'bus' : rotalar.length ? 'hazir' : rotaIptal && !rotaIptal.signal.aborted ? 'bekle' : 'yok'); else if (il) listeCiz(); if ($('filtre').classList.contains('acik')) filtreCiz(); });
  durum(); sekmeAcSessiz(location.hash.split('/').find(s => SEKME[s])); $('liste').innerHTML = '<div class="yukleniyor" role="status">Rehber açılıyor…</div>'; $('sayac').textContent = ''; adresten();
})();
