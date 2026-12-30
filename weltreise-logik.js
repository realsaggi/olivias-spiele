// Spielregeln der Panda-Weltreise – ohne Anzeige, damit ein Bot alle Level prüfen kann.
// Braucht winter-logik.js (Regeln fürs Ausparken) vorher.
(function (W) {
  'use strict';
  const zufall = (s) => { const f = () => { f.s = f.s + 0x6D2B79F5 | 0; let t = Math.imul(f.s ^ f.s >>> 15, 1 | f.s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.s = s | 0; return f; };

  /* ---------- Reiseplan: Ticketpreise liegen immer unter dem, was man sicher verdient ---------- */
  const PUNKTE = { sieg: 100, stern: 25, nochmal: 25 };
  const ORTE = [
    { id: 'heim', preis: 0, level: [
      { art: 'match', farben: 5, zuege: 16, ziele: { 4: 18, 2: 18 } },
      { art: 'stau', saat: 11, B: 6, H: 6, ziel: 8, farb: 3, plaetze: 5 },
      { art: 'match', farben: 5, zuege: 20, ziele: { 3: 20, kiste: 7 }, kisten: ['.......', '.......', '.......', '.......', '.......', '..k.k..', '.k...k.', 'k..k..k'] }] },
    { id: 'insel', preis: 300, level: [
      { art: 'flug', saat: 21, strecke: 760, v: 21, brauch: 60, dichte: .5 },
      { art: 'match', farben: 6, steine: [6, 1, 2, 3, 0, 5], zuege: 21, ziele: { 0: 22, 4: 22 } },
      { art: 'suche', bild: 'such_insel' },
      { art: 'stau', saat: 23, B: 7, H: 7, ziel: 13, farb: 4, plaetze: 4 },
      { art: 'match', farben: 6, zuege: 25, ziele: { 1: 22, kiste: 14 }, kisten: ['.......', '.......', '.......', '.......', 'k.....k', 'kk...kk', 'k.k.k.k', '..kKk..'] },
      { art: 'match', boss: 'krabbe', farben: 5, zuege: 16, hp: 175, wurf: 3, menge: 2, ziele: {} }] },
    { id: 'asien', preis: 500, level: [
      { art: 'flug', saat: 31, strecke: 900, v: 24, brauch: 80, dichte: .7, moewen: 1 },
      { art: 'match', farben: 6, zuege: 30, ziele: { 0: 24, kiste: 13 }, kisten: ['.......', '.......', '.......', '.......', '.......', 'K.k.k.K', 'k.K.K.k', 'K.k.k.K'] },
      { art: 'suche', bild: 'such_asien' },
      { art: 'stau', saat: 33, B: 8, H: 8, ziel: 18, farb: 5, plaetze: 4 },
      { art: 'match', farben: 6, zuege: 24, ziele: { 1: 24, 3: 24, 5: 24 } },
      { art: 'match', boss: 'fuchs', farben: 6, zuege: 26, hp: 210, wurf: 3, menge: 2, ziele: {} }] },
    { id: 'afrika', preis: 600, level: [
      { art: 'flug', saat: 41, strecke: 1050, v: 27, brauch: 100, dichte: .85, moewen: 1 },
      { art: 'match', farben: 6, zuege: 28, ziele: { 2: 24, 4: 24, kiste: 6 }, kisten: ['.......', '.......', '.......', '.......', '.......', '.......', 'K.K.K.K', '..K.K..'] },
      { art: 'suche', bild: 'such_afrika' },
      { art: 'stau', saat: 43, B: 9, H: 9, ziel: 22, farb: 6, plaetze: 4 },
      { art: 'match', farben: 6, zuege: 36, ziele: { kiste: 24 }, kisten: ['.......', '.......', '.......', 'k.....k', 'kk...kk', 'kKk.kKk', 'kk.k.kk', 'K..k..K'] },
      { art: 'match', boss: 'hyaene', farben: 6, zuege: 27, hp: 220, wurf: 2, menge: 2, ziele: {} }] },
    { id: 'wolken', preis: 600, level: [
      { art: 'stau', saat: 53, B: 9, H: 10, ziel: 25, farb: 7, plaetze: 4 },
      { art: 'flug', boss: 'wolfgang', saat: 51, v: 27, hp: 16, dichte: .5 }] },
    // Zweite Reise: Wolfgang fliegt mit und sammelt Mutsterne
    { id: 'europa', preis: 250, level: [
      { art: 'flug', saat: 61, strecke: 1000, v: 27, brauch: 95, dichte: .8, moewen: 1 },
      { art: 'match', farben: 6, steine: [6, 1, 2, 3, 0, 5], zuege: 26, ziele: { 0: 26, 5: 26 } },
      { art: 'suche', bild: 'such_europa' },
      { art: 'stau', saat: 63, B: 8, H: 9, ziel: 21, farb: 6, plaetze: 4 },
      { art: 'match', farben: 6, zuege: 36, ziele: { 2: 20, kiste: 1 }, kisten: ['.......', '.......', '.......', '.......', '.k...k.', 'k.k.k.k', '.k.K.k.', 'K.k.k.K'] },
      { art: 'match', boss: 'gockel', farben: 6, zuege: 27, hp: 225, wurf: 3, menge: 2, ziele: {} }] },
    { id: 'nordamerika', preis: 550, level: [
      { art: 'flug', saat: 71, strecke: 1050, v: 28, brauch: 100, dichte: .85, moewen: 1 },
      { art: 'match', farben: 6, zuege: 30, ziele: { 1: 24, kiste: 1 }, kisten: ['.......', '.......', '.......', '.......', '.......', 'kk...kk', 'k.....k', 'K.....K'] },
      { art: 'suche', bild: 'such_nordamerika' },
      { art: 'stau', saat: 73, B: 9, H: 9, ziel: 23, farb: 6, plaetze: 4 },
      { art: 'match', farben: 6, zuege: 23, ziele: { 0: 22, 2: 22, 4: 22 } },
      { art: 'match', boss: 'waschbaer', farben: 6, zuege: 28, hp: 230, wurf: 3, menge: 3, ziele: {} }] },
    { id: 'suedamerika', preis: 550, level: [
      { art: 'flug', saat: 81, strecke: 1100, v: 28, brauch: 105, dichte: .9, moewen: 1 },
      { art: 'match', farben: 6, steine: [6, 1, 2, 3, 0, 5], zuege: 28, ziele: { 1: 28, 3: 28 } },
      { art: 'suche', bild: 'such_suedamerika' },
      { art: 'stau', saat: 83, B: 9, H: 9, ziel: 24, farb: 7, plaetze: 4 },
      { art: 'match', farben: 6, zuege: 26, ziele: { 4: 18, kiste: 1 }, kisten: ['.......', '.......', '.......', '..kkk..', '.k...k.', 'k.K.K.k', '.k...k.', '..kkk..'] },
      { art: 'match', boss: 'lama', farben: 6, zuege: 28, hp: 235, wurf: 2, menge: 2, ziele: {} }] },
    { id: 'australien', preis: 550, level: [
      { art: 'flug', saat: 91, strecke: 1150, v: 29, brauch: 110, dichte: .9, moewen: 1 },
      { art: 'match', farben: 6, zuege: 32, ziele: { 0: 20, 5: 20, kiste: 1 }, kisten: ['.......', '.......', '.......', '.......', '.......', 'k..k..k', 'K.k.k.K', 'k..k..k'] },
      { art: 'suche', bild: 'such_australien' },
      { art: 'stau', saat: 93, B: 9, H: 10, ziel: 25, farb: 7, plaetze: 4 },
      { art: 'match', farben: 6, zuege: 36, ziele: { kiste: 1 }, kisten: ['.......', '.......', '.......', '.......', 'k.....k', 'kK...Kk', 'k.k.k.k', 'K.k.k.K'] },
      { art: 'match', boss: 'kaenguru', farben: 6, zuege: 29, hp: 240, wurf: 2, menge: 2, ziele: {} }] },
    { id: 'antarktis', preis: 550, level: [
      { art: 'flug', saat: 101, strecke: 1200, v: 30, brauch: 115, dichte: .95, moewen: 1 },
      { art: 'match', farben: 6, zuege: 26, ziele: { 1: 24, 2: 24, 5: 24 } },
      { art: 'suche', bild: 'such_antarktis' },
      { art: 'stau', saat: 103, B: 9, H: 10, ziel: 26, farb: 7, plaetze: 4 },
      { art: 'match', farben: 6, zuege: 38, ziele: { 3: 18, kiste: 1 }, kisten: ['.......', '.......', '.......', 'K.....K', 'kk.k.kk', 'k.K.K.k', '.k.k.k.', 'K..K..K'] },
      { art: 'match', boss: 'pinguin', farben: 6, zuege: 30, hp: 250, wurf: 2, menge: 2, ziele: {} }] },
    // Dritte Reise: tief hinunter und hoch hinaus. Neu sind festgefrorene Steine (e) und Strömung im Flug
    { id: 'ozean', preis: 550, level: [
      { art: 'flug', saat: 111, strecke: 1200, v: 29, brauch: 115, dichte: .9, moewen: 1, wind: 16 },
      { art: 'match', farben: 6, zuege: 33, ziele: { 1: 22, eis: 1 }, kisten: ['.......', '.......', '.......', '.e...e.', 'e.e.e.e', '.e...e.', 'e.e.e.e', '.......'] },
      { art: 'suche', bild: 'such_ozean' },
      { art: 'stau', saat: 113, B: 9, H: 10, ziel: 27, farb: 7, plaetze: 4 },
      { art: 'match', farben: 6, zuege: 39, ziele: { eis: 1, kiste: 1 }, kisten: ['.......', '.......', 'e.....e', '.......', 'k.e.e.k', 'kk.e.kk', 'k.K.K.k', 'e.k.k.e'] },
      { art: 'match', farben: 6, zuege: 25, ziele: { 0: 24, 3: 24, 4: 24 } },
      { art: 'match', boss: 'oktopus', farben: 6, zuege: 31, hp: 245, wurf: 2, menge: 3, frost: 1, ziele: {} }] },
    { id: 'mond', preis: 600, level: [
      { art: 'flug', saat: 121, strecke: 1350, v: 33, brauch: 130, dichte: 1.1, moewen: 1, wind: 26 },
      { art: 'match', farben: 6, zuege: 30, ziele: { eis: 1 }, kisten: ['.......', '.......', 'e.e.e.e', '.e.e.e.', 'e.e.e.e', '.e.e.e.', 'e.e.e.e', '.......'] },
      { art: 'suche', bild: 'such_mond' },
      { art: 'stau', saat: 123, B: 9, H: 10, ziel: 28, farb: 7, plaetze: 4 },
      { art: 'match', farben: 6, zuege: 38, ziele: { 5: 20, eis: 1, kiste: 1 }, kisten: ['.......', '.......', 'e..e..e', '.......', 'K.e.e.K', 'k.k.k.k', '.K.e.K.', 'k.k.k.k'] },
      { art: 'stau', saat: 127, B: 9, H: 10, ziel: 29, farb: 7, plaetze: 4 },
      { art: 'match', boss: 'alien', farben: 6, zuege: 33, hp: 265, wurf: 2, menge: 3, frost: 1, ziele: {} }] },
  ];

  // Kistenziel = so viele Kisten, wie der Plan enthält
  ORTE.forEach((o) => o.level.forEach((l) => { if (l.kisten && l.ziele.kiste) l.ziele.kiste = l.kisten.join('').replace(/[^kK]/g, '').length; if (l.kisten && 'eis' in l.ziele) l.ziele.eis = l.kisten.join('').replace(/[^e]/g, '').length; }));

  /* ---------- Match-3 ---------- */
  const Match = {
    B: 7, H: 8,
    start(L, saat) {
      const { B, H } = this, S = { L, r: zufall(saat), g: [], zuege: L.zuege, rest: { ...L.ziele }, hp: L.hp || 0, wurf: L.wurf || 0, id: 1 };
      do {
        S.g = Array.from({ length: B * H }, (_, k) => { const z = L.kisten && L.kisten[Math.floor(k / B)][k % B]; return z === 'k' || z === 'K' ? { id: S.id++, t: -1, k: z === 'K' ? 2 : 1, art: 'kiste' } : null; });
        for (let k = 0; k < B * H; k++) if (!S.g[k]) {
          let t; do t = Math.floor(S.r() * L.farben); while ((k % B > 1 && [1, 2].every((d) => S.g[k - d].t === t)) || (k >= 2 * B && [B, 2 * B].every((d) => S.g[k - d].t === t)));
          S.g[k] = { id: S.id++, t }; if (L.kisten && L.kisten[Math.floor(k / B)][k % B] === 'e') S.g[k].e = 1; // festgefroren: passt in Reihen, lässt sich aber nicht schieben
        }
      } while (!this.zuegeListe(S).length);
      return S;
    },
    kopie(S, saat) { return { ...S, g: S.g.map((q) => ({ ...q })), rest: { ...S.rest }, r: zufall(saat) }; },
    neben(a, b) { const { B } = this; return Math.abs(a % B - b % B) + Math.abs(Math.floor(a / B) - Math.floor(b / B)) === 1; },
    gruppen(S) { // zusammenhängende Dreier- und längere Reihen
      const { B, H } = this, reihen = [];
      const lauf = (von, schritt, n, dir) => { for (let i = 0; i < n;) { const t = S.g[von + i * schritt], z = [von + i * schritt]; let j = i + 1; while (j < n && t.t >= 0 && S.g[von + j * schritt].t === t.t) z.push(von + j++ * schritt); if (z.length > 2) reihen.push({ t: t.t, z, dir }); i = j; } };
      for (let y = 0; y < H; y++) lauf(y * B, 1, B, 'h'); for (let x = 0; x < B; x++) lauf(x, B, H, 'v');
      const g = [];
      reihen.forEach((r) => { const treff = g.filter((q) => q.t === r.t && r.z.some((k) => q.z.has(k))), neu = { t: r.t, z: new Set(r.z), r: [r] }; treff.forEach((q) => { q.z.forEach((k) => neu.z.add(k)); neu.r.push(...q.r); g.splice(g.indexOf(q), 1); }); g.push(neu); });
      return g;
    },
    zuegeListe(S) {
      const { B, H } = this, l = [];
      const probe = (a, b) => { const p = S.g[a], q = S.g[b]; if (p.k || q.k || p.e || q.e) return; if ((p.s && q.s) || p.s === 'globus' || q.s === 'globus') return l.push([a, b]); S.g[a] = q; S.g[b] = p; if (this.passt(S, a) || this.passt(S, b)) l.push([a, b]); S.g[a] = p; S.g[b] = q; };
      for (let k = 0; k < B * H; k++) { if (k % B < B - 1) probe(k, k + 1); if (k + B < B * H) probe(k, k + B); }
      return l;
    },
    passt(S, k) { // steht k in einer Dreierreihe?
      const { B, H } = this, t = S.g[k].t, x = k % B, y = Math.floor(k / B); if (t < 0) return false;
      const n = (dx, dy) => { let c = 0, u = x + dx, v = y + dy; while (u >= 0 && v >= 0 && u < B && v < H && S.g[v * B + u].t === t) { c++; u += dx; v += dy; } return c; };
      return n(1, 0) + n(-1, 0) > 1 || n(0, 1) + n(0, -1) > 1;
    },
    kreis(k, r) { const { B, H } = this, x = k % B, y = Math.floor(k / B), l = []; for (let v = Math.max(0, y - r); v <= Math.min(H - 1, y + r); v++) for (let u = Math.max(0, x - r); u <= Math.min(B - 1, x + r); u++) if (Math.abs(u - x) + Math.abs(v - y) <= r + (r > 1 ? 1 : 0)) l.push(v * B + u); return l; },
    linie(k, art) { const { B, H } = this; return art === 'h' ? Array.from({ length: B }, (_, i) => Math.floor(k / B) * B + i) : Array.from({ length: H }, (_, i) => i * B + k % B); },
    haeufig(S) { const n = {}; S.g.forEach((q) => { if (q.t >= 0 && !q.s) n[q.t] = (n[q.t] || 0) + 1; }); return +(Object.keys(n).sort((a, b) => n[b] - n[a])[0] ?? 0); },
    // räumt Felder, zündet Spezialsteine mit; liefert einen Schritt für die Anzeige
    raeume(S, felder, treffer, geburt = []) {
      const { B, H } = this, weg = new Map(), wirkung = [], q = [...felder];
      while (q.length) {
        const k = q.shift(), p = S.g[k]; if (!p || weg.has(k)) continue; weg.set(k, p); if (p.k || p.e) continue;
        if (p.s === 'h' || p.s === 'v') { q.push(...this.linie(k, p.s)); wirkung.push({ k, s: p.s }); } else if (p.s === 'bombe') { q.push(...this.kreis(k, 2)); wirkung.push({ k, s: 'bombe' }); } else if (p.s === 'globus') { const t = this.haeufig(S); S.g.forEach((o, i) => { if (o.t === t) q.push(i); }); wirkung.push({ k, s: 'globus' }); }
      }
      const schaden = new Set([...weg.keys()].filter((k) => S.g[k].k));
      treffer.forEach((k) => { const x = k % B; [[k - B, k >= B], [k + B, k + B < B * H], [k - 1, x > 0], [k + 1, x < B - 1]].forEach(([n, ok]) => { if (ok && S.g[n] && S.g[n].k) schaden.add(n); }); });
      const fort = [], getroffen = [];
      weg.forEach((p, k) => { if (p.k) return; if (p.e) { delete p.e; getroffen.push(p.id); if (S.rest.eis > 0) S.rest.eis--; if (S.hp > 0) S.hp--; return; } fort.push(p.id); S.g[k] = null; if (S.rest[p.t] > 0) S.rest[p.t]--; if (S.hp > 0) S.hp--; });
      schaden.forEach((k) => { const p = S.g[k]; if (--p.k > 0) return getroffen.push(p.id); fort.push(p.id); S.g[k] = null; if (S.rest[p.art] > 0) S.rest[p.art]--; if (S.hp > 0) S.hp--; });
      geburt.forEach(({ k, t, s }) => { S.g[k] = { id: S.id++, t: s === 'globus' ? -2 : t, s }; });
      const vorher = S.g.map((p) => p && { ...p });
      for (let x = 0; x < B; x++) { let z = H - 1; for (let y = H - 1; y >= 0; y--) { const p = S.g[y * B + x]; if (p) { S.g[y * B + x] = null; S.g[z-- * B + x] = p; } } for (; z >= 0; z--) S.g[z * B + x] = { id: S.id++, t: Math.floor(S.r() * S.L.farben) }; }
      return { fort, getroffen, wirkung, vorher, nachher: S.g.map((p) => ({ ...p })) };
    },
    kette(S, schritte, a, b) {
      for (;;) {
        const g = this.gruppen(S); if (!g.length) break; const geburt = [], felder = [];
        g.forEach((q) => { const z = [...q.z], lang = Math.max(...q.r.map((r) => r.z.length)), dirs = new Set(q.r.map((r) => r.dir)), s = lang > 4 ? 'globus' : dirs.size > 1 ? 'bombe' : lang === 4 ? (q.r[0].dir === 'h' ? 'v' : 'h') : null; felder.push(...z); if (s) geburt.push({ k: z.includes(a) ? a : z.includes(b) ? b : z[z.length >> 1], t: q.t, s }); });
        schritte.push(this.raeume(S, felder, felder, geburt)); a = b = -1;
      }
      return schritte;
    },
    nachZug(S, schritte) {
      S.zuege--; S.bosszug = null;
      if (S.wurf && S.hp > 0 && --S.wurf === 0) { S.wurf = S.L.wurf; const frei = S.g.map((p, k) => k).filter((k) => !S.g[k].k && !S.g[k].s && !S.g[k].e); const opfer = []; for (let i = 0; i < S.L.menge && frei.length; i++) opfer.push(frei.splice(Math.floor(S.r() * frei.length), 1)[0]); opfer.forEach((k, i) => { if (S.L.frost && i % 2 === 0) { S.g[k].e = 1; return; } S.g[k] = { id: S.id++, t: -1, k: 1, art: 'wolke' }; }); S.bosszug = { opfer, nachher: S.g.map((p) => ({ ...p })) }; }
      S.gemischt = false; for (let v = 0; !this.zuegeListe(S).length && v < 50; v++) { S.gemischt = true; const k = S.g.map((p, i) => i).filter((i) => !S.g[i].k && !S.g[i].e); for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(S.r() * (i + 1)); [S.g[k[i]], S.g[k[j]]] = [S.g[k[j]], S.g[k[i]]]; } if (v > 25) k.forEach((i) => { if (!S.g[i].s) S.g[i].t = Math.floor(S.r() * S.L.farben); }); this.kette(S, []); }
      if (S.gemischt) S.gemischtBild = S.g.map((p) => ({ ...p }));
      return schritte;
    },
    zug(S, a, b) { // liefert Schritte oder null (ungültig)
      const p = S.g[a], q = S.g[b]; if (!this.neben(a, b) || p.k || q.k || p.e || q.e) return null;
      if ((p.s && q.s) || p.s === 'globus' || q.s === 'globus') return this.nachZug(S, this.kombi(S, a, b));
      S.g[a] = q; S.g[b] = p; if (!this.passt(S, a) && !this.passt(S, b)) { S.g[a] = p; S.g[b] = q; return null; }
      return this.nachZug(S, this.kette(S, [], b, a));
    },
    kombi(S, a, b) {
      const p = S.g[a], q = S.g[b]; let felder = [a, b];
      if (p.s === 'globus' && q.s === 'globus') felder = S.g.map((_, k) => k);
      else if (p.s === 'globus' || q.s === 'globus') { const g = p.s === 'globus' ? p : q, o = g === p ? q : p; g.s = null; S.g.forEach((x, k) => { if (x.t === o.t) { felder.push(k); if (o.s && !x.s && !x.e) x.s = o.s === 'bombe' ? 'bombe' : k % 2 ? 'h' : 'v'; } }); }
      else if (p.s === 'bombe' && q.s === 'bombe') { p.s = q.s = null; felder.push(...this.kreis(b, 4)); }
      else if (p.s === 'bombe' || q.s === 'bombe') { p.s = q.s = null; const { B, H } = this; for (let d = -1; d < 2; d++) { if (b % B + d >= 0 && b % B + d < B) felder.push(...this.linie(b + d, 'v')); const y = Math.floor(b / B) + d; if (y >= 0 && y < H) felder.push(...this.linie(y * B, 'h')); } }
      else { p.s = q.s = null; felder.push(...this.linie(b, 'h'), ...this.linie(b, 'v')); }
      const w = [{ k: b, s: 'kombi' }], e = this.raeume(S, felder, []); e.wirkung.push(...w); return this.kette(S, [e]);
    },
    tippe(S, k) { if (!S.g[k].s) return null; return this.nachZug(S, this.kette(S, [this.raeume(S, [k], [])])); },
    hilfe(S, k, art) { // Elmo buddelt ein Kreuz frei, Ava räumt eine Reihe – kostet keinen Zug
      return this.kette(S, [this.raeume(S, art === 'ava' ? this.linie(k, 'h') : this.kreis(k, 1), [])]);
    },
    gewonnen: (S) => S.hp <= 0 && Object.values(S.rest).every((n) => n <= 0),
    // Bot: probiert jeden Zug und nimmt den mit dem größten Fortschritt
    bot(S, r) {
      const wert = (T) => Object.values(T.rest).reduce((a, n) => a + n, 0) + T.hp + (T.L.ziele.kiste ? T.g.reduce((a, p, k) => a + (p.k || 0) * (5 + (k % 7 === 0 || k % 7 === 6 ? 2 : 0)), 0) : 0) + (T.L.ziele.eis ? T.g.reduce((a, p) => a + (p.e ? 4 : 0), 0) : 0); let best = null, bw = -1;
      const z = this.zuegeListe(S).map((m) => ({ m })); S.g.forEach((p, k) => { if (p.s && p.s !== 'globus') z.push({ k }); });
      z.forEach((o) => { const T = this.kopie(S, Math.floor(r() * 1e9)); if (o.m) this.zug(T, ...o.m); else this.tippe(T, o.k); const w = wert(S) - wert(T) + T.g.filter((p) => p.s).length * 2.5 + r() * .5; if (w > bw) { bw = w; best = o; } });
      return best;
    },
  };

  /* ---------- Rollfeld-Stau: rückwärts aus der Lösung gebaut, Regeln wie „Schlitten raus!“ ---------- */
  const Stau = {
    bau(o) {
      const T = W.LOGIK.Schlitten, { B, H } = o;
      for (let v = 0; ; v++) {
        const r = zufall(o.saat * 7919 + v * 97), L = { B, H, plaetze: o.plaetze }, da = [], voll = new Set();
        for (let z = 0; z < 3000 && da.length < o.ziel; z++) {
          const s = { x: Math.floor(r() * B), y: Math.floor(r() * H), d: Math.floor(r() * 4), l: r() < .62 ? 2 : 3, c: Math.floor(r() * o.farb) }, ze = T.zellen(s);
          if (ze.some(([x, y]) => x < 0 || y < 0 || x >= B || y >= H || voll.has(x + ',' + y)) || T.blocker(L, s, da)) continue;
          if (z < 2000 && da.length > 3 && T.weg(L, s).length < 1 && r() < .8) continue;
          ze.forEach(([x, y]) => voll.add(x + ',' + y)); da.push(s);
        }
        if (da.length < o.ziel) continue;
        const loesung = da.map((_, k) => da.length - 1 - k), sitze = loesung.flatMap((k) => Array(da[k].l).fill(da[k].c));
        for (let weite = Math.min(6, 1 + o.ziel * .2); weite >= 0; weite -= .5) {
          const schlange = sitze.map((x, i) => [i + r() * weite, x]).sort((p, q) => p[0] - q[0]).flatMap(([, c]) => [c, c]), X = { ...L, schlitten: da, schlange, loesung };
          if (T.spiele(X)) return X;
        }
      }
    },
  };

  /* ---------- Flug: Welt 100 hoch, das Flugzeug bleibt bei x = 0, alles andere kommt entgegen ---------- */
  const Flug = {
    bau(o) {
      const r = zufall(o.saat * 104729), dinge = []; let y = 50, n = 0;
      if (o.boss) return { ...o, dinge, r };
      for (let x = 60; x < o.strecke; x += 13) { // sicherer Weg, Bambus darauf, Gewitter daneben
        const alt = y; y = Math.max(16, Math.min(84, y + (r() - .5) * 44)); n++;
        if (n % 9 === 0) dinge.push({ x, y, art: 'ring' }); else dinge.push({ x, y, art: r() < .16 ? 'stern' : 'bambus' }, { x: x + 6.5, y: y + (r() - .5) * 6, art: 'bambus' });
        if (r() < o.dichte) { const oben = (y + alt) / 2 > 50, h = Math.abs(y - alt) / 2, g = oben ? Math.min(y, alt) - 21 - r() * 12 : Math.max(y, alt) + 21 + r() * 12; if (g > 4 && g < 96) dinge.push({ x: x - 3 + h * .1, y: g, art: 'gewitter' }); }
        if (o.moewen && n % 6 === 3) dinge.push({ x: x + 40, y: y < 50 ? 78 : 22, art: 'moewe', v: 11, p: r() * 6 });
      }
      return { ...o, dinge, r };
    },
    start(L) { return { L, x: 0, y: 50, zielY: 50, t: 0, herz: 3, schutz: 0, blase: 0, bambus: 0, punkte: 0, hp: L.hp || 0, dinge: L.dinge.map((d) => ({ ...d })), wolf: { y: 30 }, kissenT: 1.2, wurfT: 2.5, fliegt: [], ende: null, neu: [] }; },
    radius: { gewitter: 8.5, moewe: 5, socke: 4, bambus: 8, stern: 8, ring: 10.5, kissen: 8, herz: 8 },
    schritt(S, dt) {
      if (S.ende) return; const L = S.L, V = L.v, r = L.r; S.neu = []; S.t += dt; S.x += V * dt; S.schutz = Math.max(0, S.schutz - dt); S.blase = Math.max(0, S.blase - dt);
      const dy = Math.max(-75 * dt, Math.min(75 * dt, (S.zielY - S.y) * Math.min(1, dt * 9))); S.y = Math.max(6, Math.min(94, S.y + dy + (L.wind || 0) * Math.sin(S.t * .8) * dt)); S.vy = dy / dt; // wind = Strömung, die das Flugzeug hebt und senkt
      if (L.boss) {
        const wut = 1 - S.hp / L.hp; S.wolf.y = 50 + Math.sin(S.t * (.7 + wut * .5)) * 34;
        if ((S.kissenT -= dt) <= 0) { S.kissenT = 2.1; S.dinge.push({ x: S.x + 75, y: 14 + r() * 72, art: r() < .07 ? 'herz' : 'kissen' }); }
        if ((S.wurfT -= dt) <= 0) { S.wurfT = 1.9 - wut * .8; S.dinge.push({ x: S.x + 42, y: S.wolf.y, art: 'socke', v: 16 + wut * 10, vy: (S.y - S.wolf.y) * .32 }); if (wut > .5 && r() < .4) S.dinge.push({ x: S.x + 80, y: 12 + r() * 76, art: 'gewitter' }); S.neu.push('wurf'); }
        S.fliegt.forEach((k) => { k.t += dt * 1.7; }); S.fliegt = S.fliegt.filter((k) => { if (k.t < 1) return true; S.hp--; S.neu.push('treffer'); return false; });
        if (S.hp <= 0) { S.ende = 'sieg'; return; }
      }
      for (const d of S.dinge) {
        if (d.v) d.x -= d.v * dt; if (d.vy) d.y += d.vy * dt; if (d.art === 'moewe') d.y += Math.sin(S.t * 2 + d.p) * 9 * dt;
        const ax = (d.x - S.x) / 1.15, ay = d.y - S.y; if (d.weg || Math.abs(ax) > 12 || Math.hypot(ax, ay) > this.radius[d.art]) continue;
        if (d.art === 'gewitter' || d.art === 'moewe' || d.art === 'socke') { if (S.schutz || S.blase) continue; S.herz--; S.schutz = 1.6; S.neu.push('aua'); d.boing = 1; if (d.art === 'socke') d.weg = 1; if (S.herz <= 0) { S.ende = 'verloren'; return; } continue; }
        d.weg = 1; S.neu.push(d.art); if (d.art === 'bambus') S.bambus++; if (d.art === 'stern') S.bambus += 2; if (d.art === 'ring') S.bambus += 3; if (d.art === 'herz') S.herz = Math.min(3, S.herz + 1); if (d.art === 'kissen') S.fliegt.push({ t: 0, y: S.y });
      }
      S.dinge = S.dinge.filter((d) => !d.weg && d.x > S.x - 40);
      if (!L.boss && S.x > L.strecke + 25) S.ende = S.bambus >= L.brauch ? 'sieg' : 'wenig';
    },
    // Bot mit menschlicher Trägheit: schaut nur alle 0,2 s hin und zielt etwas ungenau
    bot(S, r, fehler = 5) {
      const boese = S.dinge.filter((d) => /gewitter|moewe|socke/.test(d.art) && d.x > S.x - 8 && d.x < S.x + 34), gut = S.dinge.filter((d) => !/gewitter|moewe|socke/.test(d.art) && d.x > S.x + 1 && d.x < S.x + 40).sort((a, b) => a.x - b.x)[0];
      let best = S.y, bw = -1e9; for (let y = 8; y <= 92; y += 4) { let w = gut ? -Math.abs(gut.y - y) * .6 : 0; boese.forEach((d) => { const zeit = (d.x - S.x) / (S.L.v + (d.v || 0)), dy = Math.abs(d.y + (d.vy || 0) * zeit - y); if (dy < 17) w -= (17 - dy) * 6; const zw = Math.min(Math.abs(d.y - S.y), dy); if ((d.y - S.y) * (d.y - y) < 0 && zeit < .5) w -= 40; void zw; }); w -= Math.abs(y - S.y) * .05; if (w > bw) { bw = w; best = y; } }
      S.zielY = best + (r() - .5) * 2 * fehler;
    },
  };
  W.REISE = { zufall, PUNKTE, ORTE, Match, Stau, Flug };
})(typeof window === 'undefined' ? globalThis : window);
