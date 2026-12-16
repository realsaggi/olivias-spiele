/* ============================================================
   album.js – Fotoalbum auf der Startseite.
   Aus den drei starren Polaroids wird ein Stapel, der von selbst
   weiterblättert, und ein Vollbild-Album zum Durchsehen.
   Ohne freigeschaltete Fotos passiert gar nichts.
   ============================================================ */
(function () {
  'use strict';
  try {
    var leise = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    var css = document.createElement('style');
    css.textContent = [
      /* Stapel */
      '#stapel{position:relative;width:min(74vw,250px);height:min(84vw,286px);margin:14px auto 0;cursor:pointer}',
      '#stapel .p{position:absolute;inset:0;background:#fff;padding:7px 7px 30px;border-radius:5px;',
      '  box-shadow:0 2px 0 #fff inset,0 10px 0 rgba(0,0,0,.04),0 16px 34px rgba(60,0,40,.3);',
      '  transition:transform .55s cubic-bezier(.25,1.2,.4,1),opacity .55s ease;will-change:transform}',
      '#stapel .p img{width:100%;height:100%;object-fit:cover;object-position:50% 32%;display:block;border-radius:2px;background:#f2e9f5}',
      '#stapel .p b{position:absolute;left:0;right:0;bottom:7px;text-align:center;font-size:12.5px;',
      '  font-weight:700;color:#8a5a7a;font-family:"Nunito","Trebuchet MS",system-ui,sans-serif}',
      '#stapel .hint{position:absolute;left:0;right:0;bottom:-24px;text-align:center;font-size:12px;',
      '  color:#7a5a88;font-weight:700;opacity:.85}',
      /* Vollbild */
      '#albumVoll{position:fixed;inset:0;z-index:99998;background:rgba(32,10,34,.93);display:none;',
      '  align-items:center;justify-content:center;flex-direction:column;gap:14px;padding:18px;',
      '  -webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px)}',
      '#albumVoll.auf{display:flex;animation:albumRein .32s ease both}',
      '@keyframes albumRein{from{opacity:0}to{opacity:1}}',
      '#albumVoll .rahmen{background:#fff;padding:10px 10px 40px;border-radius:7px;max-width:min(92vw,430px);',
      '  box-shadow:0 20px 50px rgba(0,0,0,.6)}',
      '#albumVoll .rahmen img{width:100%;max-height:62vh;object-fit:contain;display:block;border-radius:3px}',
      '#albumVoll .rahmen b{display:block;text-align:center;margin-top:9px;font-size:14px;color:#8a5a7a;',
      '  font-weight:700;font-family:"Nunito","Trebuchet MS",system-ui,sans-serif}',
      '#albumVoll .leiste{display:flex;gap:10px;align-items:center;font-family:"Nunito",system-ui,sans-serif}',
      '#albumVoll button{border:0;border-radius:999px;padding:11px 20px;font-size:15px;font-weight:800;',
      '  cursor:pointer;font-family:inherit;background:rgba(255,255,255,.93);color:#6b1f52;',
      '  box-shadow:0 5px 14px rgba(0,0,0,.4)}',
      '#albumVoll button:active{transform:translateY(2px)}',
      '#albumVoll .zaehler{color:#ffd9ee;font-weight:800;font-size:14px;min-width:62px;text-align:center}'
    ].join('\n');
    document.head.appendChild(css);

    var bilder = [], nr = 0, uhr = null;

    function laden() {
      try { bilder = (window.FAM && FAM.album && FAM.album()) || []; } catch (e) { bilder = []; }
      return bilder.length;
    }

    /* ---------- Stapel auf der Startseite ---------- */
    function stapelZeichnen() {
      var box = document.getElementById('stapel');
      if (!box || !bilder.length) return;
      /* Drei Karten: vorn, dahinter, ganz hinten. */
      var winkel = [0, 5, -6], hoch = [0, -9, -17], klein = [1, .95, .9];
      box.innerHTML = '';
      for (var i = 2; i >= 0; i--) {
        var b = bilder[(nr + i) % bilder.length];
        if (!b) continue;
        var p = document.createElement('div');
        p.className = 'p';
        p.style.transform = 'rotate(' + winkel[i] + 'deg) translateY(' + hoch[i] + 'px) scale(' + klein[i] + ')';
        p.style.zIndex = String(10 - i);
        p.style.opacity = i === 2 ? '.75' : '1';
        p.innerHTML = '<img alt="">' + (b.t ? '<b></b>' : '');
        p.querySelector('img').src = b.src || b;
        if (b.t) p.querySelector('b').textContent = b.t;
        box.appendChild(p);
      }
      var h = document.createElement('span');
      h.className = 'hint';
      h.textContent = '📷 ' + bilder.length + ' Fotos · tippen zum Blättern';
      box.appendChild(h);
    }

    function weiter() {
      if (!bilder.length) return;
      nr = (nr + 1) % bilder.length;
      stapelZeichnen();
    }

    /* ---------- Vollbild-Album ---------- */
    function vollZeichnen() {
      var v = document.getElementById('albumVoll');
      if (!v) return;
      var b = bilder[nr] || {};
      v.querySelector('.rahmen img').src = b.src || b || '';
      var t = v.querySelector('.rahmen b');
      t.textContent = b.t || '';
      t.style.display = b.t ? '' : 'none';
      v.querySelector('.zaehler').textContent = (nr + 1) + ' / ' + bilder.length;
    }

    function vollAuf() {
      if (!bilder.length) return;
      var v = document.getElementById('albumVoll');
      if (!v) {
        v = document.createElement('div');
        v.id = 'albumVoll';
        v.innerHTML =
          '<div class="rahmen"><img alt=""><b></b></div>' +
          '<div class="leiste"><button type="button">◀</button>' +
          '<span class="zaehler"></span><button type="button">▶</button>' +
          '<button type="button">Schließen ✕</button></div>';
        document.body.appendChild(v);
        var kn = v.querySelectorAll('button');
        kn[0].onclick = function () { nr = (nr - 1 + bilder.length) % bilder.length; vollZeichnen(); };
        kn[1].onclick = function () { nr = (nr + 1) % bilder.length; vollZeichnen(); };
        kn[2].onclick = vollZu;
        v.onclick = function (e) { if (e.target === v) vollZu(); };
      }
      clearInterval(uhr);
      vollZeichnen();
      v.classList.add('auf');
      document.addEventListener('keydown', tasten);
    }

    function vollZu() {
      var v = document.getElementById('albumVoll');
      if (v) v.classList.remove('auf');
      document.removeEventListener('keydown', tasten);
      stapelZeichnen();
      starteUhr();
    }

    function tasten(e) {
      if (e.key === 'Escape') vollZu();
      else if (e.key === 'ArrowLeft') { nr = (nr - 1 + bilder.length) % bilder.length; vollZeichnen(); }
      else if (e.key === 'ArrowRight') { nr = (nr + 1) % bilder.length; vollZeichnen(); }
    }

    function starteUhr() {
      clearInterval(uhr);
      if (leise || bilder.length < 2) return;
      uhr = setInterval(weiter, 5200);
    }

    /* ---------- Aufbau ---------- */
    function aufbauen() {
      var alt = document.getElementById('polas');
      if (!alt) return;
      if (!laden()) { alt.innerHTML = ''; return; }

      alt.innerHTML = '';
      /* #polas ist in der Startseite ein Flex-Container nebeneinander –
         fuer Stapel + Knopf untereinander auf Spalte stellen. */
      alt.style.flexDirection = 'column';
      alt.style.alignItems = 'center';

      var box = document.createElement('div');
      box.id = 'stapel';
      alt.appendChild(box);

      var lupe = document.createElement('button');
      lupe.textContent = '🖼️ Ganzes Album ansehen';
      lupe.style.cssText = 'display:block;margin:34px auto 0;border:0;border-radius:999px;padding:9px 18px;' +
        'font-size:14px;font-weight:800;cursor:pointer;font-family:inherit;color:#6b1f52;' +
        'background:rgba(255,255,255,.92);box-shadow:0 4px 0 rgba(90,0,60,.12),0 8px 18px rgba(90,0,60,.18)';
      lupe.onclick = vollAuf;
      alt.appendChild(lupe);

      box.onclick = function () { weiter(); starteUhr(); };
      stapelZeichnen();
      starteUhr();
    }

    window.OLIVIA = window.OLIVIA || {};
    window.OLIVIA.album = { aufbauen: aufbauen, oeffnen: vollAuf };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aufbauen);
    else aufbauen();
  } catch (e) {}
})();
