/* ============================================================
   film.js – Kleiner Vorfilm für Olivia (animierte Szenen im
   Browser, kein Video-Download). Startet über den Knopf auf der
   Startseite und beim allerersten Besuch einmal von selbst.
   ============================================================ */
(function () {
  'use strict';
  try {
    var leise = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Stil ---------- */
    var css = document.createElement('style');
    css.textContent = [
      '#film{position:fixed;inset:0;z-index:99999;background:#1a0a22;overflow:hidden;opacity:0;',
      '  transition:opacity .5s ease;font-family:"Nunito","Trebuchet MS","Segoe UI",system-ui,sans-serif}',
      '#film.an{opacity:1}',
      '#film .szene{position:absolute;inset:0;display:grid;place-items:center;opacity:0;text-align:center;padding:24px}',
      '#film .szene.da{opacity:1;transition:opacity .7s ease}',
      '#film .szene.weg{opacity:0;transition:opacity .6s ease}',
      '#film h2{margin:0;color:#fff;font-size:clamp(26px,7.5vw,48px);line-height:1.15;',
      '  text-shadow:0 3px 0 rgba(0,0,0,.25),0 10px 30px rgba(0,0,0,.5)}',
      '#film p{margin:14px 0 0;color:#ffe6f4;font-size:clamp(15px,4.2vw,21px);font-weight:700;',
      '  text-shadow:0 2px 8px rgba(0,0,0,.5)}',
      '#film .inhalt{position:relative;z-index:3;animation:filmRein 1s cubic-bezier(.2,1.2,.4,1) both}',
      '@keyframes filmRein{from{opacity:0;transform:translateY(26px) scale(.94)}to{opacity:1;transform:none}}',
      '#film .hg{position:absolute;inset:0;z-index:1}',
      '#film .emo{position:absolute;z-index:2;filter:drop-shadow(0 8px 14px rgba(0,0,0,.45))}',
      /* Szenen-Hintergründe */
      '.hg-titel{background:radial-gradient(circle at 50% 35%,#ff9ed0,#8a3fa8 60%,#3d1252)}',
      '.hg-panda{background:radial-gradient(circle at 25% 20%,#ffd4ea,transparent 55%),linear-gradient(140deg,#c79ae6,#ff8fbf)}',
      '.hg-garten{background:radial-gradient(circle at 80% 16%,#fff5a8 0 7%,transparent 9%),linear-gradient(#8fd3ff 0 54%,#7ccc5e 54%,#3f8f33)}',
      '.hg-haus{background:linear-gradient(#ffd9a8 0 56%,#9ad37a 56%,#5fa84a)}',
      '.hg-ende{background:radial-gradient(circle at 50% 42%,#ffd9ee,#e0457b 55%,#5e1038)}',
      /* Bewegungen */
      '@keyframes schweb{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-22px) rotate(3deg)}}',
      '@keyframes wachs{from{transform:scale(0) translateY(30px);opacity:0}to{transform:scale(1) translateY(0);opacity:1}}',
      '@keyframes drehRein{from{transform:scale(.2) rotate(-180deg);opacity:0}to{transform:scale(1) rotate(0);opacity:1}}',
      '@keyframes regen{to{transform:translateY(112vh) rotate(420deg)}}',
      '@keyframes funkel{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1.25)}}',
      '#film .fun{position:absolute;z-index:2;animation:funkel 1.8s ease-in-out infinite}',
      '#film .fall{position:absolute;top:-10%;z-index:2;animation:regen linear infinite}',
      /* Haus das wächst */
      '#film .hausbau{position:relative;display:grid;place-items:center;width:min(60vw,240px);height:min(60vw,240px)}',
      '#film .hb{position:absolute;line-height:1}',
      '#film .hb.h1{font-size:clamp(78px,26vw,170px);animation:wachs .8s cubic-bezier(.2,1.5,.4,1) both .25s;',
      '  filter:drop-shadow(0 12px 18px rgba(0,0,0,.4))}',
      '#film .hb.h2{font-size:clamp(30px,9vw,54px);left:4%;top:6%;animation:klopf 1.1s ease-in-out 1.1s 3 both}',
      '#film .hb.h3{font-size:clamp(26px,8vw,46px);right:2%;top:12%;animation:funkel 1.3s ease-in-out 1.6s infinite}',
      '@keyframes klopf{0%,100%{transform:rotate(-18deg) translateY(0);opacity:1}50%{transform:rotate(16deg) translateY(-8px);opacity:1}}',
      /* Steuerung */
      '#film .steuer{position:absolute;left:0;right:0;bottom:22px;z-index:9;display:flex;justify-content:center;gap:12px}',
      '#film button{border:0;border-radius:999px;padding:11px 22px;font-size:15px;font-weight:800;cursor:pointer;',
      '  font-family:inherit;background:rgba(255,255,255,.92);color:#6b1f52;box-shadow:0 6px 18px rgba(0,0,0,.4)}',
      '#film button:active{transform:translateY(2px)}',
      '#film .leiste{position:absolute;left:0;top:0;height:4px;width:0;z-index:9;',
      '  background:linear-gradient(90deg,#ffd36b,#ff8fbf);box-shadow:0 0 10px rgba(255,200,240,.9)}',
      '#filmBtn{margin-top:14px}'
    ].join('\n');
    document.head.appendChild(css);

    /* ---------- Ton: der Dur-Dreiklang aus den Spielen ---------- */
    var actx = null;
    function ton(f, d, v) {
      try {
        if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = 'triangle'; o.frequency.value = f; g.gain.value = v || 0.05;
        o.connect(g); g.connect(actx.destination);
        g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + d);
        o.start(); o.stop(actx.currentTime + d);
      } catch (e) {}
    }
    function akkord(b) { [0, 4, 7, 12].forEach(function (s, i) { setTimeout(function () { ton(b * Math.pow(2, s / 12), 0.5, 0.045); }, i * 110); }); }

    /* requestAnimationFrame pausiert, wenn die Seite im Hintergrund liegt.
       Dann wuerde der Film unsichtbar haengen bleiben. Deshalb immer
       zusaetzlich ein Timer als Absicherung. */
    function gleichDanach(fn) {
      var getan = false;
      function einmal() { if (!getan) { getan = true; fn(); } }
      try { requestAnimationFrame(einmal); } catch (e) {}
      setTimeout(einmal, 60);
    }

    /* ---------- Szenen ---------- */
    function emo(z, txt, links, oben, groesse, anim, verzoeg) {
      var s = document.createElement('span');
      s.className = 'emo'; s.textContent = txt;
      s.style.left = links + '%'; s.style.top = oben + '%';
      s.style.fontSize = groesse;
      s.style.animation = anim;
      if (verzoeg) s.style.animationDelay = verzoeg;
      z.appendChild(s);
    }

    var SZENEN = [
      { hg: 'hg-titel', dauer: 4200, klang: 523, bau: function (z) {
          z.querySelector('.inhalt').innerHTML = '<h2>Für Olivia</h2><p>Zehn Spiele voller Pandas 💚</p>';
          for (var i = 0; i < 16; i++) {
            var f = document.createElement('span');
            f.className = 'fun'; f.textContent = '✨';
            f.style.left = Math.random() * 96 + '%'; f.style.top = Math.random() * 92 + '%';
            f.style.fontSize = (12 + Math.random() * 22) + 'px';
            f.style.animationDelay = (-Math.random() * 2) + 's';
            z.appendChild(f);
          }
        } },
      { hg: 'hg-panda', dauer: 4000, klang: 587, bau: function (z) {
          z.querySelector('.inhalt').innerHTML = '<h2>Panda-Zauber</h2><p>Bonbons tauschen, Familie befreien 🍬</p>';
          emo(z, '🐼', 8, 58, 'clamp(52px,16vw,96px)', 'schweb 3.4s ease-in-out infinite');
          emo(z, '🐼', 78, 16, 'clamp(34px,10vw,62px)', 'schweb 4.2s ease-in-out infinite', '-1.4s');
          for (var i = 0; i < 10; i++) {
            var c = document.createElement('span');
            c.className = 'fall'; c.textContent = ['🍬', '🍭', '💖'][i % 3];
            c.style.left = Math.random() * 94 + '%';
            c.style.fontSize = (20 + Math.random() * 20) + 'px';
            c.style.animationDuration = (3 + Math.random() * 2.4) + 's';
            c.style.animationDelay = (-Math.random() * 3) + 's';
            z.appendChild(c);
          }
        } },
      { hg: 'hg-garten', dauer: 4000, klang: 659, bau: function (z) {
          z.querySelector('.inhalt').innerHTML = '<h2>Olivia\'s Garden</h2><p>Aus Gestrüpp wird ein Paradies 🌷</p>';
          var b = ['🌷', '🌼', '🌸', '🌻', '🌹', '🌺', '🪻', '🌷'];
          for (var i = 0; i < b.length; i++) {
            emo(z, b[i], 4 + i * 12, 70 + (i % 3) * 7, 'clamp(26px,7vw,46px)',
                'wachs .6s cubic-bezier(.2,1.6,.4,1) both', (0.3 + i * 0.18) + 's');
          }
          emo(z, '🦋', 72, 30, 'clamp(26px,7vw,44px)', 'schweb 3s ease-in-out infinite');
          emo(z, '🐶', 84, 72, 'clamp(30px,8vw,52px)', 'wachs .6s ease both 1.6s');
        } },
      { hg: 'hg-haus', dauer: 4200, klang: 784, bau: function (z) {
          z.querySelector('.inhalt').innerHTML =
            '<div class="hausbau"><span class="hb h1">\u{1F3E1}</span>' +
            '<span class="hb h2">\u{1F528}</span><span class="hb h3">\u2728</span></div>' +
            '<h2 style="margin-top:10px">Unser Haus</h2><p>Zwei Jahre Familienleben \u{1F3E1}</p>';
          emo(z, '\u2600\uFE0F', 78, 9, 'clamp(34px,9vw,58px)', 'schweb 5s ease-in-out infinite');
          emo(z, '\u{1F333}', 5, 58, 'clamp(36px,10vw,62px)', 'wachs .7s cubic-bezier(.2,1.5,.4,1) both 1.5s');
          emo(z, '\u{1F333}', 86, 62, 'clamp(30px,8vw,52px)', 'wachs .7s cubic-bezier(.2,1.5,.4,1) both 1.9s');
          emo(z, '\u{1F33B}', 18, 76, 'clamp(24px,6vw,40px)', 'wachs .6s ease both 2.3s');
          emo(z, '\u{1F436}', 70, 78, 'clamp(28px,7vw,46px)', 'wachs .6s ease both 2.7s');
        } },
      { hg: 'hg-ende', dauer: 9200, klang: 988, bau: function (z) {
          z.querySelector('.inhalt').innerHTML =
            '<div style="font-size:clamp(34px,11vw,64px)" id="filmFam">' +
            '<span class="tanzt paar-l">🧔🏻</span><span class="tanzt paar-r">👸🏼</span>' +
            '<span class="tanzt" style="animation-delay:.4s">👧🏼</span>' +
            '<span class="tanzt" style="animation-delay:.8s">🐶</span></div>' +
            '<h2 style="margin-top:12px">Viel Spaß, Olivia!</h2>' +
            '<p>Gemacht mit ganz viel Liebe 💚</p>';
          /* Die Figuren tanzen selbst – der Rahmen bleibt ruhig,
             sonst wuerde er die Tanz-Animation der Kinder ueberschreiben. */
          var f = z.querySelector('#filmFam');
          if (f) f.style.opacity = '1';
          for (var i = 0; i < 14; i++) {
            var h = document.createElement('span');
            h.className = 'fall'; h.textContent = ['💚', '💖', '⭐'][i % 3];
            h.style.left = Math.random() * 94 + '%';
            h.style.fontSize = (18 + Math.random() * 22) + 'px';
            h.style.animationDuration = (3.4 + Math.random() * 2.2) + 's';
            h.style.animationDelay = (-Math.random() * 3) + 's';
            z.appendChild(h);
          }
        } }
    ];

    /* ---------- Abspielen ---------- */
    var laeuft = false, uhren = [];
    function stopp() {
      uhren.forEach(clearTimeout); uhren = [];
      var f = document.getElementById('film');
      if (f) { f.classList.remove('an'); setTimeout(function () { try { f.remove(); } catch (e) {} }, 520); }
      laeuft = false;
      try { if (window.MUSIK) MUSIK.stopp(); } catch (e) {}
      try { localStorage.setItem('oliviaFilmGesehen', '1'); } catch (e) {}
    }

    function spielen() {
      if (laeuft) return;
      laeuft = true;
      var f = document.createElement('div');
      f.id = 'film';
      f.innerHTML = '<div class="leiste"></div><div class="steuer">' +
                    '<button id="filmSkip">Überspringen ✕</button></div>';
      document.body.appendChild(f);
      gleichDanach(function () { f.classList.add('an'); });
      f.querySelector('#filmSkip').onclick = stopp;

      /* Das Titelthema läuft unter dem ganzen Film. */
      try { if (window.MUSIK && !MUSIK.stumm()) { MUSIK.weiter(); MUSIK.spielen(1); } } catch (e) {}

      var gesamt = SZENEN.reduce(function (a, s) { return a + s.dauer; }, 0);
      var leiste = f.querySelector('.leiste');
      leiste.style.transition = 'width ' + gesamt + 'ms linear';
      gleichDanach(function () { leiste.style.width = '100%'; });

      var t = 0;
      SZENEN.forEach(function (sz, nr) {
        uhren.push(setTimeout(function () {
          /* Saubere Ueberblendung: die alte Szene bleibt voll sichtbar,
             die neue blendet darueber ein. Wuerde die alte gleichzeitig
             ausblenden, schiene zwischendurch der dunkle Filmhintergrund
             durch und das Bild saeckte kurz ab. */
          var alt = f.querySelectorAll('.szene');
          var z = document.createElement('div');
          z.className = 'szene';
          z.innerHTML = '<div class="hg ' + sz.hg + '"></div><div class="inhalt"></div>';
          f.appendChild(z);
          gleichDanach(function () { z.classList.add('da'); });
          try { sz.bau(z); } catch (e) {}
          uhren.push(setTimeout(function () {
            for (var k = 0; k < alt.length; k++) { try { alt[k].remove(); } catch (e) {} }
          }, 800));
          if (!leise && !(window.MUSIK && MUSIK.laeuft())) akkord(sz.klang);
          if (nr === SZENEN.length - 1) {
            uhren.push(setTimeout(function () {
              if (window.OLIVIA && OLIVIA.konfetti) OLIVIA.konfetti(90);
              stopp();
            }, sz.dauer - 200));
          }
        }, t));
        t += sz.dauer;
      });
    }
    window.OLIVIA = window.OLIVIA || {};
    window.OLIVIA.film = spielen;

    /* Erst starten, wenn kein anderes Fenster (z. B. Passwort) offen ist. */
    function warteBisFrei(dann) {
      var versuche = 0;
      (function pruefe() {
        var offen = false;
        try {
          var kinder = document.body.children;
          for (var i = 0; i < kinder.length; i++) {
            var k = kinder[i];
            if (k.id === 'film' || k.id === 'oGruss' || k.id === 'oKonfetti') continue;
            var cs = getComputedStyle(k);
            if (cs.position === 'fixed' && (parseInt(cs.zIndex, 10) || 0) >= 1000 &&
                k.getBoundingClientRect().height > innerHeight * 0.4) { offen = true; break; }
          }
        } catch (e) {}
        if (!offen) { dann(); return; }
        if (++versuche > 150) return;        /* nach ~60 s aufgeben */
        setTimeout(pruefe, 400);
      })();
    }

    /* ---------- Knopf auf der Startseite ---------- */
    function knopf() {
      try {
        var ziel = document.querySelector('main') || document.body;
        var b = document.createElement('button');
        b.id = 'filmBtn';
        b.textContent = '🎬 Kleinen Film ansehen';
        b.style.cssText = 'display:block;margin:16px auto 0;border:0;border-radius:999px;padding:12px 24px;' +
          'font-size:15px;font-weight:800;cursor:pointer;font-family:inherit;color:#fff;' +
          'background:linear-gradient(135deg,#e0457b,#9b4fd0);box-shadow:0 6px 0 rgba(90,0,60,.25),0 12px 24px rgba(90,0,60,.3)';
        b.onclick = spielen;
        ziel.appendChild(b);
        var gesehen = null;
        try { gesehen = localStorage.getItem('oliviaFilmGesehen'); } catch (e) {}
        if (!gesehen && !leise) warteBisFrei(spielen);
      } catch (e) {}
    }

    if (/(^|\/)(index\.html)?$/.test(location.pathname.split('/').pop() || '')) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', knopf);
      else knopf();
    }
  } catch (e) {}
})();
