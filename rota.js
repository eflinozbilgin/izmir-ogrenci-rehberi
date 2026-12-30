// Rota: internet varsa OSRM (FOSSGIS), yoksa siteyle gelen ana yol ağı üzerinden hesap.
(function () {
  'use strict';
  const { yollar, coz, HUCRE } = window.Cevrimdisi;
  const R = Math.PI / 180;
  function metre(a, b) { const x = (b[1] - a[1]) * Math.cos((a[0] + b[0]) / 2 * R), y = b[0] - a[0]; return Math.hypot(x, y) * 111320; }
  const HIZ = { car: [95, 70, 42, 36, 30, 24], bike: [0, 13, 15, 15, 15, 14], foot: [0, 4.6, 4.8, 4.8, 4.8, 4.8] };
  const hiz = (k, t) => t === 'car' && k.bag ? 38 : HIZ[t][k.c];

  function komsuluk(Y) {
    if (Y.komsu) return Y.komsu;
    const komsu = Y.komsu = Array.from({ length: Y.v }, () => []);
    Y.K.forEach((k, i) => { komsu[k.a].push(i); if (k.b !== k.a) komsu[k.b].push(i); });
    return komsu;
  }
  // En yakın yol parçasına oturtur.
  function oturt(Y, p, tur) {
    const cy = Math.floor(p[0] / HUCRE), cx = Math.floor(p[1] / HUCRE), kx = Math.cos(p[0] * R); let en = null;
    for (let h = 0; h < 12; h++) {
      for (let a = -h; a <= h; a++) for (let b = -h; b <= h; b++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== h) continue;
        for (const i of Y.dizin.get((cy + a) * 100000 + cx + b) || []) {
          const k = Y.K[i]; if (!hiz(k, tur)) continue;
          for (let s = 0; s < k.g.length - 1; s++) {
            const u = k.g[s], v = k.g[s + 1], dx = (v[1] - u[1]) * kx, dy = v[0] - u[0], l = dx * dx + dy * dy;
            const t = l ? Math.max(0, Math.min(1, ((p[1] - u[1]) * kx * dx + (p[0] - u[0]) * dy) / l)) : 0;
            const q = [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], d = metre(p, q);
            if (!en || d < en.d) en = { d, i, s, q };
          }
        }
      }
      if (en && en.d < h * HUCRE * 85000) break;
    }
    if (!en) return null;
    const k = Y.K[en.i]; let once = metre(k.g[en.s], en.q), top = 0;
    for (let s = 0; s < k.g.length - 1; s++) { const d = metre(k.g[s], k.g[s + 1]); if (s < en.s) once += d; top += d; }
    en.o = top ? once / top : 0;
    return en;
  }
  function Yigin() { const a = []; return {
    get n() { return a.length; },
    koy(k, v) { let i = a.length; a.push([k, v]); while (i) { const p = (i - 1) >> 1; if (a[p][0] <= k) break; a[i] = a[p]; i = p; } a[i] = [k, v]; },
    al() { const u = a[0], x = a.pop(); if (a.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[c][0] >= x[0]) break; a[i] = a[c]; i = c; } a[i] = x; } return u; } }; }

  function hesap(Y, A, B, tur, ceza) {
    const N = komsuluk(Y), geri = k => tur === 'foot' || !k.tek, sn = (i, o) => { const k = Y.K[i]; return k.m * o / (hiz(k, tur) / 3.6) * (ceza.get(i) || 1); };
    const ka = Y.K[A.i], kb = Y.K[B.i];
    if (A.i === B.i && (B.o >= A.o || geri(ka))) return { yol: [], direkt: true };
    const t = new Float64Array(Y.v).fill(Infinity), on = new Int32Array(Y.v).fill(-1), Q = Yigin();
    const ilk = (v, c) => { if (c < t[v]) { t[v] = c; on[v] = -1; Q.koy(c, v); } };
    ilk(ka.b, sn(A.i, 1 - A.o)); if (geri(ka)) ilk(ka.a, sn(A.i, A.o));
    let en = Infinity, son = -1;
    while (Q.n) {
      const [c, v] = Q.al(); if (c > t[v]) continue; if (c >= en) break;
      if (v === kb.a && c + sn(B.i, B.o) < en) { en = c + sn(B.i, B.o); son = v; }
      if (v === kb.b && geri(kb) && c + sn(B.i, 1 - B.o) < en) { en = c + sn(B.i, 1 - B.o); son = v; }
      for (const i of N[v]) {
        const k = Y.K[i]; if (!hiz(k, tur)) continue;
        const u = k.a === v ? k.b : geri(k) ? k.a : -1; if (u < 0) continue;
        const y = c + sn(i, 1); if (y < t[u]) { t[u] = y; on[u] = i; Q.koy(y, u); }
      }
    }
    if (son < 0) return null;
    const yol = []; let v = son;
    while (on[v] >= 0) { const i = on[v], k = Y.K[i], ileri = k.b === v; yol.push([i, ileri]); v = ileri ? k.a : k.b; }
    return { yol: yol.reverse(), bas: v, son };
  }
  const aci = (a, b) => Math.atan2((b[1] - a[1]) * Math.cos(a[0] * R), b[0] - a[0]) / R;
  function donus(f) {
    f = ((f + 540) % 360) - 180; const m = Math.abs(f), y = f > 0 ? 'Sağ' : 'Sol';
    if (m < 25) return 'Düz devam et'; if (m < 55) return 'Hafif ' + (f > 0 ? 'sağa' : 'sola') + ' dön'; if (m > 160) return 'Geri dön';
    return y + 'a dön';
  }
  function kur(Y, A, B, s, tur) {
    const parca = [], kes = (n, ileri, o0, o1) => { // kenarın [o0,o1] oranlı kısmı
      const k = Y.K[n.i], g = k.g, S = [n.q];
      return ileri ? S.concat(g.slice(n.s + 1)) : S.concat(g.slice(0, n.s + 1).reverse());
    };
    if (s.direkt) {
      const k = Y.K[A.i], ileri = B.o >= A.o, ara = ileri ? k.g.slice(A.s + 1, B.s + 1) : k.g.slice(B.s + 1, A.s + 1).reverse();
      parca.push({ k, g: [A.q, ...ara, B.q], m: k.m * Math.abs(B.o - A.o) });
    } else {
      const ka = Y.K[A.i], kb = Y.K[B.i], ai = s.bas === ka.b, bi = s.son === kb.a;
      parca.push({ k: ka, g: kes(A, ai), m: ka.m * (ai ? 1 - A.o : A.o) });
      for (const [i, il] of s.yol) { const k = Y.K[i]; parca.push({ k, g: il ? k.g : k.g.slice().reverse(), m: k.m }); }
      parca.push({ k: kb, g: kes(B, !bi).reverse(), m: kb.m * (bi ? B.o : 1 - B.o) });
    }
    const g = [], adim = []; let m = 0, sn = 0, onceki;
    for (const p of parca) {
      if (p.g.length < 2 || p.m < 1) continue;
      m += p.m; sn += p.m / (hiz(p.k, tur) / 3.6);
      const ad = Y.n[p.k.ad], b = aci(p.g[0], p.g[1]), son = adim[adim.length - 1];
      if (!son) adim.push({ t: 'Yola çık', ad, m: p.m });
      else {
        const d = donus(b - onceki), duz = d === 'Düz devam et';
        if (p.k.donel) { if (son.donel) son.m += p.m; else adim.push({ t: 'Dönel kavşağa gir', ad: '', m: p.m, donel: 1 }); }
        else if (son.donel) adim.push({ t: 'Kavşaktan çık', ad, m: p.m });
        else if (duz && (ad === son.ad || !ad || !son.ad)) { son.m += p.m; son.ad ||= ad; }
        else adim.push({ t: d, ad, m: p.m });
      }
      onceki = aci(p.g[p.g.length - 2], p.g[p.g.length - 1]);
      for (const q of p.g) g.push(q);
    }
    adim.push({ t: 'Geldin!', ad: '', m: 0 });
    return { g, m, sn: sn * (tur === 'car' ? 1.2 : 1), adim };
  }
  const izgara = g => { const s = new Set(); for (let i = 0; i < g.length - 1; i++) { const a = g[i], b = g[i + 1], n = Math.max(1, Math.ceil(metre(a, b) / 60)); for (let j = 0; j <= n; j++) s.add(Math.round((a[0] + (b[0] - a[0]) * j / n) * 1000) + ',' + Math.round((a[1] + (b[1] - a[1]) * j / n) * 1000)); } return s; };
  const ortak = (a, b) => { let n = 0; for (const k of a) if (b.has(k)) n++; return n / (a.size || 1); };

  async function yerel(a, b, tur) {
    const Y = await yollar(), A = oturt(Y, a, tur), B = oturt(Y, b, tur);
    if (!A || !B || A.d > 15000 || B.d > 15000) return [];
    const ceza = new Map(), l = [];
    for (let d = 0; d < 6 && l.length < 3; d++) {
      const s = hesap(Y, A, B, tur, ceza); if (!s) break;
      const r = kur(Y, A, B, s, tur); r.iz = izgara(r.g); r.yerel = true; r.bas = [a, A.q]; r.son = [B.q, b];
      if (!l.length || (r.sn < l[0].sn * 1.6 && l.every(o => ortak(r.iz, o.iz) < 0.75))) l.push(r);
      if (s.direkt) break;
      for (const [i] of s.yol) ceza.set(i, (ceza.get(i) || 1) * 1.45);
    }
    return l.sort((x, y) => x.sn - y.sn);
  }

  const YON = { left: 'Sola dön', right: 'Sağa dön', 'slight left': 'Hafif sola dön', 'slight right': 'Hafif sağa dön', 'sharp left': 'Keskin sola dön', 'sharp right': 'Keskin sağa dön', straight: 'Düz devam et', uturn: 'Geri dön' };
  function tarif(s) {
    const m = s.maneuver, y = YON[m.modifier] || 'Devam et', sol = /left/.test(m.modifier || '');
    if (m.type === 'depart') return 'Yola çık'; if (m.type === 'arrive') return 'Geldin!';
    if (/roundabout|rotary/.test(m.type)) return m.type.startsWith('exit') ? 'Kavşaktan çık' : m.exit ? `Dönel kavşaktan ${m.exit}. çıkışı kullan` : 'Dönel kavşağa gir';
    if (m.type === 'merge') return 'Yola katıl'; if (m.type === 'off ramp') return sol ? 'Soldaki çıkıştan ayrıl' : 'Sağdaki çıkıştan ayrıl';
    if (m.type === 'on ramp') return sol ? 'Soldan bağlantı yoluna gir' : 'Sağdan bağlantı yoluna gir';
    if (m.type === 'fork') return sol ? 'Ayrımda soldan git' : 'Ayrımda sağdan git';
    if (m.type === 'new name') return 'Devam et';
    return y;
  }
  async function osrm(noktalar, tur, iptal) {
    const k = new AbortController(), z = setTimeout(() => k.abort(), 9000), dur = () => k.abort();
    iptal?.addEventListener('abort', dur);
    try {
      const n = noktalar.map(p => p[1].toFixed(5) + ',' + p[0].toFixed(5)).join(';');
      const c = await fetch(`https://routing.openstreetmap.de/routed-${tur}/route/v1/driving/${n}?alternatives=${noktalar.length > 2 ? 'false' : 3}&overview=full&geometries=polyline&steps=true`, { signal: k.signal, referrerPolicy: 'strict-origin-when-cross-origin' });
      if (!c.ok) throw new Error('OSRM ' + c.status);
      const j = await c.json(); if (j.code !== 'Ok') throw new Error(j.code);
      return j.routes.map(r => {
        const g = coz(r.geometry), adim = []; const L0 = r.legs.length;
        r.legs.forEach((leg, li) => leg.steps.forEach(s => {
          if (s.maneuver.type === 'arrive' && li < L0 - 1 || s.maneuver.type === 'depart' && li) { if (adim.length) adim[adim.length - 1].m += s.distance; return; }
          const t = tarif(s), ad = s.name || s.ref || '', o = adim[adim.length - 1];
          if (o && (t === 'Devam et' || t === 'Düz devam et' || t === 'Kavşaktan çık') && (o.ad === ad || !ad)) o.m += s.distance; else adim.push({ t, ad: s.maneuver.type === 'arrive' ? '' : ad, m: s.distance });
        }));
        return { g, m: r.distance, sn: r.duration, adim, iz: izgara(g), bas: [noktalar[0], g[0]], son: [g[g.length - 1], noktalar[noktalar.length - 1]] };
      });
    } finally { clearTimeout(z); iptal?.removeEventListener('abort', dur); }
  }
  async function bul(a, b, tur, iptal) {
    if (navigator.onLine !== false) {
      try {
        const l = (await osrm([a, b], tur, iptal)).slice(0, 3);
        // Servis tek yol verdiyse alternatifi kendi ağımızda bulup servise üzerinden geçirtiyoruz.
        if (l.length < 3 && l[0].m > 1500 && l[0].m < 150000) {
          try {
            for (const y of await yerel(a, b, tur)) {
              if (l.length >= 3 || iptal?.aborted) break;
              if (l.some(o => ortak(y.iz, o.iz) > 0.75)) continue;
              const ay = y.g.filter(p => !l.some(o => o.iz.has(Math.round(p[0] * 1000) + ',' + Math.round(p[1] * 1000))));
              const v = ay[ay.length >> 1]; if (!v) continue;
              const r = (await osrm([a, v, b], tur, iptal))[0];
              if (r.sn < l[0].sn * 1.7 && l.every(o => ortak(r.iz, o.iz) < 0.8)) l.push(r);
            }
          } catch (h) { if (iptal?.aborted) throw h; }
        }
        return l.sort((x, y) => x.sn - y.sn);
      } catch (h) { if (iptal?.aborted) throw h; }
    }
    return yerel(a, b, tur);
  }
  window.Rota = { bul, yerel, metre };
})();
