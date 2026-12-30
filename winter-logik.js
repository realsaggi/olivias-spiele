// Spielregeln der drei Winterspiele – ohne Anzeige, damit ein Bot alle Level prüfen kann.
// Jedes Level entsteht aus einer fertigen Lösung (loesung) und ist deshalb immer schaffbar.
(function (W) {
  'use strict';
  const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mischeNah = (a, weite, r) => a.map((x, i) => [i + r() * weite, x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  const boss = (i) => i % 5 === 4;

  /* ---------- 1. Panda-Karawane: Pandas tragen freiliegende Eiswürfel ihrer Farbe weg ---------- */
  const Karawane = {
    saat: [0, 0, 0, 13, 5, 6, 0, 0, 10, 4, 0, 36, 18, 2, 23, 4, 0, 36, 38, 13, 4, 24, 14, 27, 36, 12, 28, 13, 34, 0, 92, 0, 128, 0, 12, 71, 147, 37, 0, 126], // je Level die Variante mit dem passenden Schwierigkeitsgrad, vorab per Bot ausgesucht
    groesse: (i) => i > 34 ? 18 : i > 29 ? 17 : Math.min(16, 10 + Math.floor(i / 4)),
    farben: (i) => Math.min(7, 3 + Math.floor(i / 4)),
    frei(g, N, c) { // unterster freiliegender Würfel der Farbe c
      for (let y = N - 1; y >= 0; y--) for (let x = 0; x < N; x++) {
        const k = y * N + x; if (g[k] !== c) continue;
        if (!x || !y || x === N - 1 || y === N - 1 || g[k - 1] < 0 || g[k + 1] < 0 || g[k - N] < 0 || g[k + N] < 0) return k;
      }
      return -1;
    },
    bau(i, g, N, saat) {
      const r = rng(9176 + i * 7919 + 101 * (saat ?? this.saat[i] ?? 0)), h = g.slice(), folge = [], spalten = i < 3 ? 3 : i < 14 ? 4 : i < 30 ? 5 : i < 35 ? 4 : 3; // Profi-Level: weniger Spalten, also weniger Auswahl
      while (h.some((c) => c >= 0)) {
        const da = [...new Set(h.filter((c) => c >= 0))].filter((c) => this.frei(h, N, c) >= 0);
        let c = da[Math.floor(r() * da.length)];
        if (folge.length && da.length > 1 && c === folge[folge.length - 1].c) c = da.find((x) => x !== c);
        const soll = 6 + Math.floor(r() * 9); let n = 0, k;
        while (n < soll && (k = this.frei(h, N, c)) >= 0) { h[k] = -1; n++; }
        folge.push({ c, n });
      }
      const plaetze = i < 4 ? 4 : i < 12 ? 3 : 2;
      // Gruppen gleicher Farbe zusammenlegen: Sie müssen dann im Schnee warten, bis innen wieder etwas frei wird.
      let kette = folge;
      for (let z = 0; z < (i > 29 ? 500 : 10 + i * 6); z++) {
        const a = Math.floor(r() * kette.length), b = kette.findIndex((f, k) => k > a && f.c === kette[a].c);
        if (b < 0 || kette[a].n + kette[b].n > (i > 29 ? 60 : 14 + i)) continue;
        const neu = kette.map((f) => ({ ...f })); neu[a].n += neu[b].n; neu.splice(b, 1);
        if (this.geht(neu, g, N, plaetze)) kette = neu;
      }
      const sp = Array.from({ length: spalten }, () => []), loesung = [];
      kette.forEach((f) => { // eher kurze Spalten füllen, Reihenfolge je Spalte bleibt erhalten
        const w = sp.map((s, j) => [s.length + r() * 3, j]).sort((x, y) => x[0] - y[0])[0][1]; sp[w].push({ c: f.c, n: f.n }); loesung.push(w);
      });
      return { N, g: g.slice(), spalten: sp, plaetze, loesung };
    },
    arbeite(h, N, da) { // alle wartenden Gruppen räumen so viel wie möglich; fertige gehen
      for (let los = true; los;) { los = false; for (const q of da.slice()) { if (da.find((x) => x.c === q.c) !== q) continue; const k = this.frei(h, N, q.c); if (k >= 0) { h[k] = -1; los = true; if (!--q.n) da.splice(da.indexOf(q), 1); } } }
    },
    geht(kette, g, N, plaetze) {
      const h = g.slice(), da = [];
      for (const f of kette) { da.push({ ...f }); this.arbeite(h, N, da); if (da.length >= plaetze) return false; }
      return !h.some((c) => c >= 0);
    },
  };

  /* ---------- 2. Schrauben-Schloss: farbige Schrauben in passende Kisten, 3 je Kiste ---------- */
  const drin = (p, x, y, rand) => {
    if (p.t === 'c') return Math.hypot(x - p.x, y - p.y) < p.r + rand;
    const a = -p.a * Math.PI / 180, dx = x - p.x, dy = y - p.y, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a);
    return Math.abs(u) < p.w / 2 + rand && Math.abs(v) < p.h / 2 + rand;
  };
  const Schrauben = {
    B: 330, H: 350, loecher: 5, offen: 2,
    verdeckt(L, s) { return L.platten.some((p, k) => k > s.p && !p.weg && drin(p, s.x, s.y, 7)); },
    saat: [15, 18, 12, 10, 6, 9, 3, 9, 4, 15], // ab Level 31: Variante mit passendem Schwierigkeitsgrad, vorab per Bot ausgesucht
    bau(i, saat) {
      for (let v = 1000 * (saat ?? this.saat[i - 30] ?? 0); ; v++) {
        const r = rng(4211 + i * 6007 + v * 131), n = i > 29 ? 18 + Math.floor((i - 30) / 3) : Math.min(17, 4 + Math.floor(i * .45) + (boss(i) ? 1 : 0)), farb = Math.min(7, 3 + Math.floor(i / 4));
        const platten = [], schrauben = [];
        for (let k = 0; k < n; k++) {
          let p, ps, ok = false;
          for (let z = 0; z < 60 && !ok; z++) {
            if (r() < .24) { const R = 36 + r() * 22; p = { t: 'c', r: R }; ps = [0, 1, 2].map((j) => { const a = j * 2.094 + r() * .3; return [Math.cos(a) * (R - 18), Math.sin(a) * (R - 18)]; }); }
            else { const lang = r() < .5, w = lang ? 130 + r() * 90 : 84 + r() * 50, h = lang ? 38 + r() * 10 : 74 + r() * 40; p = { t: 'r', w, h, a: Math.round((r() * 12 - 6) + (r() < .35 ? 90 : r() < .3 ? 45 : 0)) }; ps = lang ? [[-w / 2 + 19, 0], [w / 2 - 19, 0]] : [[-w / 2 + 18, -h / 2 + 18], [w / 2 - 18, -h / 2 + 18], [w / 2 - 18, h / 2 - 18], [-w / 2 + 18, h / 2 - 18]].slice(0, r() < .6 ? 4 : 3); }
            const a = (p.a || 0) * Math.PI / 180, rx = p.t === 'c' ? p.r : (Math.abs(p.w * Math.cos(a)) + Math.abs(p.h * Math.sin(a))) / 2, ry = p.t === 'c' ? p.r : (Math.abs(p.w * Math.sin(a)) + Math.abs(p.h * Math.cos(a))) / 2;
            p.x = rx + 4 + r() * Math.max(0, this.B - 2 * rx - 8); p.y = ry + 4 + r() * Math.max(0, this.H - 2 * ry - 8);
            ps = ps.map(([u, w2]) => [p.x + u * Math.cos(a) - w2 * Math.sin(a), p.y + u * Math.sin(a) + w2 * Math.cos(a)]);
            ok = rx * 2 < this.B - 8 && ry * 2 < this.H - 8 && ps.every(([x, y]) => schrauben.every((s) => Math.hypot(s.x - x, s.y - y) > 27));
          }
          if (!ok) continue;
          p.f = Math.floor(r() * 5); platten.push(p); ps.forEach(([x, y]) => schrauben.push({ x, y, p: platten.length - 1 }));
        }
        for (let z = platten.length - 1; schrauben.length % 3 && z >= 0; z--) { // auf ein Vielfaches von 3 kürzen, jede Platte behält mindestens eine
          const e = schrauben.map((s, j) => s.p === z ? j : -1).filter((j) => j >= 0); if (e.length > 1) schrauben.splice(e[e.length - 1], 1);
        }
        if (schrauben.length % 3) continue;
        const L = { platten, schrauben, loecher: i > 29 ? 4 : this.loecher, offen: this.offen };
        const weg = new Set(), folge = [];
        while (folge.length < schrauben.length) {
          const da = schrauben.map((s, j) => j).filter((j) => !weg.has(j) && !this.verdeckt(L, schrauben[j]));
          const j = da[Math.floor(r() * da.length)]; weg.add(j); folge.push(j);
          const p = schrauben[j].p; if (schrauben.every((s, q) => s.p !== p || weg.has(q))) platten[p].weg = true;
        }
        platten.forEach((p) => { p.weg = false; });
        const kisten = []; for (let k = 0; k < schrauben.length / 3; k++) { let c; do c = Math.floor(r() * farb); while (k && c === kisten[k - 1]); kisten.push(c); }
        for (let weite = Math.min(11, 2 + i * .4); weite >= 0; weite -= .5) {
          const marken = mischeNah(schrauben.map((_, k) => Math.floor(k / 3)), weite, r);
          folge.forEach((j, k) => { schrauben[j].c = kisten[marken[k]]; });
          const S = this.start({ ...L, kisten, loesung: folge });
          if (folge.every((j) => this.zug(S, j) !== 'voll') && S.rest === 0) return { ...L, kisten, loesung: folge };
        }
      }
    },
    start(L) { return { L, puffer: [], kisten: L.kisten.slice(0, L.offen).map((c) => ({ c, n: 0 })), naechste: L.offen, rest: L.schrauben.length, max: L.loecher }; },
    // liefert 'kiste', 'loch' oder 'voll' (verloren)
    zug(S, j) {
      const c = S.L.schrauben[j].c, k = S.kisten.find((x) => x && x.c === c && x.n < 3); S.rest--;
      if (k) { k.n++; this.nachschub(S); return 'kiste'; }
      S.puffer.push(c); return S.puffer.length >= S.max ? 'voll' : 'loch';
    },
    nachschub(S) {
      for (let neu = true; neu;) {
        neu = false;
        S.kisten.forEach((k, q) => { if (k && k.n >= 3) { S.kisten[q] = S.naechste < S.L.kisten.length ? { c: S.L.kisten[S.naechste++], n: 0 } : null; neu = true; } });
        S.kisten.forEach((k) => { while (k && k.n < 3 && S.puffer.includes(k.c)) { S.puffer.splice(S.puffer.indexOf(k.c), 1); k.n++; neu = true; } });
      }
    },
  };

  /* ---------- 3. Schlitten raus: ausparken, passende Pandas einsteigen lassen ---------- */
  const R = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const Schlitten = {
    zellen(s) { const [dx, dy] = R[s.d]; return Array.from({ length: s.l }, (_, k) => [s.x - dx * k, s.y - dy * k]); }, // x,y = Spitze
    weg(L, s) { const [dx, dy] = R[s.d], w = []; for (let x = s.x + dx, y = s.y + dy; x >= 0 && y >= 0 && x < L.B && y < L.H; x += dx, y += dy) w.push([x, y]); return w; },
    blocker(L, s, da) { for (const [x, y] of this.weg(L, s)) { const b = da.find((o) => o !== s && this.zellen(o).some(([a, c]) => a === x && c === y)); if (b) return b; } return null; },
    saat: [13, 2, 10, 0, 9, 15, 4, 18, 10, 9],
    bau(i, saat) {
      for (let v = 1000 * (saat ?? this.saat[i - 30] ?? 0); ; v++) {
        const r = rng(7703 + i * 5501 + v * 97), B = Math.min(9, 6 + Math.floor(i / 7)), H = Math.min(10, 6 + Math.floor(i / 5)), ziel = i > 29 ? 26 + Math.floor((i - 30) / 3) : Math.min(26, 6 + Math.floor(i * .75) + (boss(i) ? 2 : 0)), farb = Math.min(7, 3 + Math.floor(i / 4));
        const L = { B, H, plaetze: i < 5 ? 5 : i < 30 ? 4 : 3 }, da = [], voll = new Set();
        for (let z = 0; z < 2500 && da.length < ziel; z++) {
          const s = { x: Math.floor(r() * B), y: Math.floor(r() * H), d: Math.floor(r() * 4), l: r() < .62 ? 2 : 3, c: Math.floor(r() * farb) }, ze = this.zellen(s);
          if (ze.some(([x, y]) => x < 0 || y < 0 || x >= B || y >= H || voll.has(x + ',' + y)) || this.blocker(L, s, da)) continue;
          if (z < 1800 && da.length > 3 && this.weg(L, s).length < 1 && r() < .8) continue; // lieber von innen starten: mehr Knoten
          ze.forEach(([x, y]) => voll.add(x + ',' + y)); da.push(s);
        }
        if (da.length < ziel - 3) continue;
        const loesung = da.map((_, k) => da.length - 1 - k);
        const sitze = loesung.flatMap((k) => Array(da[k].l).fill(da[k].c)); // Zweiergruppen
        for (let weite = Math.min(6, 1 + i * .25); weite >= 0; weite -= .5) {
          const schlange = mischeNah(sitze, weite, r).flatMap((c) => [c, c]), X = { ...L, schlitten: da, schlange, loesung };
          if (this.spiele(X)) return X;
        }
      }
    },
    start(L) { return { L, da: L.schlitten.slice(), park: [], q: L.schlange.slice(), max: L.plaetze }; },
    einsteigen(S) { // ein Panda steigt ein; liefert den Schlitten oder null
      if (!S.q.length) return null;
      const s = S.park.find((p) => p.c === S.q[0] && p.voll < p.platz); if (!s) return null;
      S.q.shift(); s.voll++; if (s.voll === s.platz) S.park.splice(S.park.indexOf(s), 1);
      return s;
    },
    raus(S, s) { S.da.splice(S.da.indexOf(s), 1); const p = { c: s.c, platz: s.l * 2, voll: 0, s }; S.park.push(p); return p; },
    fest(S) { return S.q.length > 0 && S.park.length >= S.max && !S.park.some((p) => p.c === S.q[0]); },
    spiele(L) {
      const S = this.start(L);
      for (const k of L.loesung) { if (this.blocker(L, L.schlitten[k], S.da)) return false; this.raus(S, L.schlitten[k]); while (this.einsteigen(S)); if (this.fest(S)) return false; }
      return !S.q.length && !S.da.length;
    },
  };
  W.LOGIK = { rng, boss, Karawane, Schrauben, Schlitten, ANZAHL: 40 };
})(typeof window === 'undefined' ? globalThis : window);
