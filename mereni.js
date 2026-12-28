/* Počítadlo návštěv premium60.cz (od 28. 12. 2026): posílá na náš server (formulare.dvere.app/navsteva.php), odkud návštěvník přišel, zda ho web zaujal,
   ke kterému prodejci pokračoval a které video si pustil. Přehled: kartotéka → Správa → Využití aplikace → premium60.cz.
   Do prohlížeče se nic neukládá, proto web nepotřebuje cookie lištu. Výjimka: ?nemerit=1 měření v tomto prohlížeči vypne (naše zařízení), ?nemerit=0 zapne.
   Změna rozsahu měření = upravit i src/soukromi.html. */
(function () {
  'use strict';
  var URL_PRIJEM = 'https://formulare.dvere.app/navsteva.php', K = 'p60-nemerit', q;
  try { q = new URLSearchParams(location.search); } catch (e) { return; }
  if (q.has('nemerit')) {
    var zap = q.get('nemerit') === '0';
    try { if (zap) localStorage.removeItem(K); else localStorage.setItem(K, '1'); } catch (e) {}
    alert(zap ? 'Měření návštěv je v tomto prohlížeči zapnuté.' : 'Hotovo. Návštěvy z tohoto prohlížeče se nebudou počítat.');
  }
  var vyp = null; try { vyp = localStorage.getItem(K); } catch (e) {}
  if (vyp || navigator.webdriver || !/^(www\.)?premium60\.cz$/.test(location.hostname)) return;

  function posli(a, o) {
    var b = new URLSearchParams(); b.set('a', a);
    for (var k in o || {}) if (o[k]) b.set(k, o[k]);
    try { if (navigator.sendBeacon && navigator.sendBeacon(URL_PRIJEM, b)) return; } catch (e) {}
    try { fetch(URL_PRIJEM, { method: 'POST', body: b, keepalive: true, credentials: 'omit' }).catch(function () {}); } catch (e) {}
  }
  var poslano = {};
  function jednou(a, co) { if (co && !poslano[a + co]) { poslano[a + co] = 1; posli(a, { co: co }); } }

  /* příchod: jen doména odkazujícího webu, označení reklamy a stránka; obnovení stránky a návrat zpět se nepočítá */
  var ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  var kod = q.has('gclid') || q.has('gbraid') || q.has('wbraid') || q.has('gad_source') ? 'g' : q.has('sznclid') ? 's' : q.has('fbclid') ? 'f' : '';
  var nav = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
  if (!nav || (nav.type !== 'reload' && nav.type !== 'back_forward')) {
    posli('navsteva', { r: ref, us: q.get('utm_source'), um: q.get('utm_medium'),
      uc: q.get('utm_campaign') || (q.get('gad_campaignid') ? 'kampaň č. ' + q.get('gad_campaignid') : ''), k: kod, u: location.pathname });
  }
  var s = 0, h = setInterval(function () { if (document.visibilityState === 'visible' && ++s >= 30) { clearInterval(h); posli('zajem'); } }, 1000);

  /* prodejci podle prodejci.js: doména webu, telefon, WhatsApp a e-mail → doména prodejce */
  var weby = {}, cisla = {}, maily = {};
  function domena(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  (window.PRODEJCI || []).forEach(function (p) {
    var d = domena(p.web); if (!d) return; weby[d] = d;
    [p.telefon, p.whatsapp].forEach(function (t) { if (t) cisla[t.replace(/\D/g, '').slice(-9)] = d; });
    if (p.email) maily[p.email.toLowerCase()] = d;
  });
  function klik(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var u = a.getAttribute('href');
    if (/^tel:/.test(u) || /\/\/wa\.me\//.test(u)) jednou('telefon', cisla[u.split('?')[0].replace(/\D/g, '').slice(-9)]);
    else if (/^mailto:/.test(u)) { if (u.indexOf('?') < 0) jednou('email', maily[u.slice(7).toLowerCase()]); }   // s předmětem = zájemce o prodej, ne zákazník
    else if (/^https?:/.test(u)) jednou('web', weby[domena(u)]);
  }
  document.addEventListener('click', klik, true); document.addEventListener('auxclick', klik, true);
  document.addEventListener('play', function (e) {
    var m = /\/([a-z0-9]+)(?:-\d+)?\.mp4/.exec((e.target && (e.target.currentSrc || e.target.src)) || ''); if (m) jednou('video', m[1]);
  }, true);
})();
