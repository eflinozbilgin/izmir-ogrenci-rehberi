// Sade altlık. İnternet varken OpenFreeMap vektör karoları (OpenStreetMap verisi), yoksa siteyle gelen
// kara, deniz ve ana yollar çizilir. İkisi de aynı renkleri kullanır; mağaza, simge gibi ayrıntılar çizilmez.
(function () {
  'use strict';
  function betik(src) {
    return new Promise((tamam, hata) => {
      const s = document.createElement('script');
      s.src = src; s.onload = () => { s.remove(); tamam(); }; s.onerror = () => { s.remove(); hata(new Error(src + ' yüklenemedi')); };
      document.head.appendChild(s);
    });
  }
  // Google "encoded polyline" biçimi, 5 basamak. [enlem, boylam] çiftleri döner.
  function coz(s) {
    const o = []; let i = 0, a = 0, b = 0;
    const al = () => { let k = 0, v = 0, c; do { c = s.charCodeAt(i++) - 63; v |= (c & 31) << k; k += 5; } while (c >= 32); return v & 1 ? ~(v >> 1) : v >> 1; };
    while (i < s.length) { a += al(); b += al(); o.push([a / 1e5, b / 1e5]); }
    return o;
  }
  const mx = x => (x + 180) / 360;
  const my = y => { const s = Math.sin(y * Math.PI / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
  const HUCRE = 0.02;
  const anahtar = (y, x) => Math.floor(y / HUCRE) * 100000 + Math.floor(x / HUCRE);

  // Seçili il: yol ağı ve mahalle/köy adları ile birlikte değişir.
  let il = '35', ilAd = [], altlikSozu; const yolDepo = new Map();
  function ilKoy(k, ad) { il = k; ilAd = ad.map(p => ({ t: p[0], n: p[1], x: mx(p[3]), y: my(p[2]) })); }
  // Seçili ilin yol ağını bir kez yükler ve dizine alır (hem altlık hem rota kullanır). Bellekte en çok iki il durur.
  function yollar() {
    const no = il; if (yolDepo.has(no)) return yolDepo.get(no);
    const soz = betik('data/yol/' + no + '.js').then(() => {
      const V = window.YOL; window.YOL = null; const e = V.e, n = e.length / 6, K = new Array(n), dizin = new Map();
      for (let i = 0; i < n; i++) {
        const j = i * 6, f = e[j + 2], g = coz(e[j + 5]);
        const k = K[i] = { a: e[j], b: e[j + 1], c: f & 7, bag: !!(f & 8), tek: !!(f & 16), donel: !!(f & 32), ad: e[j + 3], m: e[j + 4], g };
        k.w = g.map(p => [mx(p[1]), my(p[0])]);
        const gor = new Set();
        for (let s = 0; s < g.length; s++) {
          const p = g[s], q = g[Math.min(s + 1, g.length - 1)];
          const adim = Math.max(1, Math.ceil(Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])) / (HUCRE / 2)));
          for (let t = 0; t <= adim; t++) gor.add(anahtar(p[0] + (q[0] - p[0]) * t / adim, p[1] + (q[1] - p[1]) * t / adim));
        }
        for (const h of gor) { const l = dizin.get(h); l ? l.push(i) : dizin.set(h, [i]); }
      }
      return { v: V.v, n: V.n, K, dizin };
    });
    soz.catch(() => yolDepo.delete(no)); yolDepo.set(no, soz); if (yolDepo.size > 2) yolDepo.delete(yolDepo.keys().next().value);
    return soz;
  }
  function altlik() {
    const alan = h => {
        const w = coz(h[0]).map(p => [mx(p[1]), my(p[0])]);
        let a = 1, b = 1, c = 0, d = 0;
        for (const p of w) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
        return { w, k: [a, b, c, d] };
    };
    return altlikSozu ||= betik('data/altlik.js').then(() => ({
      kara: window.ALTLIK.kara.map(alan), su: window.ALTLIK.su.map(alan),
      ad: window.ALTLIK.ad.map(p => ({ t: p[0], n: p[1], x: mx(p[3]), y: my(p[2]) }))
    }));
  }

  const R = { kara: '#FBF4E8', deniz: '#C5E3E7', kiyi: '#A9D0D5', yesil: '#E6EDD3', bina: '#F1E5D5', kenar: '#E7D2BC', ray: '#B8A59A', ad: '#5A3A3A', sokak: '#7A6259', hale: 'rgba(251,244,232,.94)' };
  const RENK = ['#F7BE94', '#F9CBA3', '#FCDBB6', '#FFE7CB', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#E3D2C2'];
  const enAz = [0, 0, 9, 10, 12, 13];
  function kalinlik(c, z) { const b = [3, 2.7, 2.3, 1.8, 1.4, 1, 0.6, 0.45][c]; return b * Math.max(0.3, Math.pow(1.4, z - 12)); }

  /* ---- vektör karo okuma (Mapbox Vector Tile) ---- */
  let sablon; const karolar = new Map();
  function karoAdresi() {
    return sablon ||= fetch('https://tiles.openfreemap.org/planet').then(r => { if (!r.ok) throw new Error('altlık ' + r.status); return r.json(); }).then(j => j.tiles[0]).catch(h => { sablon = null; throw h; });
  }
  const yazar = new TextDecoder();
  function oku(b, bas, son, al) { // protobuf alanlarını gezer
    let i = bas; const v = () => { let s = 0, k = 1, x; do { x = b[i++]; s += (x & 127) * k; k *= 128; } while (x > 127); return s; };
    while (i < son) { const e = v(), n = e >> 3, t = e & 7; if (t === 0) al(n, v()); else if (t === 2) { const u = v(); al(n, i, i + u); i += u; } else i += t === 1 ? 8 : 4; }
  }
  function dizi(b, i, son) { const o = []; while (i < son) { let s = 0, k = 1, x; do { x = b[i++]; s += (x & 127) * k; k *= 128; } while (x > 127); o.push(s); } return o; }
  const SINIF = { motorway: 0, trunk: 1, primary: 2, secondary: 3, tertiary: 4, minor: 5, busway: 5, service: 6, path: 7, pedestrian: 7 };
  function cozKaro(b) {
    const K = { olcek: 4096, su: new Path2D(), yesil: new Path2D(), bina: new Path2D(), ray: new Path2D(), dere: new Path2D(), yol: Array.from({ length: 8 }, () => new Path2D()), ad: [] };
    oku(b, 0, b.length, (n, a, z) => {
      if (n !== 3) return; let ad = '', olcek = 4096; const oge = [], anahtar = [], deger = [];
      oku(b, a, z, (m, x, y) => {
        if (m === 1) ad = yazar.decode(b.subarray(x, y)); else if (m === 2) oge.push([x, y]); else if (m === 3) anahtar.push(yazar.decode(b.subarray(x, y))); else if (m === 5) olcek = x;
        else if (m === 4) { let d = null; oku(b, x, y, (q, s, e) => { d = q === 1 ? yazar.decode(b.subarray(s, e)) : s; }); deger.push(d); }
      });
      if (!['water', 'waterway', 'landcover', 'park', 'landuse', 'building', 'transportation', 'transportation_name'].includes(ad)) return;
      K.olcek = olcek;
      for (const [x, y] of oge) {
        let et = [], tur = 0, g = []; oku(b, x, y, (m, s, e) => { if (m === 2) et = dizi(b, s, e); else if (m === 3) tur = s; else if (m === 4) g = dizi(b, s, e); });
        const o = {}; for (let i = 0; i < et.length; i += 2) o[anahtar[et[i]]] = deger[et[i + 1]];
        let h = null;
        if (ad === 'water') h = K.su; else if (ad === 'waterway') h = o.brunnel === 'tunnel' ? null : K.dere; else if (ad === 'building') h = K.bina;
        else if (ad === 'landcover') h = o.class === 'wood' || o.class === 'grass' ? K.yesil : null; else if (ad === 'park') h = null; else if (ad === 'landuse') h = o.class === 'cemetery' ? K.yesil : null;
        else if (ad === 'transportation') h = o.class === 'rail' || o.class === 'transit' ? K.ray : K.yol[SINIF[o.class]];
        const isim = ad === 'transportation_name' && o.name && SINIF[o.class] < 7 ? [] : null;
        if (!h && !isim) continue;
        let cx = 0, cy = 0, i = 0, l = null;
        while (i < g.length) {
          const k = g[i] & 7, u = g[i] >> 3; i++;
          if (k === 7) { h?.closePath(); continue; }
          for (let j = 0; j < u; j++) {
            cx += (g[i] >> 1) ^ -(g[i] & 1); cy += (g[i + 1] >> 1) ^ -(g[i + 1] & 1); i += 2;
            if (h) k === 1 ? h.moveTo(cx, cy) : h.lineTo(cx, cy);
            if (isim) { if (k === 1) isim.push(l = []); l.push([cx, cy]); }
          }
        }
        if (isim) for (const q of isim) if (q.length > 1) K.ad.push({ n: o.name, c: SINIF[o.class], g: q });
      }
    });
    return K;
  }
  function vektor(z, x, y) {
    const k = z + '/' + x + '/' + y; let s = karolar.get(k);
    if (s) { karolar.delete(k); karolar.set(k, s); return s; }
    s = karoAdresi().then(a => fetch(a.replace('{z}', z).replace('{x}', x).replace('{y}', y))).then(r => { if (!r.ok && r.status !== 204) throw new Error('karo ' + r.status); return r.arrayBuffer(); }).then(b => cozKaro(new Uint8Array(b)));
    s.catch(() => karolar.delete(k)); karolar.set(k, s); if (karolar.size > 80) karolar.delete(karolar.keys().next().value);
    return s;
  }
  // Sokak adını yolun ortasına, yola paralel yazar; kıvrımlı veya kısa yollarda yazmaz.
  function sokakAdi(c, q, n, boy, dolu, s, kucult) {
    const g = q.map(kucult), u = [0]; for (let i = 1; i < g.length; i++) u.push(u[i - 1] + Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]));
    const top = u[u.length - 1], en = c.measureText(n).width; if (top < en + 16) return;
    const yer = m => { let i = 1; while (i < u.length - 1 && u[i] < m) i++; const t = (m - u[i - 1]) / (u[i] - u[i - 1] || 1); return [g[i - 1][0] + (g[i][0] - g[i - 1][0]) * t, g[i - 1][1] + (g[i][1] - g[i - 1][1]) * t]; };
    for (const o of [0.5, 0.25, 0.75]) {
      const a = yer(Math.max(0, top * o - en / 2)), b = yer(Math.min(top, top * o + en / 2)), d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < en * 0.96) continue;
      const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, yx = Math.abs(b[0] - a[0]) / 2 + boy, yy = Math.abs(b[1] - a[1]) / 2 + boy;
      if (x - yx < 0 || y - yy < 0 || x + yx > s || y + yy > s || dolu.some(k => Math.abs(k[0] - x) < k[2] + yx && Math.abs(k[1] - y) < k[3] + yy)) continue;
      let r = Math.atan2(b[1] - a[1], b[0] - a[0]); if (r > Math.PI / 2 || r < -Math.PI / 2) r += Math.PI;
      c.save(); c.translate(x, y); c.rotate(r); c.strokeText(n, 0, 0); c.fillText(n, 0, 0); c.restore(); dolu.push([x, y, yx, yy]); return;
    }
  }
  const Katman = L.GridLayer.extend({
    options: { pane: 'cevrimdisi', tileSize: 512, maxZoom: 19, updateWhenZooming: false, keepBuffer: 1, attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' },
    createTile(k, bitti) {
      const s = this.getTileSize(), t = document.createElement('canvas'), o = Math.min(2, window.devicePixelRatio || 1);
      t.width = s.x * o; t.height = s.y * o;
      const c = t.getContext('2d'), v = Math.min(14, k.z - 1), d = k.z - 1 - v;
      Promise.all([altlik(), vektor(v, k.x >> d, k.y >> d)]).then(([A, V]) => this.cizVektor(c, k, s.x, o, A, V, d))
        .catch(() => Promise.all([altlik(), yollar().catch(() => ({ K: [], dizin: new Map() }))]).then(([A, Y]) => this.ciz(c, k, s.x, o, A, Y))).then(() => bitti(null, t), h => bitti(h, t));
      return t;
    },
    adlar(A, z) {
      if (this._il !== il) { this._il = il; this._ad = {}; }
      if (this._ad[z]) return this._ad[z];
      const enCok = z < 9 ? 0 : z < 12 ? 1 : z < 13 ? 2 : 3, D = 256 * 2 ** z, dolu = new Map(), l = [];
      for (const p of A.ad.concat(ilAd)) {
        if (p.t > enCok) continue;
        const X = p.x * D, Y = p.y * D, gx = Math.floor(X / 90), gy = Math.floor(Y / 30); let bos = true;
        for (let a = -1; a < 2 && bos; a++) for (let b = -1; b < 2; b++) if (dolu.has((gx + a) + ',' + (gy + b))) { bos = false; break; }
        if (bos) { dolu.set(gx + ',' + gy, 1); l.push([X, Y, p.n, p.t]); }
      }
      return this._ad[z] = l;
    },
    cizVektor(c, k, s, o, A, V, d) {
      const z = k.z, m = 2 ** d, f = s * m / V.olcek, ox = (k.x % m) * s, oy = (k.y % m) * s, kal = n => n / f;
      c.setTransform(o, 0, 0, o, 0, 0); c.fillStyle = R.kara; c.fillRect(0, 0, s, s);
      c.setTransform(o * f, 0, 0, o * f, -ox * o, -oy * o); c.lineCap = c.lineJoin = 'round';
      c.fillStyle = R.yesil; c.fill(V.yesil); c.fillStyle = R.deniz; c.fill(V.su);
      if (z > 12) { c.strokeStyle = R.deniz; c.lineWidth = kal(z > 14 ? 2.5 : 1.2); c.stroke(V.dere); }
      if (z > 15) { c.fillStyle = R.bina; c.fill(V.bina); }
      const son = z < 10 ? 2 : z < 11 ? 3 : z < 14 ? 4 : z < 15 ? 5 : z < 16 ? 6 : 7;
      if (son === 7) { c.strokeStyle = RENK[7]; c.lineWidth = kal(1.3); c.setLineDash([kal(1), kal(4)]); c.stroke(V.yol[7]); c.setLineDash([]); }
      if (z > 11) for (let i = Math.min(z < 15 ? 4 : son, 6); i >= 0; i--) { c.strokeStyle = R.kenar; c.lineWidth = kal(kalinlik(i, z) + (z > 13 ? 1.6 : 1)); c.stroke(V.yol[i]); }
      for (let i = Math.min(son, 6); i >= 0; i--) { c.strokeStyle = z < 14 && i === 4 ? '#FFFDF8' : RENK[i]; c.lineWidth = kal(kalinlik(i, z)); c.stroke(V.yol[i]); }
      if (z > 11) { c.strokeStyle = R.ray; c.lineWidth = kal(1.3); c.setLineDash([kal(6), kal(4)]); c.stroke(V.ray); c.setLineDash([]); }
      c.setTransform(o, 0, 0, o, 0, 0);
      const dolu = this.adYaz(c, k, s, A);
      if (z < 15) return;
      c.fillStyle = R.sokak; c.lineWidth = 3; const boy = z > 16 ? 12.5 : 11.5, yazildi = new Set(); c.font = `700 ${boy}px Nunito,sans-serif`;
      for (const q of V.ad.slice().sort((a, b) => a.c - b.c)) { if (z < 16 && q.c > 4 || yazildi.has(q.n)) continue; const n = dolu.length; sokakAdi(c, q.g, q.n, boy / 2 + 2, dolu, s, p => [p[0] * f - ox, p[1] * f - oy]); if (dolu.length > n) yazildi.add(q.n); }
    },
    adYaz(c, k, s, A) { // ilçe, mahalle ve köy adları
      const X = k.x * s, Q = k.y * s, z = k.z, dolu = []; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = R.hale; c.fillStyle = R.ad;
      for (const [px, py, n, t] of this.adlar(A, z)) {
        const a = px - X, b = py - Q; if (a < -130 || b < -20 || a > s + 130 || b > s + 20) continue;
        c.font = [800, 800, 700, 600][t] + ' ' + [17, 14, 12.5, 12][t] * (innerWidth < 561 ? 0.86 : 1) + 'px Nunito,sans-serif'; c.strokeText(n, a, b); c.fillText(n, a, b); dolu.push([a, b, c.measureText(n).width / 2 + 4, 10]);
      }
      return dolu;
    },
    ciz(c, k, s, o, A, Y) {
      const D = 256 * 2 ** k.z, X = k.x * s, Q = k.y * s, z = k.z;
      c.setTransform(o, 0, 0, o, 0, 0); c.fillStyle = R.deniz; c.fillRect(0, 0, s, s);
      const x0 = (X - 4) / D, y0 = (Q - 4) / D, x1 = (X + s + 4) / D, y1 = (Q + s + 4) / D;
      const yol = w => { for (let i = 0; i < w.length; i++) { const a = w[i][0] * D - X, b = w[i][1] * D - Q; i ? c.lineTo(a, b) : c.moveTo(a, b); } };
      c.strokeStyle = R.kiyi; c.lineWidth = 1;
      for (const [l, renk] of [[A.kara, R.kara], [A.su, R.deniz]]) for (const p of l) {
        c.fillStyle = renk;
        if (p.k[0] > x1 || p.k[2] < x0 || p.k[1] > y1 || p.k[3] < y0) continue;
        c.beginPath(); yol(p.w); c.closePath(); c.fill(); c.stroke();
      }
      const en = y => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI, bo = x => x * 360 - 180;
      const secim = new Set(), a0 = Math.floor(en(y1) / HUCRE), a1 = Math.floor(en(y0) / HUCRE), b0 = Math.floor(bo(x0) / HUCRE), b1 = Math.floor(bo(x1) / HUCRE);
      for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const l = Y.dizin.get(a * 100000 + b); if (l) for (const i of l) if (enAz[Y.K[i].c] <= z) secim.add(i); }
      const sinif = [[], [], [], [], [], []]; for (const i of secim) sinif[Y.K[i].c].push(Y.K[i].w);
      c.lineCap = c.lineJoin = 'round';
      if (z > 11) for (let i = 5; i >= 0; i--) { c.beginPath(); sinif[i].forEach(yol); c.strokeStyle = R.kenar; c.lineWidth = kalinlik(i, z) + 1.6; c.stroke(); }
      for (let i = 5; i >= 0; i--) { c.beginPath(); sinif[i].forEach(yol); c.strokeStyle = RENK[i]; c.lineWidth = kalinlik(i, z); c.stroke(); }
      this.adYaz(c, k, s, A);
    }
  });
  window.Cevrimdisi = { betik, ilKoy, yollar, altlik, coz, anahtar, HUCRE, Katman };
})();
