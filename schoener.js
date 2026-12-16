/* ============================================================
   schoener.js – Begrüßung für Olivia, Konfetti und Funkeln.
   Hängt sich nur von außen an die Spiele an (beobachtet die
   Anzeige), fasst keine Spiel-Logik und keinen Spielstand an.
   Fällt bei jedem Fehler still aus, damit nie ein Spiel kaputtgeht.
   ============================================================ */
(function () {
  'use strict';
  try {
    var leise = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Anreden ---------- */
    var ANREDE = [
      'Hey hübsche Olivia', 'Hallo du Hübsche', 'Hey schöne Olivia',
      'Hallo Olivia', 'Hey du Liebe', 'Hallo schönste Olivia',
      'Hey Olivia', 'Hallo du Schöne'
    ];
    var ZUSATZ = [
      'hier ist ein neues Level 💚', 'das schaffst du locker ✨',
      'weiter geht\'s 🌷', 'zeig ihnen, wie das geht 💪',
      'ein neues Abenteuer wartet 🐼', 'auf dich wartet was Schönes 🌸',
      'viel Spaß beim Knobeln 🍬'
    ];
    var r = function (a) { return a[Math.floor(Math.random() * a.length)]; };

    /* ---------- Gruß einblenden ---------- */
    var feld = null, grussTimer = null;
    function gruss(titel, text, emoji) {
      try {
        if (!document.body) return;
        /* Waehrend der Film laeuft, nicht dazwischenfunken –
           sein Ueberspringen-Knopf sitzt an derselben Stelle. */
        if (document.getElementById('film')) return;
        if (!feld) {
          feld = document.createElement('div');
          feld.id = 'oGruss';
          document.body.appendChild(feld);
        }
        feld.innerHTML = '<span class="av"></span><span><b></b><span class="tx"></span></span>';
        feld.querySelector('.av').textContent = emoji || '👸🏼';
        feld.querySelector('b').textContent = titel;
        feld.querySelector('.tx').textContent = text;
        feld.classList.remove('an');
        void feld.offsetWidth;          /* Animation neu starten */
        feld.classList.add('an');
        clearTimeout(grussTimer);
        grussTimer = setTimeout(function () { feld && feld.classList.remove('an'); }, 3800);
      } catch (e) {}
    }
    window.OLIVIA = window.OLIVIA || {};
    window.OLIVIA.gruss = gruss;

    function levelGruss(was, emoji) {
      gruss(r(ANREDE) + '!', was || r(ZUSATZ), emoji);
    }

    /* ---------- Konfetti ---------- */
    var FARBEN = ['#ff8fbf', '#e0457b', '#ffd36b', '#7ccc5e', '#9b7ae0', '#6fd0ff', '#fff2a8'];
    function konfetti(menge) {
      if (leise) return;
      try {
        var box = document.getElementById('oKonfetti');
        if (!box) { box = document.createElement('div'); box.id = 'oKonfetti'; document.body.appendChild(box); }
        var n = menge || 70;
        for (var i = 0; i < n; i++) {
          var s = document.createElement('i');
          s.style.left = Math.random() * 100 + 'vw';
          s.style.background = FARBEN[i % FARBEN.length];
          s.style.animationDuration = (2.1 + Math.random() * 1.9) + 's';
          s.style.animationDelay = (Math.random() * 0.7) + 's';
          s.style.width = (6 + Math.random() * 8) + 'px';
          s.style.height = (9 + Math.random() * 11) + 'px';
          if (Math.random() < 0.3) s.style.borderRadius = '50%';
          box.appendChild(s);
        }
        setTimeout(function () { try { box.innerHTML = ''; } catch (e) {} }, 5200);
      } catch (e) {}
    }
    window.OLIVIA.konfetti = konfetti;

    /* ---------- Lob nach gewonnenem Level ---------- */
    var LOB = [
      'Das war stark 💪', 'Perfekt gelöst ⭐', 'Richtig gut gemacht 🌟',
      'Das sah leicht aus 😎', 'Geschafft – und wie! 🎉',
      'Du bist echt gut darin ✨', 'Sauber gespielt 💚'
    ];
    function lob() {
      try {
        gruss(r(ANREDE) + '!', r(LOB), '🏆');
        konfetti(80);
        /* Das Lob verbraucht die Bremse, damit nicht gleich danach
           noch die Level-Begrüßung hinterherkommt. */
        zuletzt = Date.now();
      } catch (e) {}
    }
    window.OLIVIA.lob = lob;

    /* ---------- Funkeln beim Tippen ---------- */
    if (!leise) {
      document.addEventListener('pointerdown', function (ev) {
        try {
          var z = ev.target && ev.target.closest && ev.target.closest('.tile');
          if (!z) return;
          var f = document.createElement('span');
          f.className = 'oFunke';
          f.textContent = '✨';
          f.style.left = ev.clientX + 'px';
          f.style.top = ev.clientY + 'px';
          document.body.appendChild(f);
          setTimeout(function () { f.remove(); }, 900);
        } catch (e) {}
      }, { passive: true });
    }

    /* ---------- Neues Level erkennen (ohne Spiel-Logik anzufassen) ---------- */
    /* Bremse: höchstens ein Gruß pro Minute, damit es nie nervt. */
    var zuletzt = 0;
    function darfGruessen() {
      var t = Date.now();
      if (t - zuletzt < 25000) return false;
      zuletzt = t; return true;
    }

    function beobachte(id, emoji, bau) {
      var el = document.getElementById(id);
      if (!el) return;
      var letzter = (el.textContent || '').trim();
      new MutationObserver(function () {
        var jetzt = (el.textContent || '').trim();
        if (!jetzt || jetzt === letzter) return;
        letzter = jetzt;
        var text = bau ? bau(jetzt) : null;
        if (text === false) return;               /* diese Änderung ist keinen Gruß wert */
        if (!darfGruessen()) return;
        levelGruss(text, emoji);
      }).observe(el, { childList: true, characterData: true, subtree: true });
    }

    /* ---------- Figuren reagieren aufs Antippen ---------- */
    document.addEventListener('pointerdown', function (ev) {
      try {
        var p = ev.target && ev.target.closest && ev.target.closest('.person');
        if (!p || p.classList.contains('walk')) return;
        p.classList.remove('hupf');
        void p.offsetWidth;
        p.classList.add('hupf');
        setTimeout(function () { p.classList.remove('hupf'); }, 650);
      } catch (e) {}
    }, { passive: true });

    /* ---------- Tanzen, solange Musik läuft ---------- */
    function tanzAn(wurzel) {
      try {
        var gs = (wurzel || document).querySelectorAll('.fam-face');
        for (var i = 0; i < gs.length; i++) {
          gs[i].classList.add('tanzt');
          gs[i].style.animationDelay = (i * 0.26) + 's';
        }
      } catch (e) {}
    }
    function tanzAus() {
      try {
        var gs = document.querySelectorAll('.fam-face.tanzt');
        for (var i = 0; i < gs.length; i++) {
          gs[i].classList.remove('tanzt'); gs[i].style.animationDelay = '';
        }
      } catch (e) {}
    }
    window.OLIVIA.tanzAn = tanzAn;
    window.OLIVIA.tanzAus = tanzAus;

    function start() {
      try {
        /* Panda-Zauber */
        beobachte('lvTitle', '🐼', function (t) {
          var m = /Level\s*(\d+)/i.exec(t);
          return m ? 'Level ' + m[1] + ' wartet auf dich 🍬' : r(ZUSATZ);
        });
        /* Olivia's Garden */
        beobachte('hudLevel', '🌷', function (t) {
          var m = /Level\s*(\d+)/i.exec(t);
          return m ? 'Level ' + m[1] + ' ist dran 🌸' : r(ZUSATZ);
        });
        /* Unser Haus – neue Woche */
        beobachte('dateChip', '🏡', function (t) {
          var m = /Woche\s*(\d+)/i.exec(t);
          if (!m) return false;
          var w = +m[1];
          /* Nicht jede der 104 Wochen – nur die runden Meilensteine. */
          if (w !== 1 && w % 13 !== 0) return false;
          if (w === 1) return 'die erste Woche geht los 🏡';
          return 'schon Woche ' + w + ' – das läuft richtig gut 💚';
        });

        /* Begrüßung nur auf der Startseite – in den Spielen grüßt das Level. */
        var imSpiel = document.getElementById('lvTitle') || document.getElementById('hudLevel') ||
                      document.getElementById('dateChip');
        if (!imSpiel) {
          setTimeout(function () {
            if (!darfGruessen()) return;
            gruss(r(ANREDE) + '!', 'Schön, dass du da bist 💚', '💌');
          }, 900);
        }
      } catch (e) {}
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  } catch (e) {}
})();
