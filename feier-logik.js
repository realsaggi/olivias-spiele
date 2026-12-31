// Spielregeln für Pandolivia am Phoenixsee, Olivias Weihnachtsquest und Avas Weihnachtsquest.
// Ohne Anzeige, damit ein Bot jedes Level prüfen kann. Braucht weltreise-logik.js (Match-3) vorher.
(function (W) {
  'use strict';
  const { zufall } = W.REISE;

  /* ---------- Phoenixsee: 12 Level Match-3 (Regeln aus der Weltreise) ---------- */
  const SPA = [
    { art: 'match', farben: 5, zuege: 20, ziele: { 0: 20, 3: 20 } },
    { art: 'match', farben: 5, zuege: 23, ziele: { 1: 22, kiste: 0 }, kisten: ['.......', '.......', '.......', '.......', '.......', 'k.k.k.k', '.......', '.k.k.k.'] },
    { art: 'match', farben: 6, zuege: 25, ziele: { 5: 20, 0: 20 } },
    { art: 'match', boss: 'b_schaum', farben: 5, zuege: 18, hp: 170, wurf: 4, menge: 2, ziele: {} },
    { art: 'match', farben: 6, zuege: 25, ziele: { 4: 20, 2: 20 } },
    { art: 'match', farben: 6, zuege: 28, ziele: { 3: 18, kiste: 0 }, kisten: ['.......', '.......', '.......', '.......', 'k.....k', 'kk...kk', '.k.k.k.', 'k.k.k.k'] },
    { art: 'match', farben: 6, zuege: 32, ziele: { 1: 18, 2: 18, 4: 18 } },
    { art: 'match', boss: 'b_ofen', farben: 6, zuege: 24, hp: 185, wurf: 3, menge: 2, ziele: {} },
    { art: 'match', farben: 6, zuege: 34, ziele: { 5: 20, kiste: 0 }, kisten: ['.......', '.......', '.......', '.......', '.......', 'K.k.k.K', 'k.K.K.k', 'K.k.k.K'] },
    { art: 'match', farben: 6, zuege: 28, ziele: { 0: 22, 5: 22 } },
    { art: 'match', farben: 6, zuege: 36, ziele: { 3: 20, kiste: 0 }, kisten: ['.......', '.......', '.......', '.......', 'k..k..k', '.K.k.K.', 'k.k.k.k', 'K..k..K'] },
    { art: 'match', boss: 'b_ente', farben: 6, zuege: 27, hp: 205, wurf: 3, menge: 2, ziele: {} },
    // Zweite Nacht: festgefrorene Steine (e)
    { art: 'match', farben: 6, zuege: 28, ziele: { 4: 20, eis: 0 }, kisten: ['.......', '.......', '.......', '.......', 'e..e..e', '.......', 'e..e..e', '.......'] },
    { art: 'match', farben: 6, zuege: 27, ziele: { 1: 24, 5: 24 } },
    { art: 'match', farben: 6, zuege: 33, ziele: { eis: 0 }, kisten: ['.......', '.......', '.......', 'e.e.e.e', '.e.e.e.', 'e.e.e.e', '.e.e.e.', '.......'] },
    { art: 'match', farben: 6, zuege: 38, ziele: { 2: 18, kiste: 0 }, kisten: ['.......', '.......', '.......', 'k.....k', 'kK...Kk', '.k.k.k.', 'K.k.k.K', '.k.K.k.'] },
    { art: 'match', boss: 'b_walross', farben: 6, zuege: 28, hp: 230, wurf: 2, menge: 2, ziele: {} },
    { art: 'match', farben: 6, zuege: 36, ziele: { eis: 0, kiste: 0 }, kisten: ['.......', '.......', '.......', '.e.e.e.', 'k..e..k', 'k.k.k.k', '.K.e.K.', 'k.k.k.k'] },
    { art: 'match', farben: 6, zuege: 25, ziele: { 0: 23, 2: 23, 3: 23 } },
    { art: 'match', farben: 6, zuege: 34, ziele: { 5: 26, eis: 0 }, kisten: ['.......', '.......', 'e.....e', '.e...e.', 'e.e.e.e', '.e.e.e.', '..e.e..', '...e...'] },
    { art: 'match', farben: 6, zuege: 40, ziele: { 1: 16, eis: 0, kiste: 0 }, kisten: ['.......', '.......', '.e...e.', 'e.....e', 'K.k.k.K', 'k.e.e.k', '.K.k.K.', 'k.k.k.k'] },
    { art: 'match', boss: 'b_koi', farben: 6, zuege: 31, hp: 255, wurf: 2, menge: 3, frost: 1, ziele: {} },
  ];

  SPA.forEach((L) => { if (L.kisten) L.ziele.kiste = L.kisten.join('').replace(/[^kK]/g, '').length; if (L.kisten && 'eis' in L.ziele) L.ziele.eis = L.kisten.join('').replace(/[^e]/g, '').length; if (L.kisten && !L.ziele.kiste) delete L.ziele.kiste; }); // Ziel = genau die Kisten auf dem Brett

  /* ---------- Olivias Weihnachtsquest: durchhalten, bis die Zeit um ist ---------- */
  const DINGE = ['kekse', 'kakao', 'geschenk', 'kugel', 'decke', 'fern'];
  const WER = {
    jan: { x: 13, y: 20, geduld: 10.5 },        // überlegt es sich mittendrin anders
    stefania: { x: 38, y: 20, geduld: 16 },   // will immer zwei Sachen
    wolfgang: { x: 63, y: 20, geduld: 12.5 },   // wirft beim Warten Socken auf die Ablagen
    bambus: { x: 38, y: 20, geduld: 14 },     // Doktor Bambus bestellt ruhig eine Sache nach der anderen (Gute Besserung)
    klee: { x: 87, y: 20, geduld: 12 },       // drängelt: solange er wartet, läuft allen anderen die Zeit schneller weg
    ava: { x: 87, y: 20, geduld: 1e9 },       // schreit; das kostet Nerven, bis jemand sie tröstet
  };
  const ORT = { kekse: [17, 58], kakao: [50, 58], geschenk: [83, 58], kugel: [17, 87], decke: [50, 87], fern: [83, 87] };
  const HAUS = [
    { dauer: 40, takt: 5.5, wer: ['jan'], helfer: 1 },
    { dauer: 45, takt: 5, wer: ['jan', 'stefania'], helfer: 1 },
    { dauer: 50, takt: 4.6, wer: ['jan', 'stefania', 'ava'], helfer: 1 },
    { dauer: 55, takt: 4.2, wer: ['jan', 'wolfgang', 'ava'], helfer: 1 },
    { dauer: 60, takt: 3.9, wer: ['jan', 'stefania', 'wolfgang'], helfer: 1 },
    { dauer: 65, takt: 3.6, wer: ['jan', 'stefania', 'wolfgang', 'ava'], helfer: 2 },
    { dauer: 70, takt: 3.4, wer: ['jan', 'stefania', 'wolfgang', 'ava'], helfer: 3 },
    { dauer: 75, takt: 3.3, wer: ['jan', 'stefania', 'wolfgang', 'ava'], helfer: 3 },
    // Silvester und Neujahr: Herr Klee drängelt, Stefania will drei Sachen (viel), alle sind ungeduldiger (eile)
    { dauer: 60, takt: 4.1, wer: ['jan', 'stefania', 'klee'], helfer: 2 },
    { dauer: 65, takt: 3.7, wer: ['jan', 'stefania', 'wolfgang', 'klee'], helfer: 2 },
    { dauer: 65, takt: 3.9, wer: ['jan', 'stefania', 'ava'], helfer: 2, viel: 3 },
    { dauer: 70, takt: 3.1, wer: ['klee', 'stefania', 'wolfgang', 'ava'], platz: { klee: 13 }, helfer: 3 },
    { dauer: 80, takt: 3.3, wer: ['jan', 'stefania', 'wolfgang', 'klee'], helfer: 3 },
    { dauer: 70, takt: 3.6, wer: ['jan', 'stefania', 'klee'], helfer: 2, viel: 3 },
    { dauer: 75, takt: 3.3, wer: ['jan', 'stefania', 'wolfgang', 'ava'], helfer: 3, eile: .94 },
    { dauer: 75, takt: 3.3, wer: ['klee', 'stefania', 'wolfgang', 'ava'], platz: { klee: 13 }, helfer: 3, viel: 3 },
    { dauer: 80, takt: 2.9, wer: ['jan', 'stefania', 'wolfgang', 'klee'], helfer: 4, viel: 3 },
    { dauer: 90, takt: 3.1, wer: ['jan', 'stefania', 'wolfgang', 'klee'], helfer: 4, viel: 3, eile: .96 },
  ];
  const Haus = {
    wo: (L, id) => (L.platz && L.platz[id]) || WER[id].x, geduld: (L, id) => WER[id].geduld * (L.eile || 1),
    DINGE, WER, ORT, TEMPO: 48, HAND: 2,
    start: (L, saat) => ({ L, t: 0, nerven: 100, x: 50, y: 44, r: zufall(saat), w: {}, hand: [], plan: [], tun: 0, helfer: L.helfer, bedient: 0, naechst: 1.2, socken: {}, letzter: '', aus: '', ev: [] }),
    tippe(S, art, id) { // art: 'wer' oder 'ding'
      if (S.aus || S.plan.length > 3) return false; if (art === 'wer' && !S.w[id]) return false;
      S.plan.push({ art, id }); return true;
    },
    weg(S, k) { if (S.hand[k]) S.hand.splice(k, 1); },
    wunsch(S, ohne) { const l = DINGE.filter((d) => d !== ohne); return l[Math.floor(S.r() * l.length)]; },
    zufrieden(S, id) { delete S.w[id]; S.bedient++; S.nerven = Math.min(100, S.nerven + 3); S.ev.push(['froh', id]); if (S.bedient % 7 === 0) { S.helfer++; S.ev.push(['helfer']); } },
    martin(S) { // hilft sofort bei dem, was am dringendsten ist
      if (S.aus || S.helfer < 1) return false; const da = Object.keys(S.w); if (!da.length) return false;
      const id = S.w.ava ? 'ava' : da.sort((a, b) => S.w[a].rest / this.geduld(S.L, a) - S.w[b].rest / this.geduld(S.L, b))[0];
      S.helfer--; S.plan = S.plan.filter((p) => p.id !== id); this.zufrieden(S, id); S.nerven = Math.min(100, S.nerven + 8); S.ev.push(['martin', id]); return true;
    },
    da(S, p) { // Olivia ist angekommen
      if (p.art === 'ding') {
        if (S.socken[p.id]) { S.tun = .7; delete S.socken[p.id]; S.ev.push(['sauber', p.id]); return; }
        if (S.hand.length >= this.HAND) return S.ev.push(['voll']); S.hand.push(p.id); S.tun = .18; return S.ev.push(['nimm', p.id]);
      }
      const g = S.w[p.id]; if (!g) return; if (p.id === 'ava') { S.tun = 1.1; return this.zufrieden(S, 'ava'); }
      const vor = g.will.length; g.will = g.will.filter((d) => { const k = S.hand.indexOf(d); if (k < 0) return true; S.hand.splice(k, 1); return false; });
      if (!g.will.length) return this.zufrieden(S, p.id); if (g.will.length < vor) { g.rest = Math.min(this.geduld(S.L, p.id), g.rest + 5); S.ev.push(['teil', p.id]); } else S.ev.push(['falsch', p.id]);
    },
    schritt(S, dt) {
      if (S.aus) return; S.t += dt; const L = S.L;
      if (S.tun > 0) S.tun -= dt;
      else if (S.plan.length) {
        const p = S.plan[0], [zx, zy] = p.art === 'ding' ? ORT[p.id] : [this.wo(L, p.id), 41], dx = zx - S.x, dy = zy - S.y, w = Math.hypot(dx, dy), s = this.TEMPO * dt;
        if (w <= s) { S.x = zx; S.y = zy; S.plan.shift(); this.da(S, p); } else { S.x += dx / w * s; S.y += dy / w * s; }
      }
      for (const id of Object.keys(S.w)) {
        const g = S.w[id]; g.rest -= dt * (S.w.klee && id !== 'klee' ? 1.4 : 1); g.t += dt;
        if (id === 'ava') { S.nerven -= (2.6 + g.t * .3) * dt; continue; }
        if (id === 'jan' && !g.um && g.um !== 0 && g.rest < WER.jan.geduld * .55) { g.um = 0; if (S.r() < .5 && !S.hand.includes(g.will[0])) { g.um = 1; g.will = [this.wunsch(S, g.will[0])]; g.rest += 3; S.ev.push(['anders', 'jan']); } }
        if (id === 'wolfgang' && (g.wurf -= dt) <= 0) { g.wurf = 5; const frei = DINGE.filter((d) => !S.socken[d]); if (frei.length > 4) { const d = frei[Math.floor(S.r() * frei.length)]; S.socken[d] = 1; S.ev.push(['socke', d]); } }
        if (g.rest <= 0) { delete S.w[id]; S.nerven -= L.sauer || 17; S.ev.push(['sauer', id]); }
      }
      if ((S.naechst -= dt) <= 0) {
        const frei = L.wer.filter((w) => !S.w[w] && (w !== S.letzter || L.wer.length === 1));
        if (frei.length) { const id = frei[Math.floor(S.r() * frei.length)], a = this.wunsch(S), zwei = [a, this.wunsch(S, a)]; if (id === 'stefania' && L.viel > 2) { const l = DINGE.filter((d) => !zwei.includes(d)); zwei.push(l[Math.floor(S.r() * l.length)]); } S.letzter = id; S.w[id] = { will: id === 'ava' ? [] : id === 'stefania' ? zwei : [a], rest: this.geduld(L, id) + (id === 'stefania' && L.viel > 2 ? 6 : 0), t: 0, wurf: 3 }; S.ev.push(['neu', id]); }
        S.naechst = L.takt * (.8 + S.r() * .4);
      }
      if (S.nerven <= 0) { S.nerven = 0; S.aus = 'verloren'; } else if (S.t >= L.dauer) S.aus = 'sieg';
    },
    sterne: (S) => S.nerven >= 70 ? 3 : S.nerven >= 40 ? 2 : 1,
    bot(S) { // plant wie ein aufmerksamer Mensch: Ava zuerst, dann das Dringendste
      if (S.plan.length || S.tun > 0) return; const g = Object.keys(S.w).filter((w) => w !== 'ava').sort((a, b) => S.w[a].rest - S.w[b].rest);
      if (S.w.ava) { if (S.helfer) return this.martin(S); return this.tippe(S, 'wer', 'ava'); }
      if (S.nerven < 45 && S.helfer && g.length) return this.martin(S);
      if (!g.length) return; const will = S.w[g[0]].will, fehlt = will.filter((d) => !S.hand.includes(d)); if (S.hand.length >= this.HAND && S.hand.every((d) => will.includes(d))) return this.tippe(S, 'wer', g[0]);
      if (!fehlt.length) return this.tippe(S, 'wer', g[0]); const unnuetz = S.hand.findIndex((d) => !will.includes(d)); if (S.hand.length >= this.HAND && unnuetz >= 0) this.weg(S, unnuetz); this.tippe(S, 'ding', fehlt[0]);
    },
  };

  /* ---------- Avas Weihnachtsquest: fünf Aufgaben in zwei Runden, dann Heimfahrt ---------- */
  const AVA = [
    { art: 'puzzle', B: 3, bild: 'puzzle1' },
    { art: 'fahrt', wagen: 'feuerwehr', bg: 'wiese', zeilen: 16, v: 26, herzen: 4 },
    { art: 'sprung', bg: 'wiese', ziel: 7, v: 24, herzen: 4, maulwurf: .2 },
    { art: 'kochen', laengen: [2, 3, 4], fehler: 3 },
    { art: 'baum', paare: 6, versuche: 14 },
    { art: 'puzzle', B: 4, bild: 'puzzle2' },
    { art: 'fahrt', wagen: 'feuerwehr', bg: 'wiese', zeilen: 26, v: 32, herzen: 3 },
    { art: 'sprung', bg: 'wiese', ziel: 11, v: 28, herzen: 3, maulwurf: .33 },
    { art: 'kochen', laengen: [3, 4, 5, 6], fehler: 3 },
    { art: 'baum', paare: 8, versuche: 20 },
    { art: 'fahrt', wagen: 'auto', bg: 'strasse', zeilen: 34, v: 35, herzen: 3 },
    // Schneetage: größere Puzzles, Rezepte rückwärts, schnellere Abfahrten
    { art: 'puzzle', B: 5, bild: 'puzzle3' },
    { art: 'fahrt', wagen: 'schlitten', bg: 'piste', zeilen: 34, v: 38, herzen: 3 },
    { art: 'sprung', bg: 'schnee', schnee: 1, ziel: 13, v: 31, herzen: 3, maulwurf: .36 },
    { art: 'kochen', laengen: [3, 4, 5], fehler: 3, rueck: 1 },
    { art: 'baum', paare: 10, versuche: 25 },
    { art: 'puzzle', B: 6, bild: 'puzzle4' },
    { art: 'fahrt', wagen: 'feuerwehr', bg: 'schnee', zeilen: 42, v: 41, herzen: 3 },
    { art: 'sprung', bg: 'schnee', schnee: 1, ziel: 16, v: 34, herzen: 3, maulwurf: .42 },
    { art: 'kochen', laengen: [4, 5, 6, 6], fehler: 3, rueck: 1 },
    { art: 'baum', paare: 12, versuche: 31 },
    { art: 'fahrt', wagen: 'schlitten', bg: 'piste', zeilen: 54, v: 45, herzen: 3 },
  ];
  const Puzzle = {
    start(L, saat) { const r = zufall(saat), n = L.B * L.B, f = Array.from({ length: n }, (_, i) => i); do { for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; } } while (f.filter((x, i) => x === i).length > 1); return { L, f, zuege: 0 }; },
    tausche(S, a, b) { [S.f[a], S.f[b]] = [S.f[b], S.f[a]]; S.zuege++; }, fertig: (S) => S.f.every((x, i) => x === i),
    sterne: (S) => S.zuege <= S.f.length * 1.15 ? 3 : S.zuege <= S.f.length * 1.8 ? 2 : 1,
  };
  const Fahrt = { // drei Spuren; in jeder Zeile bleibt mindestens eine erreichbare Spur frei
    ABSTAND: 30,
    start(L, saat) {
      const r = zufall(saat); let weg = 1; const z = [];
      for (let i = 0; i < L.zeilen; i++) { weg = Math.max(0, Math.min(2, weg + Math.floor(r() * 3) - 1)); z.push({ d: 70 + i * this.ABSTAND, f: [0, 1, 2].map((s) => s === weg ? (r() < .7 ? 'stern' : '') : r() < .62 ? (r() < .5 ? 'huetchen' : 'stein') : '') }); }
      return { L, z, d: 0, spur: 1, herzen: L.herzen, sterne: 0, alle: z.filter((q) => q.f.includes('stern')).length, aus: '', ev: [] };
    },
    schritt(S, dt) {
      if (S.aus) return; const alt = S.d; S.d += S.L.v * dt;
      S.z.forEach((q) => { if (q.d > alt && q.d <= S.d) { const a = q.f[S.spur]; if (a === 'stern') { S.sterne++; q.f[S.spur] = ''; S.ev.push('stern'); } else if (a) { S.herzen--; q.f[S.spur] = ''; S.ev.push('rums'); } } });
      if (S.herzen <= 0) S.aus = 'verloren'; else if (S.d > S.z[S.z.length - 1].d + 25) S.aus = 'sieg';
    },
    sterne: (S) => Math.max(1, 3 - (S.L.herzen - S.herzen > 1 ? 1 : 0) - (S.sterne < S.alle * .7 ? 1 : 0)),
  };
  const Sprung = { // Ava steht bei x = 0, alles andere kommt von rechts
    DAUER: .8,
    start: (L, saat) => ({ L, r: zufall(saat), o: [], naechst: 55, luft: 0, treffer: 0, herzen: L.herzen, d: 0, aus: '', ev: [] }),
    spring(S) { if (S.luft > 0 || S.aus) return false; S.luft = this.DAUER; return true; },
    hoehe(S) { const q = 1 - S.luft / this.DAUER; return S.luft > 0 ? 4 * q * (1 - q) : 0; },
    schritt(S, dt) {
      if (S.aus) return; const s = S.L.v * dt; S.d += s; S.o.forEach((o) => { o.x -= s; });
      if ((S.naechst -= s) <= 0) { S.o.push({ x: 100, art: S.r() < S.L.maulwurf ? 'maulwurf' : 'pfuetze', id: Math.round(S.d * 10) }); S.naechst = S.L.v * (1.35 + S.r() * .8); }
      if (S.luft > 0 && (S.luft -= dt) <= 0) { const p = S.o.find((o) => o.art === 'pfuetze' && !o.weg && Math.abs(o.x) < 9); if (p) { p.weg = 1; S.treffer++; S.ev.push('platsch'); } else S.ev.push('plumps'); }
      S.o.forEach((o) => { if (o.art === 'maulwurf' && !o.weg && Math.abs(o.x) < 5 && this.hoehe(S) < .35) { o.weg = 1; S.herzen--; S.ev.push('autsch'); } });
      S.o = S.o.filter((o) => o.x > -40); if (S.herzen <= 0) S.aus = 'verloren'; else if (S.treffer >= S.L.ziel) S.aus = 'sieg';
    },
    sterne: (S) => Math.max(1, 3 - (S.L.herzen - S.herzen)),
  };
  const ZUTAT = ['nudeln', 'tomate', 'topf', 'kaese', 'loeffel', 'kohl'], SCHMUCK = ['kugel', 'stern', 'schleife', 'kerze', 'glocke', 'zucker', 'engel', 'panda', 'schlitten', 'muetze', 'schneemann', 'stiefel'];
  const Kochen = {
    ZUTAT, start: (L, saat) => { const r = zufall(saat); return { L, runde: 0, k: 0, fehler: 0, folgen: L.laengen.map((n) => { const f = []; while (f.length < n) { const z = Math.floor(r() * 6); if (z !== f[f.length - 1]) f.push(z); } return f; }), aus: '' }; },
    nimm(S, z) { const f = S.folgen[S.runde]; if (this.soll(S) !== z) { S.fehler++; S.k = 0; if (S.fehler >= S.L.fehler) S.aus = 'verloren'; return 'falsch'; } if (++S.k < f.length) return 'gut'; S.k = 0; if (++S.runde >= S.folgen.length) S.aus = 'sieg'; return 'runde'; },
    soll: (S) => { const f = S.folgen[S.runde]; return S.L.rueck ? f[f.length - 1 - S.k] : f[S.k]; }, // rueck = Rezept von hinten nach vorn
    sterne: (S) => 3 - S.fehler,
  };
  const Baum = {
    SCHMUCK, start(L, saat) { const r = zufall(saat), k = Array.from({ length: L.paare * 2 }, (_, i) => i >> 1); for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; } return { L, k, weg: k.map(() => false), versuche: L.versuche, aus: '' }; },
    paar(S, a, b) { S.versuche--; const ok = S.k[a] === S.k[b]; if (ok) S.weg[a] = S.weg[b] = true; if (S.weg.every(Boolean)) S.aus = 'sieg'; else if (S.versuche <= 0) S.aus = 'verloren'; return ok; },
    sterne: (S) => S.versuche >= S.L.versuche * .3 ? 3 : S.versuche >= S.L.versuche * .12 ? 2 : 1,
  };
  /* ---------- Gute Besserung, Ava: Pflege-Level (Regeln wie Weihnachtsquest) gemischt mit Tauschen, Suppe, Puzzle ---------- */
  const KARTEN = ['tee', 'zitrone', 'herz', 'teddy', 'buch', 'decke', 'honig', 'taschentuch', 'suppe', 'waermflasche', 'schal', 'kissen'];
  const PFLEGE = [
    { art: 'haus', pflege: 1, hilfe: 'pflege', dauer: 40, takt: 5.2, sauer: 50, wer: ['bambus'], helfer: 1 },
    { art: 'match', farben: 5, zuege: 20, ziele: { 0: 20, 1: 20 } },
    { art: 'kochen', laengen: [3, 4, 5], fehler: 3, fuer: 'Olivia' },
    { art: 'haus', pflege: 1, hilfe: 'kuscheln', dauer: 45, takt: 4.6, wer: ['bambus', 'ava'], helfer: 1 },
    { art: 'puzzle', B: 4, bild: 'pflege/puzzle2' },
    { art: 'match', boss: 'b_schnupfi', farben: 5, zuege: 19, hp: 175, wurf: 4, menge: 2, ziele: {} },
    { art: 'haus', pflege: 1, hilfe: 'jan', dauer: 55, takt: 4.2, wer: ['jan', 'bambus', 'ava'], helfer: 1 },
    { art: 'match', farben: 6, zuege: 28, ziele: { 1: 18, kiste: 0 }, kisten: ['.......', '.......', '.......', '.......', 'k.....k', 'kk...kk', '.k.k.k.', 'k.k.k.k'] },
    { art: 'baum', paare: 10, versuche: 25, karten: KARTEN, leer: 'Doktor Bambus hat die Karten auch vergessen. Er sagt, das ist normal.' },
    { art: 'haus', pflege: 1, hilfe: 'wolfgang', dauer: 60, takt: 3.9, wer: ['jan', 'wolfgang', 'ava'], helfer: 2 },
    { art: 'match', farben: 6, zuege: 35, ziele: { 2: 18, eis: 0 }, kisten: ['.......', '.......', '.......', '.......', 'e..e..e', '.e...e.', 'e..e..e', '.......'] },
    { art: 'kochen', laengen: [3, 4, 5], fehler: 3, rueck: 1, fuer: 'Olivia' },
    { art: 'match', boss: 'b_schnupfi', farben: 6, zuege: 29, hp: 220, wurf: 3, menge: 2, frost: 1, ziele: {} },
    { art: 'haus', pflege: 1, hilfe: 'stefania', dauer: 70, takt: 3.5, wer: ['jan', 'stefania', 'wolfgang', 'ava'], helfer: 3 },
    { art: 'puzzle', B: 5, bild: 'pflege/puzzle1' },
    { art: 'sprung', bg: 'schnee', schnee: 1, ziel: 12, v: 30, herzen: 3, maulwurf: .33 },
    { art: 'match', farben: 5, zuege: 26, ziele: { 0: 24, 2: 30 } },
  ];
  [...PFLEGE].forEach((L) => { if (!L.kisten) return; const z = L.kisten.join(''); if ('kiste' in L.ziele) L.ziele.kiste = z.replace(/[^kK]/g, '').length; if ('eis' in L.ziele) L.ziele.eis = z.replace(/[^e]/g, '').length; });
  W.FEIERLOGIK = { SPA, HAUS, AVA, PFLEGE, Haus, Puzzle, Fahrt, Sprung, Kochen, Baum };
})(typeof window !== 'undefined' ? window : globalThis);
