/* ============================================================
   musik.js – Ein kleines Titelthema für Olivias Spiele.
   Alles wird mit der Web Audio API erzeugt, keine Audiodatei.
   Die Töne werden auf der Uhr des AudioContext geplant, nicht
   mit setTimeout – nur so läuft die Melodie wirklich im Takt.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Tonhöhen ---------- */
  var T = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00,
    Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00,
    Bb5: 932.33, B5: 987.77, C6: 1046.50
  };

  /* "Olivia & Martin" – eine ruhige Ballade in F-Dur zum Tanzen.
     Eigene Melodie, 75 Schläge pro Minute, acht Takte. */
  var TAKT = 0.8;                              /* eine Viertelnote in Sekunden */
  var v = TAKT, h = TAKT * 2, p3 = TAKT * 3, g = TAKT * 4;

  var MELODIE = [
    ['A4', h],  ['C5', v],  ['F5', v],         /* Takt 1  – F   */
    ['F5', p3], ['E5', v],                     /* Takt 2  – Dm  */
    ['D5', h],  ['F5', v],  ['A5', v],         /* Takt 3  – B♭  */
    ['G5', h],  ['E5', h],                     /* Takt 4  – C   */
    ['F5', h],  ['A5', v],  ['C6', v],         /* Takt 5  – F   */
    ['A5', p3], ['G5', v],                     /* Takt 6  – Dm  */
    ['F5', h],  ['D5', v],  ['E5', v],         /* Takt 7  – B♭  */
    ['F5', g]                                  /* Takt 8  – F   */
  ];

  /* Ein Akkord je Takt, eine Oktave tiefer gespielt. */
  var AKKORDE = [
    ['F4', 'A4', 'C5'], ['D4', 'F4', 'A4'], ['Bb4', 'D5', 'F5'], ['C5', 'E5', 'G5'],
    ['F4', 'A4', 'C5'], ['D4', 'F4', 'A4'], ['Bb4', 'D5', 'F5'], ['F4', 'A4', 'C5']
  ];

  /* Grundton je Takt als weicher Bass. */
  var BASS = ['F4', 'D4', 'Bb4', 'C5', 'F4', 'D4', 'Bb4', 'F4'];

  var ctx = null, meister = null, laeuft = false, schleife = null;

  function an() {
    if (ctx) return ctx;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      meister = ctx.createGain();
      meister.gain.value = 0.9;
      meister.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }

  /* Ein Ton mit weichem An- und Abschwellen. */
  function ton(f, start, dauer, art, laut) {
    var o = ctx.createOscillator(), k = ctx.createGain();
    o.type = art || 'triangle';
    o.frequency.value = f;
    k.gain.setValueAtTime(0.0001, start);
    k.gain.exponentialRampToValueAtTime(laut, start + 0.05);          /* Anschlag */
    k.gain.exponentialRampToValueAtTime(laut * 0.6, start + dauer * 0.5);
    k.gain.exponentialRampToValueAtTime(0.0001, start + dauer * 0.98); /* Ausklang */
    o.connect(k); k.connect(meister);
    o.start(start); o.stop(start + dauer);
  }

  /* Plant das ganze Stück ab 'start' und liefert seine Länge. */
  function planen(start, laut) {
    var t = start, i;
    for (i = 0; i < MELODIE.length; i++) {
      var n = MELODIE[i];
      ton(T[n[0]], t, n[1] * 0.95, 'triangle', 0.075 * laut);
      t += n[1];
    }
    /* Begleitung liegt leiser darunter, ein Akkord je Takt. */
    for (i = 0; i < AKKORDE.length; i++) {
      var at = start + i * TAKT * 4;
      if (at >= t) break;
      AKKORDE[i].forEach(function (name, nr) {
        ton(T[name] / 2, at + nr * 0.02, TAKT * 3.6, 'sine', 0.028 * laut);
      });
    }
    /* Bass: Grundton zwei Oktaven tiefer, lang und weich. */
    for (i = 0; i < BASS.length; i++) {
      var bt = start + i * TAKT * 4;
      if (bt >= t) break;
      ton(T[BASS[i]] / 4, bt, TAKT * 3.8, 'sine', 0.05 * laut);
    }
    return t - start;
  }

  var API = {
    /* Spielt das Thema einmal. Gibt die Dauer in Millisekunden zurück. */
    spielen: function (laut) {
      if (!an() || API.stumm()) return 0;
      try {
        if (ctx.state === 'suspended') ctx.resume();
        laeuft = true;
        return planen(ctx.currentTime + 0.08, laut == null ? 1 : laut) * 1000;
      } catch (e) { return 0; }
    },
    /* Spielt das Thema leise in einer Schleife (für die Startseite). */
    schleife: function (laut) {
      if (API.stumm()) return;
      var dauer = API.spielen(laut == null ? 0.55 : laut);
      if (!dauer) return;
      clearTimeout(schleife);
      schleife = setTimeout(function () { API.schleife(laut); }, dauer + 1600);
    },
    stopp: function () {
      clearTimeout(schleife); schleife = null; laeuft = false;
      try { if (ctx) { meister.gain.cancelScheduledValues(ctx.currentTime);
        meister.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25); } } catch (e) {}
    },
    weiter: function () {
      try { if (meister) meister.gain.setTargetAtTime(0.9, ctx.currentTime, 0.2); } catch (e) {}
    },
    laeuft: function () { return laeuft; },
    stumm: function () { try { return localStorage.getItem('oliviaMusikAus') === '1'; } catch (e) { return false; } },
    stummSetzen: function (aus) {
      try { localStorage.setItem('oliviaMusikAus', aus ? '1' : '0'); } catch (e) {}
      if (aus) API.stopp(); else API.weiter();
    }
  };

  window.MUSIK = API;
})();
