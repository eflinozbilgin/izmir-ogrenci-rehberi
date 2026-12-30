// Erişilebilirlik ayarları: yalnızca bu cihazda saklanır, sayfa çizilmeden uygulanır.
(function () {
  'use strict';
  const DEPO = 'izmir-rehber-erisim-v1', KOK = document.documentElement;
  const BOS = () => ({ renk: 'standart', yazi: 100, kontrast: matchMedia('(prefers-contrast:more)').matches, buyuk: false, okunakli: false, durgun: false, ses: false });
  const RENK = [['standart', 'Standart', 'Sıcak renkler'], ['rg', 'Kırmızı-yeşil', 'Protan ve deutan'], ['by', 'Mavi-sarı', 'Tritan'], ['gri', 'Gri tonlar', 'Tam renk körlüğü']];
  const YAZI = [[100, 'Normal'], [115, 'Büyük'], [130, 'Daha büyük'], [150, 'En büyük']];
  const ANAHTAR = [['kontrast', 'Yüksek kontrast', 'Siyah yazı, beyaz zemin, belirgin çerçeve'], ['buyuk', 'Büyük düğme ve simgeler', 'Dokunmak ve görmek kolaylaşır'], ['okunakli', 'Okunaklı yazı', 'Geniş aralıklı, sade harfler'], ['ses', 'Sesli okuma', 'Yer bilgisi ve yol tarifinde dinleme düğmesi'], ['durgun', 'Hareketi azalt', 'Kayma ve büyüme efektlerini kapatır']];
  let a = BOS(); const dinle = [];
  try { const k = JSON.parse(localStorage.getItem(DEPO) || '{}'); for (const [n, v] of Object.entries(k)) if (n in a && typeof v === typeof a[n]) a[n] = v; } catch { /* kayıt yoksa varsayılan */ }
  if (!RENK.some(r => r[0] === a.renk)) a.renk = 'standart'; if (!YAZI.some(y => y[0] === a.yazi)) a.yazi = 100;
  function uygula() {
    for (const [k] of RENK) KOK.classList.toggle('e-' + k, a.renk === k);
    for (const [k] of ANAHTAR) KOK.classList.toggle('e-' + k, a[k]);
    KOK.style.setProperty('--yz', a.yazi + '%'); KOK.classList.toggle('e-iri', a.yazi >= 130);
  }
  uygula();

  let konusma = 0;
  const S = window.speechSynthesis;
  const E = window.Erisim = {
    get buyuk() { return a.buyuk; }, get kontrast() { return a.kontrast; },
    renk: s => getComputedStyle(KOK).getPropertyValue('--' + s).trim(),
    degisince: f => dinle.push(f),
    konusuyor: () => !!konusma,
    sus() { if (konusma) { konusma = 0; S.cancel(); dugme(); } },
    oku(parca) {
      if (!S) return false;
      const dil = window.Dil?.en ? 'en' : 'tr', sesler = S.getVoices(), tr = sesler.find(v => v.lang.toLowerCase().startsWith(dil)); if (sesler.length && !tr) return false;
      S.cancel(); const no = konusma = Date.now();
      parca.forEach((m, i) => { const u = new SpeechSynthesisUtterance(m); u.lang = dil === 'en' ? 'en-GB' : 'tr-TR'; if (tr) u.voice = tr; const bit = () => { if (konusma === no) { konusma = 0; dugme(); } }; if (i === parca.length - 1) u.onend = bit; u.onerror = bit; S.speak(u); });
      dugme(); return true;
    }
  };
  function dugme() { document.querySelectorAll('.sesli span').forEach(s => { s.dataset.ad ||= s.textContent; s.textContent = konusma ? 'Durdur' : s.dataset.ad; }); }
  S?.getVoices(); addEventListener('pagehide', () => S?.cancel());

  addEventListener('DOMContentLoaded', () => {
    const $ = i => document.getElementById(i), p = $('erisim');
    function ciz() {
      const onek = { standart: ['#B0307F', '#B3530A', '#0B7A75', '#2F7D3B', '#C9302A', '#4A55B5'], rg: ['#4B2A7B', '#6B4A00', '#0067C5', '#5F6B75', '#2B2B2B', '#9A4F86'], by: ['#8E44AD', '#7A0014', '#0B3D91', '#1A1A1A', '#C62828', '#00736B'], gri: ['#333', '#555', '#777', '#999', '#BBB'] };
      $('erisimIc').innerHTML = `<fieldset><legend>Renk görüşü</legend><div class="renkler">${RENK.map(([k, ad, al]) => `<label class="cip"><input type="radio" name="renk" value="${k}"${a.renk === k ? ' checked' : ''}><span>${ad}<br><small>${al}</small><i aria-hidden="true">${onek[k].map(c => `<b style="background:${c}"></b>`).join('')}</i></span></label>`).join('')}</div></fieldset>
      <fieldset><legend>Yazı boyutu</legend><div class="cipler">${YAZI.map(([k, ad]) => `<label class="cip"><input type="radio" name="yazi" value="${k}"${a.yazi === k ? ' checked' : ''}><span>${ad}</span></label>`).join('')}</div></fieldset>
      <fieldset><legend>Kullanım</legend>${ANAHTAR.map(([k, ad, al]) => `<label class="anahtar"><span><strong>${ad}</strong><small>${al}</small></span><input type="checkbox" role="switch" name="${k}"${a[k] ? ' checked' : ''}></label>`).join('')}</fieldset>`;
    }
    function kaydet() { uygula(); try { localStorage.setItem(DEPO, JSON.stringify(a)); } catch { /* yalnızca bu oturum */ } dinle.forEach(f => f()); }
    $('erisimAc').onclick = () => { ciz(); p.showModal(); };
    $('erisimKapat').onclick = $('erisimTamam').onclick = () => p.close();
    p.addEventListener('click', e => { if (e.target === p) p.close(); });
    $('erisimIc').addEventListener('submit', e => e.preventDefault());
    $('erisimIc').addEventListener('change', e => { const t = e.target; if (t.type === 'checkbox') a[t.name] = t.checked; else a[t.name] = t.name === 'yazi' ? +t.value : t.value; if (t.name === 'ses' && !t.checked) E.sus(); kaydet(); });
    $('erisimSifirla').onclick = () => { E.sus(); a = BOS(); ciz(); kaydet(); };
  });
})();
