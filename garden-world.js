// Olivia's Garden – Garten, Aufgaben, Geschichten, Level
'use strict';
(() => {
  const $ = (s) => document.querySelector(s);
  const F = FAM.face;
  const rnd = (n) => Math.floor(Math.random() * n);
  const U = (n) => `calc(var(--u) * ${n})`;
  const P = (css, inner = '') => `<div style="position:absolute;${css}">${inner}</div>`;
  const E = (e, size, css = '', cls = '') => `<span ${cls ? `class="${cls}" ` : ''}style="position:absolute;font-size:${U(size)};line-height:1;${css}">${e}</span>`;

  /* ================= Spielstand ================= */
  const KEY = 'oliviasgarden_v1';
  const fresh = () => ({ level: 1, stars: 1, coins: 150, boosters: { shovel: 3, mower: 2 }, done: {}, view: 0, seen: {}, introDone: false, finale: false, sound: true });
  let S = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.level) S = Object.assign(fresh(), s); } catch (e) {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  /* ================= Level-Generator ================= */
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // Profi-Level ab dem Frühling (S.profi = Levelnummer, ab der es losgeht): Findlinge brauchen drei Treffer, dazu knifflige Mischungen.
  function profiLevel(n, p) {
    const R = mulberry32(n * 6151 + 77), ri = (k) => Math.floor(R() * k), N = 8, boss = n % 10 === 0, w = Math.min(1, p / 30), used = new Set();
    const def = { n, types: 6, moves: 24, goals: [], grassMap: null, crateCells: [], boneCols: [], thistleCells: [], boss };
    const mische = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const frei = (a, b) => { for (let i = 0; i < 300; i++) { const r = a + ri(b - a + 1), c = ri(N), k = r * N + c; if (!used.has(k)) { used.add(k); return [r, c]; } } return null; };
    const farben = (k) => mische([0, 1, 2, 3, 4, 5]).slice(0, k), sammle = (k, m) => farben(k).forEach((t) => def.goals.push({ k: 'col', t, n: m + ri(3) }));
    const kisten = (z, steine) => { for (let i = 0; i < z; i++) { const q = frei(3, 7); if (q) def.crateCells.push([...q, i < steine ? 3 : R() < .6 ? 2 : 1]); } def.goals.push({ k: 'crate' }); };
    const knochen = (z) => { const c = mische([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, z); def.boneCols = c; c.forEach((x, i) => used.add((i % 2) * N + x)); def.goals.push({ k: 'bone', n: z }); };
    const disteln = (z, hp) => { for (let i = 0; i < z; i++) { const q = frei(3, 7); if (q) def.thistleCells.push(q); } def.thistleHp = hp; def.goals.unshift({ k: 'thistle' }); };
    const MUSTER = [(r, c) => r >= 1 && (r + c) % 2, (r, c) => r >= 4, (r, c) => Math.abs(r - 3.5) + Math.abs(c - 3.5) <= 4, (r, c) => r >= 2 && (c < 2 || c > 5 || r === 5), (r, c) => r > 0 && (r % 3 === 1 || c === 3 || c === 4), (r, c) => r >= 2 && Math.abs(c - 3.5) <= r - 1.5, (r, c) => (r === 2 || r === 7 || c === 0 || c === 7) && r > 1];
    const gras = (dicht) => { const m = MUSTER[ri(MUSTER.length)]; def.grassMap = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => m(r, c) ? (R() < dicht ? 2 : 1) : 0)); def.goals.push({ k: 'grass' }); };
    const last = () => (def.grassMap || []).flat().reduce((a, b) => a + b, 0) * .3 + def.crateCells.reduce((a, c) => a + c[2], 0) * .5;
    if (boss) { disteln(7 + Math.round(w * 3), 2); knochen(2); def.moves = 27; }
    else switch (n % 10) {
      case 1: sammle(4, 17 + Math.round(w * 3)); def.moves = 22; break;
      case 2: gras(.5 + w * .3); def.moves = Math.round(14 + last()); break;
      case 3: kisten(10 + Math.round(w * 3), 4 + Math.round(w * 3)); def.moves = Math.round(11 + last()); break;
      case 4: knochen(3); disteln(5, 2); def.moves = 25; break;
      case 5: sammle(2, 18); def.moves = 17; break; // Verschnaufpause
      case 6: gras(.5); kisten(8, 3); def.moves = Math.round(10 + last()); break;
      case 7: knochen(4); kisten(7, 2 + Math.round(w * 2)); def.moves = Math.round(25 + last()); break;
      case 8: gras(.4); disteln(6, 1); def.moves = Math.round(13 + last()); break;
      default: sammle(3, 16); kisten(8, 3); def.moves = Math.round(14 + last());
    }
    def.intro = p === 1 ? 'profi' : null;
    return def;
  }
  function makeLevel(n) {
    if (S.profi && n >= S.profi) return profiLevel(n, n - S.profi + 1);
    const R = mulberry32(n * 7919 + 13), ri = (k) => Math.floor(R() * k);
    const N = 8, tier = Math.min(1, Math.max(0, n - 6) / 44), boss = n % 10 === 0;
    const def = { n, types: n <= 5 ? 5 : 6, moves: 22, goals: [], grassMap: null, crateCells: [], boneCols: [], thistleCells: [], boss };
    const kind = n === 1 ? 'first' : boss ? 'boss' : ['col', 'grass', 'crate', 'bone', 'mix'][(n - 1) % 5];
    const used = new Set();
    const free = (rmin, rmax) => { for (let i = 0; i < 300; i++) { const r = rmin + ri(rmax - rmin + 1), c = ri(N), k = r * N + c; if (!used.has(k)) { used.add(k); return [r, c]; } } return null; };
    const colors = (k) => { const a = [...Array(def.types).keys()].sort(() => R() - 0.5); return a.slice(0, k); };
    const grassOf = (pat) => {
      const g = Array.from({ length: N }, () => Array(N).fill(0));
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        let on = false;
        if (pat === 'bottom') on = r >= N - (2 + Math.round(tier * 2));
        if (pat === 'center') on = tier > 0.5 ? (r >= 1 && r <= 6 && c >= 1 && c <= 6) : (r >= 2 && r <= 5 && c >= 2 && c <= 5);
        if (pat === 'diamond') on = Math.abs(r - 3.5) + Math.abs(c - 3.5) <= 3 + tier;
        if (pat === 'sides') on = r >= 2 && (c <= 1 || c >= 6);
        if (pat === 'checker') on = r >= 2 && (r + c) % 2 === 0;
        if (pat === 'ring') on = r >= 1 && r <= 6 && c >= 1 && c <= 6 && (r === 1 || r === 6 || c === 1 || c === 6);
        if (pat === 'herz') on = [[1, 1], [1, 2], [1, 5], [1, 6], [2, 0], [2, 3], [2, 4], [2, 7], [3, 0], [3, 7], [4, 1], [4, 6], [5, 2], [5, 5], [6, 3], [6, 4]].some(([y, x]) => y === r && x === c) || (r >= 2 && r <= 5 && c >= 1 && c <= 6 && Math.abs(c - 3.5) <= 5.5 - r);
        if (on) g[r][c] = n > 6 && R() < 0.25 + tier * 0.6 ? 2 : 1;
      }
      return g;
    };
    const pats = ['bottom', 'center', 'diamond', 'herz', 'checker', 'ring', 'sides'];
    const addCrates = (cnt, rmin = 3) => { const hp2 = n > 6 ? 0.35 + tier * 0.55 : 0; for (let i = 0; i < cnt; i++) { const p = free(rmin, 7); if (p) def.crateCells.push([p[0], p[1], R() < hp2 ? 2 : 1]); } };
    const addBones = (cnt) => { const cols = [...Array(N).keys()].sort(() => R() - 0.5).slice(0, cnt); def.boneCols = cols; cols.forEach((c, i) => used.add((i % 2) * N + c)); };
    const late = n > 6;
    const W = () => (def.grassMap || []).flat().reduce((a, b) => a + b, 0), H = () => def.crateCells.reduce((a, c) => a + c[2], 0);
    const clampM = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
    switch (kind) {
      case 'first': def.moves = 16; colors(2).forEach((t) => def.goals.push({ k: 'col', t, n: 12 })); break;
      case 'col': { const k = n >= 12 ? 3 : 2; colors(k).forEach((t) => def.goals.push({ k: 'col', t, n: 13 + Math.round(tier * 8) + ri(3) - (k === 3 ? 2 : 0) })); def.moves = 16 + ri(2) + (k === 3 ? 1 : 0); break; }
      case 'grass': def.grassMap = grassOf(n === 2 ? 'bottom' : pats[ri(pats.length)]); def.goals.push({ k: 'grass' }); def.moves = clampM(8 + W() * 0.26, 15, 28); break;
      case 'crate': addCrates(n === 3 ? 8 : 9 + Math.round(tier * 7) + ri(3), n > 30 ? 2 : 3); def.goals.push({ k: 'crate' }); def.moves = clampM(8 + H() * 0.55, 15, 26); break;
      case 'bone': addBones(2 + (n > 12 ? 1 : 0)); def.goals.push({ k: 'bone', n: def.boneCols.length });
        if (late) def.goals.push({ k: 'col', t: colors(1)[0], n: 12 + Math.round(tier * 8) });
        def.moves = 14 + def.boneCols.length * 2 + ri(2); break;
      case 'mix': def.grassMap = grassOf(pats[ri(pats.length)]); def.grassMap.forEach((row) => row.forEach((v, i) => { if (v && R() < 0.3) row[i] = 0; }));
        addCrates(5 + Math.round(tier * 6)); def.goals.push({ k: 'grass' }, { k: 'crate' }); def.moves = clampM(8 + W() * 0.22 + H() * 0.45, 17, 28); break;
      case 'boss': for (let i = 0; i < 6 + Math.round(tier * 3); i++) { const p = free(2, 7); if (p) def.thistleCells.push(p); }
        def.thistleHp = n >= 20 ? 2 : 1;
        if (n >= 30) { addBones(1); def.goals.push({ k: 'bone', n: 1 }); }
        def.goals.unshift({ k: 'thistle' }); def.moves = 18 + ri(2) + (def.thistleHp > 1 ? 3 : 0) + (n >= 30 ? 2 : 0); break;
    }
    def.moves += n <= 5 ? 3 : 0;
    def.intro = { 1: 'basics', 2: 'grass', 3: 'crate', 4: 'bone', 6: 'dog', 10: 'thistle' }[n];
    return def;
  }

  /* ================= Garten-Objekte (gezeichnet) ================= */
  const darker = (hex, f = 0.75) => { const v = parseInt(hex.slice(1), 16); const r = (v >> 16) * f, g = ((v >> 8) & 255) * f, b = (v & 255) * f; return `rgb(${r | 0},${g | 0},${b | 0})`; };
  const D = {
    weeds: () => ({ w: 16, h: 9, html: P('left:5%;bottom:0;width:90%;height:40%;border-radius:50%;background:#6b4f2f') + E('🌿', 5, 'left:2%;bottom:20%') + E('🌾', 6, 'left:30%;bottom:28%') + E('🍂', 4, 'left:58%;bottom:18%') + E('🌿', 5, 'left:70%;bottom:30%') }),
    mess: () => ({ w: 22, h: 13, html: P('left:0;bottom:0;width:100%;height:36%;border-radius:50%;background:#7a5c3e') + E('📦', 6, 'left:4%;bottom:22%') + E('🗑️', 6, 'left:30%;bottom:30%') + E('🪵', 6, 'left:52%;bottom:18%') + E('🥫', 4, 'left:75%;bottom:30%') + E('🌿', 5, 'left:66%;bottom:44%') }),
    mud: () => ({ w: 40, h: 12, html: P('left:0;bottom:0;width:100%;height:80%;border-radius:50%;background:radial-gradient(#8b6a45,#5f4428)') + E('🌾', 5, 'left:8%;bottom:50%') + E('🪨', 4, 'left:60%;bottom:40%') + E('🌿', 5, 'left:80%;bottom:55%') }),
    gnome: () => ({ w: 5, h: 9, html: P('left:15%;top:0;width:70%;height:42%;background:#e0453b;clip-path:polygon(50% 0,100% 100%,0 100%)') + P('left:22%;top:36%;width:56%;height:22%;border-radius:50%;background:#f6c9a6') + P('left:16%;top:50%;width:68%;height:22%;border-radius:0 0 50% 50%;background:#fff') + P('left:12%;top:64%;width:76%;height:36%;border-radius:35% 35% 12% 12%;background:#3d6fb5') }),
    bench: (c) => ({ w: 17, h: 10, html: P(`left:6%;top:0;width:88%;height:34%;border-radius:${U(0.8)};background:repeating-linear-gradient(0deg,${c} 0 40%,${darker(c)} 40% 50%)`) + P(`left:1%;top:42%;width:98%;height:18%;border-radius:${U(0.6)};background:${c};box-shadow:0 ${U(0.6)} 0 ${darker(c, .6)}`) + P(`left:10%;top:60%;width:6%;height:40%;background:${darker(c, .5)}`) + P(`right:10%;top:60%;width:6%;height:40%;background:${darker(c, .5)}`) }),
    doghouse: (c) => ({ w: 14, h: 13, html: P(`left:-6%;top:0;width:112%;height:46%;background:${c};clip-path:polygon(50% 0,100% 100%,0 100%)`) + P('left:6%;bottom:0;width:88%;height:58%;background:#e8b96d;border-radius:2px') + P('left:34%;bottom:0;width:32%;height:40%;background:#5e3a22;border-radius:50% 50% 0 0') + P(`left:0;right:0;top:44%;text-align:center;font-weight:bold;color:#fff;font-size:${U(1.6)};text-shadow:0 1px 2px #0006`, 'ELMO') }),
    flowerbed: (f) => ({ w: 26, h: 10, html: P('left:0;bottom:0;width:100%;height:46%;border-radius:50%/60%;background:linear-gradient(#8a5d3b,#6a4429);box-shadow:inset 0 3px 0 #a87a50') + [6, 22, 38, 54, 70, 84].map((x, i) => E(f, 5.5, `left:${x - 4}%;bottom:${28 + (i % 2) * 12}%;animation-delay:-${i * 0.7}s`, 'sw')).join('') }),
    herbs: () => ({ w: 18, h: 9, html: P('left:0;bottom:0;width:100%;height:46%;border-radius:8px;background:#7a5136;border-top:4px solid #a8744c') + E('🌿', 5, 'left:4%;bottom:30%', 'sw') + E('🌱', 5, 'left:30%;bottom:34%;animation-delay:-1s', 'sw') + E('🪴', 5, 'left:55%;bottom:28%') + E('🌿', 5, 'left:76%;bottom:34%;animation-delay:-2s', 'sw') }),
    tableset: (c) => ({ w: 32, h: 12, html: P(`left:24%;top:30%;width:52%;height:13%;border-radius:${U(0.6)};background:${c};box-shadow:0 ${U(0.5)} 0 ${darker(c, .6)}`) + P(`left:30%;top:43%;width:4%;height:57%;background:${darker(c, .55)}`) + P(`right:30%;top:43%;width:4%;height:57%;background:${darker(c, .55)}`) + E('☕', 3.2, 'left:34%;top:4%') + E('🍰', 3.6, 'left:52%;top:2%') + P(`left:0;top:20%;width:18%;height:34%;border-radius:${U(0.5)};background:${c}`) + P(`left:0;top:56%;width:18%;height:10%;background:${darker(c)}`) + P(`left:2%;top:64%;width:3%;height:36%;background:${darker(c, .5)}`) + P(`left:13%;top:64%;width:3%;height:36%;background:${darker(c, .5)}`) + P(`right:0;top:20%;width:18%;height:34%;border-radius:${U(0.5)};background:${c}`) + P(`right:0;top:56%;width:18%;height:10%;background:${darker(c)}`) + P(`right:2%;top:64%;width:3%;height:36%;background:${darker(c, .5)}`) + P(`right:13%;top:64%;width:3%;height:36%;background:${darker(c, .5)}`) }),
    parasol: (c) => ({ w: 22, h: 26, html: P('left:48%;top:18%;width:4%;height:82%;background:#8a8a8a') + P(`left:0;top:0;width:100%;height:36%;border-radius:100% 100% 8% 8%/100% 100% 8% 8%;background:repeating-linear-gradient(90deg,${c} 0 14%,#fff 14% 28%);box-shadow:0 ${U(0.6)} ${U(1)} #0003`) + P('left:47%;top:-4%;width:6%;height:6%;border-radius:50%;background:#ddd') }),
    grill: (c) => ({ w: 11, h: 16, html: P(`left:6%;top:34%;width:88%;height:30%;background:${c};border-radius:0 0 50% 50%/0 0 100% 100%`) + P(`left:2%;top:30%;width:96%;height:7%;background:${darker(c, 1.2)};border-radius:4px`) + P(`left:14%;top:62%;width:5%;height:38%;background:#444;transform:rotate(12deg)`) + P(`right:14%;top:62%;width:5%;height:38%;background:#444;transform:rotate(-12deg)`) + E('🔥', 3.5, 'left:22%;top:12%') + E('🌭', 3.5, 'left:52%;top:14%') + '<i class="puff"></i><i class="puff" style="animation-delay:1s"></i>' }),
    sandbox: (c) => ({ w: 22, h: 9, html: P(`left:0;bottom:0;width:100%;height:70%;background:${c};clip-path:polygon(9% 0,91% 0,100% 100%,0 100%)`) + P('left:7%;bottom:14%;width:86%;height:46%;background:#f3d9a0;clip-path:polygon(7% 0,93% 0,100% 100%,0 100%)') + E('🪣', 4, 'left:18%;bottom:32%') + E('🏰', 4.5, 'left:56%;bottom:30%') }),
    swing: (c) => ({ w: 24, h: 26, html: P('left:0;top:0;width:100%;height:6%;background:#8a5a35;border-radius:4px') + P('left:4%;top:3%;width:4%;height:97%;background:#8a5a35;transform:rotate(9deg)') + P('left:10%;top:3%;width:4%;height:97%;background:#7a4e2c;transform:rotate(-7deg)') + P('right:4%;top:3%;width:4%;height:97%;background:#8a5a35;transform:rotate(-9deg)') + P('right:10%;top:3%;width:4%;height:97%;background:#7a4e2c;transform:rotate(7deg)') + `<div class="swinggrp" style="position:absolute;left:30%;top:5%;width:40%;height:72%">${P('left:12%;top:0;width:3%;height:90%;background:#555')}${P('right:12%;top:0;width:3%;height:90%;background:#555')}${P(`left:4%;bottom:0;width:92%;height:11%;background:${c};border-radius:4px`)}</div>` }),
    slide: (c) => ({ w: 22, h: 22, html: P('left:4%;top:4%;width:6%;height:96%;background:#9aa4b5') + P('left:22%;top:4%;width:6%;height:96%;background:#9aa4b5') + [20, 38, 56, 74].map((t) => P(`left:4%;top:${t}%;width:24%;height:4%;background:#c4cad6`)).join('') + P('left:2%;top:0;width:30%;height:8%;background:#7d8597;border-radius:4px') + P(`left:24%;top:4%;width:76%;height:16%;background:${c};transform-origin:left top;transform:rotate(44deg);border-radius:${U(1)};box-shadow:inset 0 -${U(0.6)} 0 ${darker(c, .7)}`) }),
    trampoline: (c) => ({ w: 25, h: 10, html: P('left:12%;top:40%;width:4%;height:60%;background:#555') + P('right:12%;top:40%;width:4%;height:60%;background:#555') + P('left:46%;top:46%;width:4%;height:54%;background:#444') + P(`left:0;top:6%;width:100%;height:56%;border-radius:50%;background:#2b6cb0;box-shadow:0 ${U(0.5)} 0 #1d4f85`) + P(`left:6%;top:14%;width:88%;height:40%;border-radius:50%;background:${c}`) }),
    playhouse: (c) => ({ w: 17, h: 19, html: P(`left:9%;top:38%;width:82%;height:62%;background:${c};box-shadow:inset -${U(1)} 0 0 ${darker(c, .85)}`) + P('left:0;top:0;width:100%;height:42%;background:#c0503b;clip-path:polygon(50% 0,100% 100%,0 100%)') + P('left:42%;top:64%;width:20%;height:36%;background:#8a5a35;border-radius:40% 40% 0 0') + P(`left:16%;top:50%;width:18%;height:18%;background:#bfe4ff;border:${U(0.5)} solid #fff`) + P(`right:14%;top:50%;width:18%;height:18%;background:#bfe4ff;border:${U(0.5)} solid #fff`) + E('💗', 2.4, 'left:44%;top:22%') }),
    tree: (fruit) => ({ w: 24, h: 34, html: P('left:42%;top:52%;width:16%;height:48%;background:linear-gradient(90deg,#7a563a,#5c3f29);border-radius:4px') + P('left:0;top:0;width:100%;height:64%;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8fdc6a,#3f8f30);box-shadow:inset -8px -10px 0 #0001') + (fruit ? [[20, 18], [55, 12], [70, 34], [30, 40], [48, 26]].map(([x, y]) => E(fruit, 3, `left:${x}%;top:${y}%`)).join('') : '') }),
    deadtree: () => ({ w: 24, h: 34, html: P('left:42%;top:30%;width:16%;height:70%;background:#8a7a6a;border-radius:4px') + P('left:20%;top:20%;width:30%;height:5%;background:#8a7a6a;transform:rotate(30deg)') + P('left:52%;top:14%;width:30%;height:5%;background:#8a7a6a;transform:rotate(-30deg)') + E('🕸️', 5, 'left:58%;top:30%') }),
    climbtree: () => ({ w: 26, h: 38, html: P('left:38%;top:48%;width:24%;height:52%;background:linear-gradient(90deg,#7a563a,#5c3f29);border-radius:6px') + ['#e0453b', '#f3a712', '#3d6fb5', '#3f9f5a', '#b06ad0'].map((col, i) => P(`left:${41 + (i % 2) * 12}%;top:${56 + i * 8}%;width:6%;height:4%;border-radius:40%;background:${col}`)).join('') + P('left:0;top:0;width:100%;height:58%;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8fdc6a,#3f8f30)') + P('left:76%;top:40%;width:2%;height:50%;background:#c9a46a') + E('🪢', 3, 'left:72%;top:86%') }),
    pond: (fish) => ({ w: 42, h: 13, html: P(`left:0;bottom:0;width:100%;height:86%;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#8fe0ff,#2a8fc4);border:${U(1)} solid #b9b2a5;box-shadow:inset 0 ${U(1)} ${U(2)} #0003`) + '<i class="ripple"></i><i class="ripple" style="animation-delay:1.5s;left:60%"></i>' + (fish ? E('🪷', 4, 'left:12%;bottom:40%') + E('🐟', 3.5, 'left:38%;bottom:22%') + E('🐠', 3.5, 'left:58%;bottom:46%') + E('🪷', 4, 'left:76%;bottom:30%') + E('🦆', 4, 'left:66%;bottom:62%') : '') }),
    bridge: (c) => ({ w: 26, h: 11, html: P(`left:0;top:10%;width:100%;height:150%;border:${U(1.6)} solid ${c};border-bottom:0;border-radius:50% 50% 0 0/100% 100% 0 0;box-sizing:border-box`) + P(`left:0;top:-14%;width:100%;height:150%;border:${U(0.6)} solid ${darker(c, 1.15)};border-bottom:0;border-radius:50% 50% 0 0/100% 100% 0 0;box-sizing:border-box`) + [10, 30, 50, 70, 88].map((x) => P(`left:${x}%;top:${x === 50 ? -8 : x === 30 || x === 70 ? 2 : 22}%;width:3%;height:28%;background:${darker(c, .8)}`)).join('') }),
    pavilion: (c) => ({ w: 28, h: 30, html: P(`left:0;top:0;width:100%;height:34%;background:${c};clip-path:polygon(50% 0,100% 100%,0 100%)`) + P(`left:2%;top:30%;width:96%;height:6%;background:radial-gradient(circle at 50% 0,${c} 60%,transparent 62%) 0 0/${U(2.6)} 100%`) + P('left:8%;top:32%;width:4%;height:64%;background:#fff') + P('right:8%;top:32%;width:4%;height:64%;background:#fff') + P('left:4%;bottom:0;width:92%;height:8%;border-radius:50%;background:#e8dcc6') + E('🫖', 3.5, 'left:34%;bottom:12%') + E('🍓', 3, 'left:52%;bottom:12%') + E('🏮', 3, 'left:44%;top:34%') }),
    hammock: (c) => ({ w: 28, h: 15, html: P('left:0;top:0;width:5%;height:100%;background:#8a5a35') + P('right:0;top:0;width:5%;height:100%;background:#8a5a35') + P(`left:5%;top:24%;width:90%;height:50%;border-bottom:${U(2.4)} solid ${c};border-radius:0 0 50% 50%/0 0 100% 100%;box-sizing:border-box`) + P(`left:5%;top:24%;width:90%;height:50%;border-bottom:${U(0.6)} dashed #fff8;border-radius:0 0 50% 50%/0 0 100% 100%;box-sizing:border-box`) }),
    longtable: (c) => ({ w: 46, h: 12, html: P(`left:0;top:26%;width:100%;height:24%;border-radius:${U(0.6)};background:${c};box-shadow:0 ${U(0.6)} 0 #0002`) + P('left:6%;top:50%;width:3%;height:50%;background:#6d4c36') + P('right:6%;top:50%;width:3%;height:50%;background:#6d4c36') + P('left:48%;top:50%;width:3%;height:50%;background:#6d4c36') + ['🍰', '🥗', '🍉', '🧁', '🍗', '🥨', '🍓'].map((e, i) => E(e, 3.4, `left:${4 + i * 13.5}%;top:-2%`)).join('') }),
    buffet: () => ({ w: 22, h: 13, html: P('left:0;top:34%;width:100%;height:20%;border-radius:4px;background:#fff;box-shadow:0 3px 0 #0002') + P('left:0;top:44%;width:100%;height:12%;background:repeating-linear-gradient(90deg,#f4a7c4 0 10%,#fff 10% 20%)') + P('left:8%;top:54%;width:4%;height:46%;background:#6d4c36') + P('right:8%;top:54%;width:4%;height:46%;background:#6d4c36') + E('🎂', 4.5, 'left:6%;top:-2%') + E('🍰', 3.6, 'left:34%;top:6%') + E('🥗', 3.6, 'left:54%;top:6%') + E('🍹', 3.6, 'left:74%;top:4%') }),
    dancefloor: (c) => ({ w: 34, h: 9, html: P(`left:0;top:0;width:100%;height:100%;border-radius:50%;background:${c};box-shadow:0 ${U(0.8)} 0 #6d4c36,inset 0 0 ${U(2)} rgba(0,0,0,.25)`) + P('left:14%;top:18%;width:24%;height:46%;border-radius:50%;background:radial-gradient(rgba(255,120,200,.75),transparent 70%);animation:twinkle 1s infinite alternate') + P('left:56%;top:28%;width:26%;height:50%;border-radius:50%;background:radial-gradient(rgba(120,200,255,.75),transparent 70%);animation:twinkle 1.3s infinite alternate') + E('🎶', 3, 'left:22%;top:-80%') }),
    sign: () => ({ w: 18, h: 16, html: P('left:46%;top:40%;width:8%;height:60%;background:#8a5a35') + P(`left:0;top:0;width:100%;height:48%;border-radius:${U(0.8)};background:#fff7e0;border:${U(0.6)} solid #c9a46a;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:bold;font-size:${U(1.9)};color:#8a5a35;line-height:1.1`, 'Herzlich<br>willkommen,<br>Herr Klee! 🍎') }),
    snowman: (c) => ({ w: 13, h: 21, html: ['0;width:80%;left:10%;height:46', '38%;width:60%;left:20%;height:36', '66%;width:44%;left:28%;height:27'].map((x) => P(`bottom:${x}%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#d9e4f0)`)).join('')
      + P('left:39%;bottom:79%;width:6%;height:4%;border-radius:50%;background:#222') + P('left:55%;bottom:79%;width:6%;height:4%;border-radius:50%;background:#222')
      + P('left:48%;bottom:74%;width:22%;height:4%;background:#ff8a1f;clip-path:polygon(0 0,100% 50%,0 100%)') + P(`left:24%;bottom:64%;width:52%;height:7%;border-radius:${U(0.5)};background:${c}`)
      + P(`left:58%;bottom:46%;width:12%;height:20%;border-radius:${U(0.4)};background:${c}`) + P(`left:27%;bottom:89%;width:46%;height:13%;border-radius:50% 50% 12% 12%;background:${c}`)
      + P('left:-12%;bottom:50%;width:32%;height:3%;background:#7a563a;transform:rotate(-25deg)') + P('right:-12%;bottom:50%;width:32%;height:3%;background:#7a563a;transform:rotate(25deg)') }),
    birdhouse: () => ({ w: 11, h: 19, html: P('left:45%;top:38%;width:10%;height:62%;background:#7a563a') + P('left:2%;top:6%;width:96%;height:16%;background:#c0503b;clip-path:polygon(50% 0,100% 100%,0 100%)') + P('left:2%;top:2%;width:96%;height:8%;background:#fff;border-radius:50%')
      + P('left:12%;top:21%;width:76%;height:22%;background:#e2b46a') + P('left:39%;top:26%;width:22%;height:11%;border-radius:50%;background:#5e3a22') + E('🐦', 3, 'left:-26%;top:12%') + E('🐦', 2.6, 'left:84%;top:30%;transform:scaleX(-1)') }),
    xmastree: (k) => {
      const cols = k === 'silber' ? ['#e9eef5', '#5e8fd6'] : k === 'bunt' ? ['#ff5e8a', '#ffd36b', '#5ec8ff', '#7ee081'] : ['#d62f3a', '#ffcf4d'];
      return { w: 19, h: 32, html: P('left:44%;bottom:0;width:12%;height:10%;background:#7a563a') + [[0, 8, 100, 34], [10, 30, 80, 30], [20, 50, 60, 28], [31, 68, 38, 24]].map(([l, b, w, h]) => P(`left:${l}%;bottom:${b}%;width:${w}%;height:${h}%;background:linear-gradient(#3f9f5a,#25683a);clip-path:polygon(50% 0,100% 100%,0 100%)`)).join('')
        + [[28, 14], [62, 16], [45, 26], [22, 32], [70, 33], [38, 44], [58, 47], [48, 60], [36, 59]].map(([x, y], i) => `<i class="ball" style="left:${x}%;bottom:${y}%;background:${cols[i % cols.length]};color:${cols[i % cols.length]};animation-delay:-${i * 0.4}s"></i>`).join('')
        + E('⭐', 4.4, 'left:36%;top:-7%') + E('🎁', 3.6, 'left:-14%;bottom:-2%') + E('🎁', 3, 'left:84%;bottom:-2%') };
    },
    sledhill: () => ({ w: 32, h: 14, html: P('left:0;bottom:0;width:100%;height:100%;border-radius:60% 60% 0 0/100% 100% 0 0;background:radial-gradient(circle at 40% 25%,#fff,#d6e2ee)') + P('left:18%;bottom:0;width:30%;height:56%;background:repeating-linear-gradient(-30deg,transparent 0 6px,rgba(160,180,210,.35) 6px 8px);border-radius:50% 50% 0 0') + E('🛷', 5.2, 'left:52%;bottom:46%;transform:rotate(-14deg)') + E('⛄', 3.2, 'left:6%;bottom:30%') }),
    stall: (c) => ({ w: 21, h: 21, html: P(`left:0;top:0;width:100%;height:26%;background:repeating-linear-gradient(90deg,${c} 0 12%,#fff 12% 24%);border-radius:${U(0.8)} ${U(0.8)} 0 0`) + P(`left:0;top:25%;width:100%;height:7%;background:radial-gradient(circle at 50% 0,${c} 60%,transparent 62%) 0 0/${U(3)} 100%`)
      + P('left:6%;top:30%;width:6%;height:70%;background:#8a5a35') + P('right:6%;top:30%;width:6%;height:70%;background:#8a5a35') + P('left:0;top:62%;width:100%;height:14%;background:#b07c4c;border-radius:3px;box-shadow:0 3px 0 #7a4e2c')
      + E('☕', 3, 'left:14%;top:45%') + E('🍪', 3, 'left:42%;top:45%') + E('🧣', 3, 'left:68%;top:45%') + [20, 50, 80].map((x) => `<i class="bulb" style="left:${x}%;top:31%;background:#ffe7a0;box-shadow:0 0 ${U(1.6)} ${U(0.6)} #ffe7a0"></i>`).join('') }),
    beehive: () => ({ w: 15, h: 19, html: P('left:12%;bottom:0;width:8%;height:24%;background:#7a563a') + P('right:12%;bottom:0;width:8%;height:24%;background:#7a563a') + ['#f6c945', '#7ec8e8', '#f48fb1'].map((c, i) => P(`left:4%;bottom:${20 + i * 22}%;width:92%;height:21%;border-radius:${U(.5)};background:${c};box-shadow:inset 0 ${U(-.7)} 0 #0002`) + P(`left:38%;bottom:${23 + i * 22}%;width:24%;height:5%;border-radius:${U(.5)};background:#5e3a22`)).join('') + P('left:0;top:4%;width:100%;height:12%;background:#c0503b;clip-path:polygon(50% 0,100% 100%,0 100%)') + E('🐝', 3, 'left:-24%;top:20%', 'sw') + E('🐝', 2.6, 'left:98%;top:44%;animation-delay:-1s', 'sw') }),
    greenhouse: (c) => ({ w: 34, h: 27, html: P(`left:0;top:0;width:100%;height:36%;background:linear-gradient(120deg,#e8fbff,#a9dcec 60%,#d8f5fb);clip-path:polygon(50% 0,100% 100%,0 100%)`) + P(`left:4%;top:35%;width:92%;height:65%;background:linear-gradient(120deg,rgba(232,251,255,.92),rgba(160,214,232,.85));border:${U(.8)} solid ${c};box-sizing:border-box`) + [26, 49, 72].map((x) => P(`left:${x}%;top:35%;width:2.4%;height:65%;background:${c}`)).join('') + P(`left:4%;top:62%;width:92%;height:3%;background:${c}`) + E('🍅', 4, 'left:9%;bottom:6%') + E('🌱', 4, 'left:31%;bottom:4%') + E('🥒', 4, 'left:54%;bottom:6%') + E('🌻', 5, 'left:76%;bottom:4%', 'sw') }),
    fountain: (c) => ({ w: 26, h: 23, html: P(`left:0;bottom:0;width:100%;height:36%;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#9be7ff 0 52%,${c} 54%);box-shadow:0 ${U(.8)} 0 ${darker(c, .7)}`) + P(`left:46%;bottom:20%;width:8%;height:44%;background:${c}`) + P(`left:26%;bottom:54%;width:48%;height:17%;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#b5efff 0 55%,${c} 58%)`) + E('💦', 6, 'left:37%;top:4%', 'sw') + E('💧', 2.6, 'left:20%;top:44%', 'sw') + E('💧', 2.6, 'left:70%;top:46%;animation-delay:-1s', 'sw') + '<i class="ripple" style="top:72%;left:38%;height:18%"></i>' }),
    arch: (f) => ({ w: 23, h: 29, html: P(`left:6%;top:0;width:88%;height:100%;border:${U(1.6)} solid #fff;border-bottom:0;border-radius:50% 50% 0 0/42% 42% 0 0;box-sizing:border-box`) + [[2, 78], [0, 58], [1, 38], [10, 18], [28, 4], [48, 0], [68, 6], [82, 22], [88, 42], [86, 62], [84, 80]].map(([x, y]) => E(f, 3.6, `left:${x - 2}%;top:${y}%`)).join('') + P('left:18%;bottom:0;width:64%;height:7%;border-radius:50%;background:#d9d2c6') }),
    coop: () => ({ w: 23, h: 18, html: P('left:8%;top:28%;width:58%;height:60%;background:repeating-linear-gradient(90deg,#d98a4a 0 12%,#c97a3c 12% 14%)') + P('left:2%;top:0;width:70%;height:32%;background:#6b7fb5;clip-path:polygon(50% 0,100% 100%,0 100%)') + P(`left:26%;top:46%;width:20%;height:42%;border-radius:50% 50% 0 0;background:#4a2f1c`) + P('left:12%;bottom:0;width:5%;height:14%;background:#7a4e2c') + P('left:56%;bottom:0;width:5%;height:14%;background:#7a4e2c') + E('🐔', 5, 'left:66%;bottom:0', 'sw') + E('🐥', 3, 'left:50%;bottom:-6%') + E('🐥', 3, 'left:90%;bottom:-4%') + E('🐓', 4.4, 'left:-14%;bottom:-2%') }),
    beachchair: (c) => ({ w: 18, h: 21, html: P(`left:4%;top:0;width:92%;height:74%;border-radius:${U(3)} ${U(3)} 0 0;background:#e8cfa0;box-shadow:inset 0 0 0 ${U(.7)} #b98d54`) + P(`left:14%;top:12%;width:72%;height:44%;border-radius:${U(1.4)};background:repeating-linear-gradient(90deg,${c} 0 14%,#fff 14% 28%)`) + P(`left:8%;top:56%;width:84%;height:20%;border-radius:${U(.8)};background:repeating-linear-gradient(90deg,${c} 0 12%,#fff 12% 24%);box-shadow:0 ${U(.7)} 0 #b98d54`) + P('left:8%;bottom:0;width:84%;height:22%;background:repeating-linear-gradient(0deg,#d8b47a 0 20%,#c39a5c 20% 26%)') + E('🥥', 3, 'left:94%;bottom:2%') }),
    broken: () => ({ w: 16, h: 8, html: P('left:0;bottom:0;width:60%;height:30%;background:#9a9086;transform:rotate(-8deg)') + P('left:50%;bottom:10%;width:46%;height:24%;background:#8a8076;transform:rotate(14deg)') + E('🌿', 4, 'left:30%;bottom:20%') }),
  };
  // Freie Objekte (direkt in der Szene)
  const FREE = {
    path(kind) {
      const pts = [[19, 50, 3], [22, 43, 3.4], [27, 36, 3.8], [33, 29, 4.2], [39, 22, 4.6], [44, 15, 5], [48, 8, 5.4]];
      const st = (s) => kind === 'holz' ? `background:linear-gradient(#b07c4c,#8a5a35);border-radius:3px;width:${U(s * 2.4)};height:${U(s * 0.9)}`
        : kind === 'bunt' ? `background:hsl(${rnd(360)},70%,72%);border-radius:30%;width:${U(s * 1.8)};height:${U(s * 0.9)}`
        : `background:radial-gradient(#d9d2c6,#a69d90);border-radius:50%;width:${U(s * 2)};height:${U(s * 0.9)}`;
      return pts.map(([x, y, s]) => `<div class="fr" style="left:${x}%;bottom:${y}%;transform:translateX(-50%);${st(s)};box-shadow:0 2px 0 #0002;z-index:${100 - y}"></div>`).join('');
    },
    deck(c) {
      return `<div class="fr" style="left:0;bottom:22%;width:52%;height:30%;clip-path:polygon(0 0,90% 0,100% 100%,0 100%);background:repeating-linear-gradient(0deg,${c} 0 ${U(3)},${darker(c, .8)} ${U(3)} ${U(3.3)});z-index:40"></div>`;
    },
    deckOld() {
      return `<div class="fr" style="left:0;bottom:22%;width:52%;height:30%;clip-path:polygon(0 0,90% 0,100% 100%,0 100%);background:repeating-linear-gradient(90deg,#a69d92 0 ${U(9)},#8f877d ${U(9)} ${U(9.4)});opacity:.9;z-index:40"></div>` + E('🌿', 4, 'left:10%;bottom:30%;z-index:41') + E('🌾', 5, 'left:34%;bottom:40%;z-index:41') + E('🪨', 3.5, 'left:22%;bottom:25%;z-index:41');
    },
    lights(kind) {
      let h = '<svg class="fr" style="left:0;top:0;width:100%;height:100%;z-index:95;pointer-events:none" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M2 22 Q 26 34 50 22 Q 74 34 98 22" stroke="#444" stroke-width=".3" fill="none"/></svg>';
      const cols = kind === 'bunt' ? ['#ff5e8a', '#ffd36b', '#7ee081', '#5ec8ff', '#c48af0'] : ['#ffe7a0'];
      for (let i = 0; i <= 16; i++) {
        const t = (i % 8) / 8, x = 2 + i * 6;
        const y = 22 + 12 * (1 - Math.pow(2 * t - 1, 2)) * 0.5 + (i === 8 || i === 16 || i === 0 ? 0 : 0);
        h += kind === 'sterne' ? E('⭐', 2.2, `left:${x}%;top:${y}%;transform:translate(-50%,-10%);z-index:96`)
          : `<i class="bulb" style="left:${x}%;top:${y}%;background:${cols[i % cols.length]};box-shadow:0 0 ${U(1.6)} ${U(0.6)} ${cols[i % cols.length]};animation-delay:-${i * 0.3}s"></i>`;
      }
      return h;
    },
    garland(kind) {
      const cols = kind === 'rosa' ? ['#ff9cc2', '#ffd1e3', '#e0457b'] : kind === 'panda' ? ['#222', '#fff'] : ['#ff5e8a', '#ffd36b', '#7ee081', '#5ec8ff', '#c48af0'];
      let h = '<svg class="fr" style="left:0;top:0;width:100%;height:100%;z-index:94;pointer-events:none" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 12 Q 50 30 100 12" stroke="#666" stroke-width=".3" fill="none"/></svg>';
      for (let i = 0; i < 20; i++) {
        const x = 2.5 + i * 5, t = x / 100, y = 12 + 18 * (1 - Math.pow(2 * t - 1, 2)) * 0.5;
        h += `<i class="pennant" style="left:${x}%;top:${y}%;background:${cols[i % cols.length]}"></i>`;
      }
      return h;
    },
    tufts() { return [[30, 30], [62, 18], [72, 40], [40, 12], [86, 28], [55, 44], [24, 8], [80, 8]].map(([x, y]) => E('🌾', 4.5, `left:${x}%;bottom:${y}%;z-index:${100 - y}`)).join(''); },
    eggs() { return [[12, 12], [30, 30], [46, 10], [63, 32], [77, 12], [90, 26], [22, 46], [55, 20]].map(([x, y], i) => `<div class="fr" style="left:${x}%;bottom:${y}%;width:${U(2.3)};height:${U(3)};border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:repeating-linear-gradient(${i * 30}deg,${['#ff8ab5', '#7ec8e8', '#ffd36b', '#9be07e'][i % 4]} 0 ${U(.7)},#fff ${U(.7)} ${U(1.1)});box-shadow:inset ${U(-.3)} ${U(-.4)} 0 #0002,0 ${U(.3)} ${U(.5)} #0003;z-index:${101 - y}"></div>`).join('') + E('🐇', 4.6, 'left:36%;bottom:14%;z-index:88', 'sw') + E('🧺', 4.4, 'left:69%;bottom:5%;z-index:96'); },
    balloon() { return `<div class="fr sw" style="left:50%;top:3%;width:${U(27)};height:${U(41)};margin-left:${U(-13.5)};z-index:92">` + P('left:0;top:0;width:100%;height:66%;border-radius:50% 50% 48% 48%/52% 52% 48% 48%;background:repeating-linear-gradient(90deg,#ff6f9c 0 14%,#ffd36b 14% 28%,#fff 28% 36%,#7ec8e8 36% 50%);box-shadow:inset ' + U(-3) + ' ' + U(-3) + ' 0 #0001') + P('left:33%;top:63%;width:1.5%;height:17%;background:#8a5a35') + P('left:65%;top:63%;width:1.5%;height:17%;background:#8a5a35') + P('left:29%;top:79%;width:42%;height:20%;border-radius:0 0 22% 22%;background:repeating-linear-gradient(0deg,#b07c4c 0 16%,#8a5a35 16% 22%)') + `<div style="position:absolute;left:30%;top:69%;display:flex">${F('olivia', 34, 'nobadge')}${F('elmo', 30, 'nobadge')}</div>` + '</div>'; },
    fireworks() { const cols = ['#ff5e8a', '#ffd36b', '#7ee081', '#5ec8ff', '#c48af0']; return [[16, 10], [50, 6], [82, 12], [33, 18], [66, 20]].map(([x, y], i) => `<i class="fw" style="left:${x}%;top:${y}%;--c:${cols[i]};animation-delay:${i * 0.55}s"></i>`).join('') + E('🎈', 5, 'left:6%;bottom:30%;z-index:90') + E('🎈', 4.5, 'left:94%;bottom:36%;z-index:90'); },
    xmas() { return FREE.lights('bunt') + E('🎁', 5, 'left:44%;bottom:5%;z-index:96') + E('🎁', 4, 'left:51%;bottom:3%;z-index:97') + E('🎁', 4.4, 'left:38%;bottom:2%;z-index:97') + '<div class="fr xbanner">Frohe Weihnachten!</div>'; },
  };

  /* ================= Gartenbereiche & Aufgaben ================= */
  const AREAS = [
    {
      id: 'vorgarten', name: 'Der verwilderte Vorgarten', icon: '🏡', bg: 'front',
      intro: [
        ['olivia', 'Endlich! Unser eigener Garten! … Oh. Der ist ja ein bisschen … verwildert.'],
        ['martin', 'Ein bisschen? Ich glaube, da hinten im Gestrüpp wohnt ein Wildschwein.'],
        ['elmo', 'WUFF! (Übersetzung: Es ist PERFEKT zum Buddeln!)'],
        ['ava', 'Mama, ich will eine Schaukel! Und einen Teich! Und ein Pony!'],
        ['olivia', 'Eins nach dem anderen, Schatz. Wir machen daraus den schönsten Garten der ganzen Straße!'],
        ['martin', 'Für jede Aufgabe brauchen wir Sterne ⭐. Die gibt es für jedes gewonnene Level. Einen Stern schenke ich dir schon mal!'],
      ],
      tasks: [
        { id: 'muell', n: 'Gerümpel wegräumen', cost: 1, x: 56, y: 28, before: 'mess', item: 'gnome', s: 1.3,
          after: [['martin', 'Ich habe drei alte Fahrräder, einen Kühlschrank und … einen Gartenzwerg gefunden!'], ['ava', 'Der Zwerg darf bleiben! Er heißt jetzt Herr Zipfel.']] },
        { id: 'rasen', n: 'Rasen mähen', cost: 1, lawn: true,
          before_d: [['steffen', 'Hallo Nachbarn! Ich bin Steffen von gegenüber. Ihr braucht einen Rasenmäher? Meiner fährt fast von alleine!']],
          after: [['olivia', 'Danke, Steffen! Wie frisch das riecht!'], ['elmo', 'WUFF! (Wo sind meine Verstecke hin?!)']] },
        { id: 'weg', n: 'Gartenweg legen', cost: 1, free: 'path', variants: [['Natursteine', 'stein', '🪨'], ['Holzplanken', 'holz', '🪵'], ['Bunte Fliesen', 'bunt', '🌈']],
          after: [['klee', 'Hrmpf. Ihr Weg ist zwei Zentimeter breiter als erlaubt.'], ['olivia', 'Guten Tag, Herr Klee …'], ['elmo', 'Grrrr …'], ['klee', 'Und halten Sie den Hund von meinem Zaun fern!']] },
        { id: 'beet', n: 'Blumenbeet anlegen', cost: 2, x: 75, y: 33, before: 'weeds', item: 'flowerbed', s: 1.1, variants: [['Tulpen', '🌷', '🌷'], ['Rosen', '🌹', '🌹'], ['Sonnenblumen', '🌻', '🌻']],
          before_d: [['uschi', 'Hallöchen! Wir sind Uschi und Manfred von nebenan. Ich hab euch Ableger aus meinem Garten mitgebracht!'], ['manfred', 'Und Kuchen. Uschi bringt immer Kuchen.']],
          after: [['uschi', 'Wunderschön! Und wenn ihr mal Hilfe braucht – einfach über den Zaun rufen.']] },
        { id: 'bank', n: 'Bank am Haus', cost: 2, x: 40, y: 40, before: 'broken', item: 'bench', s: 1.1, variants: [['Holz', '#a8703f', '🪵'], ['Weiß', '#f4f1ea', '🤍'], ['Rosa', '#f4a7c4', '🌸']],
          after: [['martin', 'Unsere erste Gartenbank. Ich fühle mich wie ein richtiger Gartenbesitzer.'], ['olivia', 'Setz dich, Ritter Martin. Kaffee?']] },
        { id: 'huette', n: 'Hütte für Elmo', cost: 2, x: 87, y: 12, before: 'weeds', item: 'doghouse', s: 1.2, variants: [['Rot', '#c0503b', '❤️'], ['Blau', '#3d6fb5', '💙'], ['Grün', '#3f9f5a', '💚']],
          after: [['elmo', 'WUFF WUFF! (Ein Palast! Für MICH!)'], ['wolfgang', 'AUUUUH! Wer hat meinen schönen Unkraut-Garten aufgeräumt?! Ich bin der WÜTENDE WOLFGANG – und ich LIEBE Disteln!'], ['ava', 'Ein Wolf! Papa, darf ich ihn streicheln?'], ['wolfgang', 'Äh … nein! Ich bin gefährlich! … Glaube ich.'], ['elmo', 'WUFF! WUFF! WUFF!'], ['wolfgang', 'Ihr hört noch von mir! *rennt weg*']] },
      ],
      done: [['olivia', 'Der Vorgarten ist fertig! Und hinterm Haus wartet die Terrasse …'], ['martin', 'Und dieser Wolf … der kommt bestimmt wieder.']],
    },
    {
      id: 'terrasse', name: 'Terrasse & Grillplatz', icon: '🍖', bg: 'terrace',
      intro: [
        ['stefania', 'Olivia, Kind! Und das soll eine Terrasse werden? Da muss aber noch einiges passieren.'],
        ['jan', 'Lass mal, Stefania. Ich hab den Werkzeugkasten im Auto.'],
        ['olivia', 'Mama, Papa – schön, dass ihr da seid!'],
      ],
      tasks: [
        { id: 'deck', n: 'Terrassendielen verlegen', cost: 2, free: 'deck', freeBefore: 'deckOld', variants: [['Eiche hell', '#d9a86c', '🪵'], ['Nussbaum', '#8a5a35', '🌰'], ['Grau', '#a9a39b', '🩶']],
          before_d: [['jan', 'Erst messen, dann sägen. Martin, das war jetzt zweimal gesägt und immer noch zu kurz?'], ['martin', 'Ich bin Informatiker, keine Säge!']],
          after: [['jan', 'Na also. Fast ohne Fluchen.']] },
        { id: 'moebel', n: 'Gartenmöbel', cost: 2, x: 22, y: 30, item: 'tableset', s: 1.1, variants: [['Holz', '#b07c4c', '🪵'], ['Weiß', '#f2efe8', '🤍'], ['Mintgrün', '#9fd8c4', '🌿']],
          after: [['stefania', 'Jetzt fehlt nur noch ein Kaffee. Und ein Stück Kuchen. Und dass Martin sich mal hinsetzt.']] },
        { id: 'schirm', n: 'Sonnenschirm', cost: 2, x: 34, y: 34, item: 'parasol', s: 1, variants: [['Pink', '#ff7aa8', '🩷'], ['Gelb', '#ffd34d', '💛'], ['Mint', '#7ed9c3', '💚']],
          after: [['olivia', 'Herrlich schattig. Hier lese ich ab jetzt jeden Sonntag.']] },
        { id: 'grill', n: 'Grill aufbauen', cost: 2, x: 64, y: 30, before: 'weeds', item: 'grill', s: 1.2, variants: [['Schwarz', '#2d2d2d', '🖤'], ['Rot', '#c0392b', '❤️'], ['Blau', '#2f6fb5', '💙']],
          after: [['martin', 'Hiermit ernenne ich mich offiziell zum Grillmeister.'], ['elmo', '*schnüffel schnüffel* (WÜRSTCHEN-ALARM!)']] },
        { id: 'kraeuter', n: 'Kräuterbeet', cost: 2, x: 84, y: 38, before: 'weeds', item: 'herbs', s: 1,
          before_d: [['stefania', 'Basilikum, Rosmarin, Schnittlauch – und Petersilie für Martin. Der isst zu wenig Grünes.']],
          after: [['martin', 'Ich esse genug Grünes. Gummibärchen gibt es auch in Grün.']] },
        { id: 'grillfest', n: 'Erstes Grillfest!', cost: 3, free: 'lights', freeArg: 'warm',
          before_d: [['olivia', 'Wir laden die ganze Nachbarschaft ein!'], ['manfred', 'Ich bringe Senf mit. Fünf Sorten.'], ['uschi', 'Und ich Kuchen!']],
          after: [['wolfgang', 'Mmmh, Würstchen! … Äh, ich meine: Würstchen sind DOOF! *mampf mampf*'], ['elmo', 'WUFF!! (DIEB!)'], ['wolfgang', 'Aua, nicht beißen! *flitzt mit drei Würstchen davon*'], ['uschi', 'Der arme Wolf hat wohl Hunger. Nächstes Mal machen wir ihm einen Teller.']] },
      ],
      done: [['ava', 'Jetzt bin ICH dran! Ich will den tollsten Spielplatz der Welt!']],
    },
    {
      id: 'spielplatz', name: 'Avas Spielparadies', icon: '🛝', bg: 'play',
      intro: [
        ['katharina', 'Hallo! Ich bin Katharina, das ist Markus – und das sind Elisabeth und Anna. Wir haben gehört, hier entsteht ein Spielplatz?'],
        ['elisabeth', 'Ich bin schon fünf! Ich kann schon ganz hoch schaukeln!'],
        ['anna', 'Ava! Ava! Spielen!'],
        ['ava', 'Kommt mit, ich zeig euch alles! Hier wird die Rutsche, und da die Schaukel, und da …'],
      ],
      tasks: [
        { id: 'sandkasten', n: 'Sandkasten', cost: 2, x: 22, y: 12, before: 'weeds', item: 'sandbox', s: 1.2, variants: [['Holz', '#b07c4c', '🪵'], ['Blau', '#4f8fd6', '💙'], ['Rot', '#d9534f', '❤️']],
          after: [['anna', 'Kuchen backen! Sandkuchen!'], ['ava', 'Für Elmo backen wir einen Knochenkuchen.']] },
        { id: 'schaukel', n: 'Schaukel', cost: 3, x: 44, y: 34, item: 'swing', s: 1.1, variants: [['Rosa', '#f48fb1', '🩷'], ['Blau', '#5c9ce6', '💙'], ['Regenbogen', '#ffb84d', '🌈']],
          after: [['elisabeth', 'Guck mal, Ava – so geht das: Beine vor, Beine zurück!'], ['ava', 'HÖHER, PAPA! Bis zu den Wolken!']] },
        { id: 'rutsche', n: 'Rutsche', cost: 2, x: 66, y: 30, item: 'slide', s: 1.1, variants: [['Gelb', '#ffcc33', '💛'], ['Rot', '#e74c3c', '❤️'], ['Grün', '#4caf50', '💚']],
          after: [['anna', 'Nochmaaaal!'], ['martin', 'Ich hab sie auch getestet. Für die Sicherheit. Natürlich.']] },
        { id: 'trampolin', n: 'Trampolin', cost: 3, x: 82, y: 10, before: 'weeds', item: 'trampoline', s: 1.1, variants: [['Grün', '#6cc070', '💚'], ['Lila', '#9b6fe0', '💜'], ['Pink', '#ff7aa8', '🩷']],
          after: [['ava', 'Papa, ich zeig dir die Judo-Fallschule – auf dem Trampolin!'], ['martin', 'Uff. Okay, das war ein sehr sauberer Wurf.']] },
        { id: 'spielhaus', n: 'Spielhaus', cost: 3, x: 14, y: 36, before: 'weeds', item: 'playhouse', s: 1.1, variants: [['Rosa', '#f8c4d8', '🩷'], ['Gelb', '#ffe08a', '💛'], ['Hellblau', '#bfe0f7', '💙']],
          before_d: [['markus', 'Lass mich das Spielhaus aufbauen. Martin, du hältst die Anleitung übrigens falsch herum.']],
          after: [['katharina', 'Das ist ja süß! Da wollen unsere zwei gar nicht mehr nach Hause.']] },
        { id: 'kletterbaum', n: 'Kletterbaum', cost: 3, x: 89, y: 38, before: 'deadtree', item: 'climbtree', s: 1,
          after: [['ava', 'Papa und ich klettern um die Wette!'], ['wolfgang', '… Darf … darf ich auch mal rutschen?'], ['ava', 'Nur wenn du lieb bist!'], ['wolfgang', 'Ich bin … ein bisschen lieb. Manchmal. Dienstags.'], ['ava', 'Heute ist Dienstag! Komm!']] },
      ],
      done: [['maike', 'Olivia! Ich hab gehört, du baust dir hier ein Paradies? Ich will einen Pavillon für unsere Mädelsabende!']],
    },
    {
      id: 'teich', name: 'Teich & Pavillon', icon: '🪷', bg: 'pond',
      intro: [
        ['olivia', 'Maike! Endlich bist du da!'],
        ['maike', 'Hier hinten wird es perfekt: ein Teich, ein Pavillon, Lichterketten … und eine Hängematte nur für dich.'],
        ['martin', 'Und ich darf graben. Juhu.'],
      ],
      tasks: [
        { id: 'teichbau', n: 'Teich anlegen', cost: 2, x: 50, y: 8, before: 'mud', item: 'pond', s: 1,
          after: [['elmo', 'WUFF! (Endlich darf ich OFFIZIELL buddeln!)'], ['martin', 'Elmo hat schneller gegraben als ich.']] },
        { id: 'fische', n: 'Seerosen & Fische', cost: 2, upgrade: true, needs: 'teichbau',
          after: [['ava', 'Die Fische heißen Panda, Mieze, Elmo Zwei und … Wolfgang.'], ['olivia', 'Wolfgang?'], ['ava', 'Der guckt immer so grummelig.']] },
        { id: 'bruecke', n: 'Kleine Brücke', cost: 3, needs: 'teichbau', x: 50, y: 13, item: 'bridge', s: 1, variants: [['Rot wie im Panda-Park', '#c0392b', '🐼'], ['Holz', '#a8703f', '🪵'], ['Weiß', '#f4f1ea', '🤍']],
          after: [['olivia', 'Wie die Brücke beim Panda-Tag! Weißt du noch, Martin?'], ['martin', 'Mit den Panda-Mützen. Klar weiß ich das.']] },
        { id: 'pavillon', n: 'Pavillon', cost: 3, x: 17, y: 34, before: 'weeds', item: 'pavilion', s: 1, variants: [['Rosa', '#f48fb1', '🩷'], ['Weiß', '#f4f1ea', '🤍'], ['Lila', '#a98be0', '💜']],
          after: [['maike', 'Mädelsabend! Ich hab Holunderschorle und Erdbeeren mitgebracht.'], ['larissa', 'Und ich die Gesellschaftsspiele! Hallo zusammen!'], ['martin', 'Ich … geh dann mal Ava ins Bett bringen.']] },
        { id: 'lichter', n: 'Lichterketten', cost: 3, free: 'lights', variants: [['Warmweiß', 'warm', '💡'], ['Bunt', 'bunt', '🌈'], ['Sterne', 'sterne', '⭐']],
          after: [['olivia', 'Ist das schön … wie ein kleines Märchen.']] },
        { id: 'haengematte', n: 'Hängematte für Olivia', cost: 3, x: 84, y: 30, before: 'weeds', item: 'hammock', s: 1, variants: [['Gestreift Blau', '#5c9ce6', '💙'], ['Pink', '#ff7aa8', '🩷'], ['Sonnengelb', '#ffcc33', '💛']],
          after: [['olivia', 'Aaah. Niemand stört mich jetzt. Niemand.'], ['wolfgang', 'Hehehe … ein bisschen Matsch in den Teich, und … WAAAH! *platsch*'], ['ava', 'Der Wolf ist in den Teich gefallen! Papa, hilf ihm!'], ['wolfgang', '*blubb* Ihr … ihr rettet mich? Obwohl ich eure Würstchen geklaut habe?'], ['olivia', 'Bei uns wird niemand im Teich gelassen. Auch kein wütender Wolf.'], ['wolfgang', '… Danke. *schnief*']] },
      ],
      done: [['olivia', 'Der Garten ist fast fertig. Zeit für ein großes Fest – mit ALLEN!'], ['martin', 'Mit allen? Auch mit Herrn Klee?'], ['olivia', 'Mit allen.']],
    },
    {
      id: 'fest', name: 'Das große Gartenfest', icon: '🎉', bg: 'fest',
      intro: [
        ['olivia', 'Alle sind eingeladen: Mama und Papa, die Nachbarn, Katharina und Markus mit den Mädchen, Maike und Larissa …'],
        ['ava', 'Und Elmo! Und der Wolf!'],
        ['martin', 'Na dann – auf zum schönsten Gartenfest der Straße!'],
      ],
      tasks: [
        { id: 'tafel', n: 'Lange Festtafel', cost: 3, x: 52, y: 16, item: 'longtable', s: 1, variants: [['Weiße Decke', '#ffffff', '🤍'], ['Rot-weiß kariert', 'repeating-conic-gradient(#e74c3c 0 25%,#fff 0 50%) 0 0/12px 12px', '🟥'], ['Blumenmuster', 'radial-gradient(#f48fb1 20%,transparent 22%) 0 0/10px 10px,#fff4e8', '🌼']],
          after: [['stefania', 'Eine Tafel wie bei uns früher auf dem Land. Wunderbar, Kind!'], ['jan', 'Die Bänke hab ich gebaut. Martin hat die Schrauben gehalten.']] },
        { id: 'girlande', n: 'Wimpelgirlanden', cost: 2, free: 'garland', variants: [['Bunt', 'bunt', '🌈'], ['Rosa', 'rosa', '🩷'], ['Panda schwarz-weiß', 'panda', '🐼']],
          after: [['ava', 'Pandas! Überall Pandas!']] },
        { id: 'buffet', n: 'Buffet', cost: 3, x: 84, y: 32, item: 'buffet', s: 1,
          before_d: [['uschi', 'Ich habe drei Kuchen gebacken. Und eine Torte. Und Muffins, falls jemand keinen Kuchen mag.'], ['manfred', 'Uschi, es sind nur 20 Leute.']],
          after: [['martin', 'Und der Grillmeister liefert die Würstchen!'], ['steffen', 'Ich hab Getränke mitgebracht – und meinen Rasenmäher. Man weiß ja nie.']] },
        { id: 'tanzflaeche', n: 'Tanzfläche', cost: 3, x: 22, y: 14, item: 'dancefloor', s: 1.1, variants: [['Holz', 'repeating-linear-gradient(90deg,#c58f5c 0 14px,#b07c4c 14px 16px)', '🪵'], ['Schachbrett', 'repeating-conic-gradient(#222 0 25%,#fff 0 50%) 0 0/18px 18px', '♟️'], ['Glitzer', 'linear-gradient(135deg,#ff9cc2,#c48af0,#7ed9ff,#ffd36b)', '✨']],
          after: [['maike', 'DJ Maike legt auf!'], ['elisabeth', 'Anna, Ava – wir tanzen!'], ['anna', 'Tanzen! Tanzen!']] },
        { id: 'einladung', n: 'Herrn Klee einladen', cost: 3, x: 92, y: 8, item: 'sign', s: 1,
          before_d: [['olivia', 'Herr Klee? Wir feiern heute ein Gartenfest. Und Sie sind herzlich eingeladen.'], ['klee', 'Ein Fest? Bei Ihnen? Ich … ich war seit 1987 auf keinem Fest mehr.'], ['ava', 'Dann wird es aber Zeit!']],
          after: [['klee', 'Ich habe … einen Apfelkuchen mitgebracht. Und der Weg ist übrigens genau richtig breit.'], ['elmo', 'WUFF! (Darf ich mal am Kuchen schnüffeln?)'], ['klee', 'Na gut. Aber nur schnüffeln.']] },
        { id: 'feier', n: 'Das Fest beginnt!', cost: 4, free: 'fireworks',
          before_d: [['martin', 'Alle sind da. Fast alle …'], ['wolfgang', '*räusper* Darf ich … reinkommen? Ich hab Blumen mitgebracht. Okay, es ist Unkraut. Aber hübsches Unkraut.']],
          after: [['ava', 'Für dich, Wolfgang! Ein Blumenkranz!'], ['wolfgang', 'Für … für mich? Mir hat noch nie jemand einen Blumenkranz geschenkt. *schnief*'], ['wolfgang', 'Ich bin jetzt nicht mehr der Wütende Wolfgang. Ich bin der … Wunderbare Wolfgang!'], ['elmo', 'WUFF! (Er darf bleiben. Aber die Würstchen gehören MIR.)'], ['olivia', 'Was für ein Garten. Was für ein Tag. Danke, ihr Lieben!']] },
      ],
      done: [['olivia', 'Was für ein Sommer! Das vergessen wir nie.'], ['ava', 'Mama, und wann schneit es endlich?'], ['martin', 'Bald, Schatz. Und dann wird unser Garten ein Wintermärchen.']],
    },
    {
      id: 'winter', name: 'Winterzauber', icon: '⛄', bg: 'winter',
      intro: [
        ['ava', 'ES SCHNEIT! Mama! Papa! Elmo! Alles ist weiß!'],
        ['elmo', 'WUFF! (Was ist das kalte Zeug? Ich MUSS es fressen!)'],
        ['olivia', 'Unser erster Winter im Garten. Bis Weihnachten machen wir ein kleines Wintermärchen daraus.'],
        ['martin', 'Mit Schneemann, Weihnachtsbaum und Punsch. Und alle sind eingeladen.'],
      ],
      tasks: [
        { id: 'schneemann', n: 'Schneemann bauen', cost: 3, x: 28, y: 22, item: 'snowman', s: 1.1, variants: [['Roter Schal', '#d62f3a', '🧣'], ['Panda-Mütze', '#2b2b2b', '🐼'], ['Rosa Mütze', '#f48fb1', '🩷']],
          after: [['ava', 'Der heißt Herr Frosty! Und er ist mein Freund.'], ['elmo', '*schnüffel* (Die Karotte gehört MIR.)'], ['martin', 'Elmo, nein! Das ist seine Nase!']] },
        { id: 'vogelhaus', n: 'Futterhaus für die Vögel', cost: 3, x: 82, y: 34, item: 'birdhouse', s: 1,
          before_d: [['uschi', 'Im Winter haben die Meisen Hunger. Ich hab euch Meisenknödel mitgebracht – und Plätzchen für euch.']],
          after: [['manfred', 'Da! Ein Rotkehlchen! Uschi, hol das Fernglas!'], ['ava', 'Psst, Opa Manfred, sonst fliegt es weg!']] },
        { id: 'baum', n: 'Weihnachtsbaum schmücken', cost: 3, x: 56, y: 36, item: 'xmastree', s: 1, variants: [['Rot & Gold', 'rot', '❤️'], ['Silber & Blau', 'silber', '🩵'], ['Kunterbunt', 'bunt', '🌈']],
          before_d: [['stefania', 'Olivia, schau mal: Diese Kugeln hingen schon an deinem ersten Weihnachtsbaum.'], ['olivia', 'Mama … die gibt es noch?'], ['jan', 'Deine Mutter wirft nichts weg. Gar nichts.']],
          after: [['ava', 'Oma, darf ich den Stern oben draufsetzen?'], ['jan', 'Komm, ich heb dich hoch. Hepp!']] },
        { id: 'rodeln', n: 'Rodelhügel', cost: 4, x: 18, y: 6, item: 'sledhill', s: 1,
          before_d: [['markus', 'Wir haben Schlitten mitgebracht! Martin, du schaufelst, ich baue die Bahn.']],
          after: [['elisabeth', 'Ava, setz dich vorne hin, ich lenke!'], ['anna', 'Ich auch! Ich auch!'], ['katharina', 'Und die Papas ziehen den Schlitten wieder hoch.'], ['martin', 'Das ist das beste Krafttraining seit Jahren.']] },
        { id: 'bude', n: 'Punsch-Bude', cost: 4, x: 86, y: 8, item: 'stall', s: 1, variants: [['Rot-Weiß', '#d62f3a', '❤️'], ['Grün-Weiß', '#3f9f5a', '💚'], ['Blau-Weiß', '#3d6fb5', '💙']],
          after: [['maike', 'Kinderpunsch für die Kleinen, Glühwein für die Großen!'], ['larissa', 'Und Lebkuchenherzen für alle.'], ['steffen', 'Ich hab Holz für die Feuerschale gehackt.'], ['klee', 'Ich … habe Plätzchen gebacken. Nach dem Rezept meiner Mutter.'], ['olivia', 'Herr Klee, die sind ja köstlich!']] },
        { id: 'bescherung', n: 'Weihnachtsabend im Garten', cost: 4, free: 'xmas',
          before_d: [['martin', 'Alle sind da. Die Lichter brennen. Fehlt nur noch …'], ['wolfgang', 'HO HO HOOO! … äh, ich meine: AUUUH! Der Weihnachtswolf ist da!'], ['wolfgang', 'Ich hab für jeden ein Geschenk. Selbst gestrickt. Die Socken haben nur … unterschiedlich viele Löcher.']],
          after: [['ava', 'Danke, Wolfgang! Du bist der beste Wolf der Welt!'], ['elmo', 'WUFF! (Er hat mir einen Knochen gestrickt. Ich mag ihn jetzt.)'], ['stefania', 'Kinder, was für ein schönes Fest.'], ['olivia', 'Aus einem verwilderten Garten ist ein Zuhause für alle geworden. Frohe Weihnachten, ihr Lieben!']] },
      ],
      done: [],
    },
    {
      id: 'lenz', name: 'Frühlingserwachen', icon: '🌷', bg: 'lenz',
      intro: [
        ['ava', 'Mama! Der Schneemann ist weg! Da liegt nur noch die Karotte!'],
        ['elmo', '*schmatz* (Welche Karotte?)'],
        ['jan', 'Hinter der Hecke ist noch ein ganzes Stück Garten. Das hab ich beim Laubharken gefunden.'],
        ['olivia', 'Noch mehr Garten? Martin, hol die Handschuhe. Jetzt wird es ernst.'],
        ['klee', 'Ich weise darauf hin: Hier liegen Findlinge. Die brauchen DREI Treffer. Ich habe nachgezählt.'],
      ],
      tasks: [
        { id: 'kirsche', n: 'Kirschbaum pflanzen', cost: 4, x: 14, y: 34, item: 'tree', s: 1, variants: [['Kirschblüten', '🌸', '🌸'], ['Zitronen', '🍋', '🍋'], ['Herzen', '💗', '💗']],
          after: [['stefania', 'In drei Jahren gibt es Kirschkuchen!'], ['ava', 'Drei Jahre? Ich hab JETZT Hunger.']] },
        { id: 'bienen', n: 'Ein Haus für die Bienen', cost: 4, x: 88, y: 36, item: 'beehive', s: 1,
          before_d: [['uschi', 'Meine Schwester züchtet Bienen. Sie sind sehr höflich. Meistens.']], after: [['wolfgang', 'Honig! Darf ich mal … AUA!'], ['uschi', 'Man fragt vorher, Wolfgang.']] },
        { id: 'huehner', n: 'Hühnerstall bauen', cost: 5, x: 78, y: 14, item: 'coop', s: 1,
          before_d: [['markus', 'Der Stall ist fertig. Fehlen nur noch die Hühner.'], ['ava', 'Ich hab schon Namen! Gisela, Gisela und Gisela!']], after: [['elmo', 'WUFF! (Die gucken so. Warum gucken die so?)'], ['martin', 'Das große Huhn hat gerade meinen Zollstock geklaut.']] },
        { id: 'brunnen', n: 'Springbrunnen', cost: 5, x: 50, y: 24, item: 'fountain', s: 1, variants: [['Weißer Stein', '#e4dfd6', '🤍'], ['Terrakotta', '#d2794a', '🧡'], ['Rosa Marmor', '#f3b6cb', '🩷']],
          after: [['jan', 'Wasserdruck: perfekt. Vielleicht ein bisschen zu perfekt.'], ['manfred', 'Uschi! Es regnet nur bei uns!']] },
        { id: 'glashaus', n: 'Gewächshaus', cost: 5, x: 24, y: 10, item: 'greenhouse', s: 1, variants: [['Weiß', '#ffffff', '🤍'], ['Salbeigrün', '#7fa98a', '💚'], ['Holz', '#a8744c', '🤎']],
          before_d: [['klee', 'Ich hätte da noch 124 Glasscheiben. Alphabetisch sortiert.']], after: [['olivia', 'Tomaten, Gurken, Sonnenblumen! Und es riecht nach Sommer.'], ['klee', 'Scheibe 87 ist etwas schief. Ich sage nichts. Ich wollte es nur gesagt haben.']] },
        { id: 'bogen', n: 'Rosenbogen', cost: 5, x: 64, y: 40, item: 'arch', s: 1, variants: [['Rote Rosen', '🌹', '🌹'], ['Hibiskus', '🌺', '🌺'], ['Sonnenblumen', '🌻', '🌻']],
          after: [['martin', 'Darf ich bitten, Gartenkönigin?'], ['olivia', 'Du stehst auf meiner Gießkanne, Martin.']] },
        { id: 'ostern', n: 'Große Eiersuche', cost: 5, free: 'eggs',
          before_d: [['katharina', 'Wir haben hundert Eier versteckt. Leider weiß keiner mehr, wo.']], after: [['elisabeth', 'Siebenundneunzig!'], ['anna', 'Achtundneunzig!'], ['elmo', '*rülps* (Hundert.)']] },
        { id: 'strandkorb', n: 'Strandkorb für zwei', cost: 6, x: 40, y: 3, item: 'beachchair', s: 1.05, variants: [['Blau-Weiß', '#3d7fc4', '💙'], ['Rot-Weiß', '#d64550', '❤️'], ['Rosa-Weiß', '#ee7fa8', '🩷']],
          after: [['maike', 'So. Hinsetzen, Olivia. Zehn Minuten. Keiner fragt was.'], ['ava', 'Mama? Mama! Mamaaa?'], ['maike', '… fünf Minuten.']] },
        { id: 'ballon', n: 'Der Ballon steigt auf', cost: 6, free: 'balloon',
          before_d: [['wolfgang', 'Ich habe etwas gebastelt. Aus Bettlaken. SEHR vielen Bettlaken.'], ['stefania', 'DAS sind also meine Bettlaken!']], after: [['olivia', 'Von hier oben sieht man alles. Jeden Baum, jeden Weg. Das haben wir alles gemacht!'], ['elmo', 'WUFF! (Ich sehe drei Bratwurststände.)'], ['wolfgang', 'Ich halte unten die Schnur. Ganz fest. Ich lasse nie wieder jemanden los.']] },
      ],
      done: [['olivia', 'Vier Jahreszeiten, ein Garten. Jetzt ist er wirklich fertig.'], ['jan', 'Hinter dem Schuppen wäre noch …'], ['olivia', 'PAPA.']],
    },
  ];
  const ALLTASKS = AREAS.flatMap((a, ai) => a.tasks.map((t) => ({ ...t, area: ai })));
  let DREAM = false; // Traumgarten für Titel und Abspann: alles fertig
  const isDone = (id) => DREAM || S.done[id] !== undefined;
  const areaDone = (ai) => AREAS[ai].tasks.every((t) => isDone(t.id));
  const currentArea = () => { for (let i = 0; i < AREAS.length; i++) if (!areaDone(i)) return i; return AREAS.length - 1; };
  const maxView = () => Math.min(AREAS.length - 1, currentArea());

  /* ================= Szene zeichnen ================= */
  const COLORS = { olivia: '#e0457b', martin: '#3d6fb5', ava: '#f2a33a', stefania: '#8e6bbf', jan: '#2f7f6f', klee: '#7d7d7d', manfred: '#6a8f3a', uschi: '#d96fa0', steffen: '#3a7bd5', katharina: '#e08a3c', markus: '#5a5fb0', elisabeth: '#ff7aa8', anna: '#6cc0a0', maike: '#c0392b', larissa: '#9b59b6', wolfgang: '#6e6a8a' };
  const PANTS = { olivia: '#3d5a99', martin: '#33384d', ava: '#f07fae', stefania: '#6b5a8a', jan: '#4a4f5a', klee: '#5b5b5b', manfred: '#5a6b3a', uschi: '#7a4a6a', steffen: '#2f4f7f', katharina: '#4a5a8a', markus: '#3a3f5a', elisabeth: '#9b6fe0', anna: '#3fa58a', maike: '#2f2f3f', larissa: '#5a4a8a', wolfgang: '#4b4766' };
  const SPOTS = [[30, 6], [44, 22], [60, 10], [70, 26], [36, 36], [54, 40], [82, 20], [20, 20], [64, 44], [12, 8], [90, 32], [48, 4]];
  function cast(ai) {
    const c = ['olivia', 'martin', 'ava'];
    const d = (id) => isDone(id);
    if (ai === 0) { if (d('rasen')) c.push('steffen'); if (d('beet')) c.push('uschi', 'manfred'); }
    if (ai === 1) { c.push('stefania', 'jan'); if (d('grillfest')) c.push('manfred', 'uschi', 'steffen'); }
    if (ai === 2) c.push('katharina', 'markus', 'elisabeth', 'anna');
    if (ai === 3) { c.push('maike'); if (d('pavillon')) c.push('larissa'); }
    if (ai === 4) {
      if (d('tafel')) c.push('stefania', 'jan'); if (d('buffet')) c.push('uschi', 'manfred', 'steffen');
      if (d('tanzflaeche')) c.push('katharina', 'markus', 'elisabeth', 'anna', 'maike', 'larissa');
      if (d('einladung')) c.push('klee'); if (d('feier')) c.push('wolfgang');
    }
    if (ai === 2 && d('kletterbaum')) c.push('wolfgang');
    if (ai === 6) {
      if (d('kirsche')) c.push('stefania', 'jan'); if (d('bienen')) c.push('uschi', 'manfred'); if (d('huehner')) c.push('markus'); if (d('glashaus')) c.push('klee');
      if (d('ostern')) c.push('katharina', 'elisabeth', 'anna'); if (d('strandkorb')) c.push('maike'); if (d('ballon')) c.push('wolfgang');
    }
    if (ai === 5) {
      if (d('vogelhaus')) c.push('uschi', 'manfred'); if (d('baum')) c.push('stefania', 'jan');
      if (d('rodeln')) c.push('katharina', 'markus', 'elisabeth', 'anna'); if (d('bude')) c.push('maike', 'larissa', 'steffen', 'klee');
      if (d('bescherung')) c.push('wolfgang');
    }
    return c;
  }
  const LINES = {
    olivia: ['Ist das nicht wunderschön?', 'Ich hab das alles versichert. Sogar den Gartenzwerg.', 'Martin, Gießkanne!', 'Noch ein Level, dann mach ich Pause. Vielleicht.'],
    martin: ['Ich könnte den Rasen per App bewässern …', 'Grillmeister im Dienst!', 'Olivia, du machst das toll.', 'Wer will Huckepack?'],
    ava: ['Mama, guck mal!', 'Hajime! 🥋', 'Elmo, komm!', 'Ich will eine Seifenblasen-Maschine!', 'Papa, höher!'],
    elmo: ['WUFF!', '*wedel wedel*', 'Würstchen?', '*buddelt*'],
    stefania: ['Kind, du musst mehr essen.', 'Die Rosen brauchen mehr Wasser!', 'Ava, komm zu Oma!'],
    jan: ['Wo ist mein Zollstock?', 'Das schrauben wir fest.', 'Gut gemacht, Olivia!'],
    manfred: ['Schönes Wetter heute.', 'Uschi, hast du den Senf?'], uschi: ['Möchte jemand Kuchen?', 'Hach, wie schön ihr das macht!'],
    steffen: ['Braucht ihr den Rasenmäher nochmal?', 'Super Garten!'], katharina: ['Die Mädchen lieben euren Garten!', 'Kaffee, Olivia?'],
    markus: ['Soll ich noch was aufbauen?', 'Ich hol mal den Akkuschrauber.'], elisabeth: ['Ich bin schon groß!', 'Fang mich doch!'], anna: ['Ava! Ava!', 'Nochmal!'],
    maike: ['Mädelsabend?', 'Olivia, du bist die Beste!'], larissa: ['Wer spielt mit?', 'So hübsch hier!'],
    klee: ['Hrmpf.', 'Die Hecke ist 3 cm zu hoch.', 'Der Kuchen ist … ganz gut.'], wolfgang: ['Ich bin gar nicht so wütend.', 'Hat jemand Würstchen?', 'Auuuuh! 🌙'],
  };

  const BG = {
    front: () => `<div class="house"><div class="roof"></div><div class="wall"><div class="win" style="left:12%"></div><div class="win" style="left:62%"></div><div class="door"></div><div class="box" style="left:10%">🌺🌺</div><div class="box" style="left:60%">🌺🌺</div></div></div><div class="hedge" style="left:32%;right:0"></div><div class="walk"></div><div class="pfence l"></div><div class="pfence r"></div>`,
    terrace: () => `<div class="backwall"><div class="glass"></div><div class="glass" style="left:56%"></div><div class="eave"></div></div><div class="hedge" style="left:56%;right:0"></div>`,
    play: () => `<div class="hedge" style="left:0;right:0"></div><div class="bgtree" style="left:4%;width:var(--t);height:calc(var(--t)*1.4)">${D.tree('').html}</div><div class="bgtree" style="left:58%;width:var(--t);height:calc(var(--t)*1.4)">${D.tree('🍎').html}</div>`,
    pond: () => `<div class="hedge" style="left:0;right:0;opacity:.9"></div><div class="reeds" style="left:2%">🌾🌾</div><div class="reeds" style="right:2%">🌾🌾🌾</div>`,
    fest: () => `<div class="hedge" style="left:0;right:0"></div><div class="bgtree" style="left:40%;width:calc(var(--t)*1.15);height:calc(var(--t)*1.5)">${D.tree('').html}</div>`,
    lenz: () => `<div class="hedge" style="left:0;right:0"></div><div class="bgtree" style="left:30%;width:var(--t);height:calc(var(--t)*1.4)">${D.tree('🌸').html}</div><div class="bgtree" style="left:76%;width:var(--t);height:calc(var(--t)*1.4)">${D.tree('🌸').html}</div>`,
    winter: () => `<div class="backwall"><div class="glass"></div><div class="glass" style="left:56%"></div><div class="eave"></div></div><div class="hedge snowy" style="left:56%;right:0"></div>`,
  };

  function ambient(a) {
    let h = '';
    if (a.bg !== 'winter') for (let i = 0; i < 2; i++) h += `<i class="bird" style="top:${7 + i * 6}%;animation-delay:-${i * 11 + rnd(5)}s;animation-duration:${24 + i * 6}s"><b></b><b></b></i>`;
    if (a.bg !== 'winter' && a.bg !== 'fest') for (let i = 0; i < 3; i++) h += `<i class="bfly" style="left:${12 + i * 30}%;bottom:${16 + rnd(26)}%;animation-delay:-${i * 2.3}s;animation-duration:${9 + i * 2}s"><b>🦋</b></i>`;
    if (a.bg === 'front' || a.bg === 'terrace' || a.bg === 'lenz') for (let i = 0; i < 6; i++) h += `<i class="petal" style="left:${rnd(100)}%;animation-delay:-${rnd(12)}s;animation-duration:${9 + rnd(6)}s">🌸</i>`;
    if (a.bg === 'play') for (let i = 0; i < 9; i++) h += `<i class="soap" style="left:${12 + rnd(76)}%;animation-delay:-${rnd(9)}s;animation-duration:${6 + rnd(5)}s;--s:${(0.6 + Math.random()).toFixed(2)}"></i>`;
    if (a.bg === 'pond' || a.bg === 'fest' || a.bg === 'winter') for (let i = 0; i < 12; i++) h += `<i class="ffly${a.bg === 'winter' ? ' warm' : ''}" style="left:${rnd(100)}%;bottom:${6 + rnd(42)}%;animation-delay:-${rnd(6)}s;animation-duration:${4 + rnd(4)}s"></i>`;
    if (a.bg === 'winter') for (let i = 0; i < 34; i++) h += `<i class="flake" style="left:${rnd(100)}%;animation-delay:-${rnd(12)}s;animation-duration:${7 + rnd(7)}s;font-size:${U((1.2 + Math.random() * 2).toFixed(1))}">❄</i>`;
    return h + '<div class="fg l"></div><div class="fg r"></div><div class="vign"></div>';
  }
  function renderScene(ai, newId, el, bg) {
    const sc = el || $('#garden'), a = AREAS[ai];
    sc.className = 'garden bg-' + a.bg + (ai === 0 && !isDone('rasen') ? ' shaggy' : '') + (bg ? ' bg' : '');
    sc.style.setProperty('--u', sc.clientHeight / 100 + 'px');
    sc.style.setProperty('--t', sc.clientHeight * 0.3 + 'px');
    let h = '<div class="sky"><div class="sun"></div><div class="cloud" style="top:8%;width:12%;animation-duration:70s"></div><div class="cloud" style="top:16%;width:16%;animation-duration:95s;animation-delay:-40s"></div></div><div class="hills"></div><div class="lawn"></div>';
    h += BG[a.bg]();
    if (ai === 0 && !isDone('rasen')) h += FREE.tufts();
    const next = bg ? [] : availableTasks().map((t) => t.id);
    a.tasks.forEach((t) => {
      const done = isDone(t.id), v = t.variants ? t.variants[S.done[t.id] || 0] : null;
      const cls = (t.id === newId ? ' new' : '') + (t.variants && done && !bg ? ' tap' : '');
      if (t.free) {
        if (done) h += `<div class="freewrap${cls}" data-task="${t.id}">${FREE[t.free](v ? v[1] : t.freeArg)}</div>`;
        else if (t.freeBefore) h += FREE[t.freeBefore]();
        return;
      }
      if (t.upgrade || t.lawn) return;
      let item = null;
      if (done) item = D[t.item](t.item === 'pond' ? isDone('fische') : v ? v[1] : undefined);
      else if (t.before) item = D[t.before]();
      if (item) h += `<div class="item${cls}${done ? '' : ' old'}" data-task="${done ? t.id : ''}" style="left:${t.x}%;bottom:${t.y}%;width:${U(item.w)};height:${U(item.h)};transform:translateX(-50%) scale(${t.s || 1});z-index:${Math.round(100 - t.y)}">${item.html}</div>`;
      if (!done && next.includes(t.id)) h += `<div class="marker" style="left:${t.x}%;bottom:${t.y + 4}%">✨</div>`;
    });
    a.tasks.filter((t) => !isDone(t.id) && next.includes(t.id) && (t.free || t.lawn || t.upgrade)).forEach((t) => {
      const pos = spotOf(t);
      h += `<div class="marker" style="left:${pos[0]}%;bottom:${pos[1]}%">✨</div>`;
    });
    if (ai === 4 && isDone('feier') && FAM.album().length) {
      // Fotoleine mit echten Familienfotos beim Gartenfest
      const al = FAM.album();
      h += '<svg class="fr" style="left:0;top:0;width:100%;height:100%;z-index:93;pointer-events:none" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M3 34 Q 25 44 47 34" stroke="#7a563a" stroke-width=".35" fill="none"/></svg>';
      [[7, 0], [17, 9], [27, 6], [37, 1]].forEach(([x, i], k) => { if (al[i]) h += `<div class="fr minipola" style="left:${x}%;top:${36 + (k === 1 || k === 2 ? 3 : 0)}%;transform:rotate(${[-6, 4, -3, 7][k]}deg)"><img src="${al[i].src}" alt=""></div>`; });
    }
    h += ambient(a);
    if (newId) h += '<div class="sparkles">' + Array.from({ length: 16 }, (_, i) => `<i style="left:${20 + rnd(60)}%;top:${20 + rnd(60)}%;animation-delay:${i * 0.05}s">${['✨', '🌸', '⭐'][i % 3]}</i>`).join('') + '</div>';
    sc.innerHTML = h;
    const people = cast(ai);
    const spots = [...SPOTS].sort(() => Math.random() - 0.5);
    const hs = Math.round(sc.clientHeight * 0.075);
    people.forEach((id, i) => addPerson(sc, id, spots[i % spots.length], id === 'ava' || id === 'anna' || id === 'elisabeth' ? Math.round(hs * 0.82) : hs));
    addPerson(sc, 'elmo', [50 + rnd(30), 4 + rnd(10)], Math.round(hs * 0.9), true);
    if (!bg) sc.querySelectorAll('.tap').forEach((el2) => el2.onclick = () => { const t = ALLTASKS.find((x) => x.id === el2.dataset.task); if (t) pickVariant(t, true); });
  }
  const spotOf = (t) => t.x != null ? [t.x, t.y] : t.upgrade ? [50, 16] : t.lawn ? [58, 28] : t.free === 'path' ? [33, 30] : t.free === 'deck' ? [24, 38] : [50, 46];
  function dreamScene(ai, el) { DREAM = true; try { renderScene(ai, null, el, true); } finally { DREAM = false; } }
  function addPerson(sc, id, [x, y], h, dog) {
    const d = document.createElement('div');
    d.className = 'person'; d.dataset.id = id;
    d.style.left = x + '%'; d.style.bottom = y + '%'; d.style.zIndex = 100 - y; d.style.setProperty('--d', (-Math.random() * 3).toFixed(2) + 's');
    const kid = ['ava', 'anna', 'elisabeth'].includes(id);
    d.innerHTML = dog
      ? `<div class="dfig" style="--h:${h}px"><div class="shd"></div><div class="dbody"><i class="dl a"></i><i class="dl b"></i><i class="dl c"></i><i class="dl e"></i><i class="tail"></i></div><div class="head">${F('elmo', h, 'nobadge')}</div></div>`
      : `<div class="fig${kid ? ' kid' : ''}" style="--h:${h}px;--c:${COLORS[id] || '#888'};--p:${PANTS[id] || '#46507a'}"><div class="shd"></div><div class="legs"><i class="l"></i><i class="r"></i></div><div class="torso"><i class="arm l"></i><i class="arm r"></i></div><div class="head">${F(id, h, id === 'wolfgang' || id === 'klee' ? '' : 'nobadge')}</div></div>`;
    d.onclick = (e) => { e.stopPropagation(); d.classList.add('talking'); setTimeout(() => d.classList.remove('talking'), 2400); bubble(d, LINES[id] ? LINES[id][rnd(LINES[id].length)] : 'Hallo!'); };
    sc.appendChild(d);
  }
  function bubble(el, txt) {
    document.querySelectorAll('.gbubble').forEach((b) => b.remove());
    const b = document.createElement('div'); b.className = 'gbubble'; b.textContent = txt;
    b.style.left = el.style.left; b.style.bottom = `calc(${el.style.bottom} + ${el.offsetHeight + 6}px)`;
    $('#garden').appendChild(b); setTimeout(() => b.remove(), 2600);
  }
  setInterval(() => {
    const sc = $('#garden'); if (!sc || !$('#hub').classList.contains('on')) return;
    sc.querySelectorAll('.person').forEach((p) => {
      if (Math.random() < 0.4) {
        const [x, y] = p.dataset.id === 'elmo' ? [10 + rnd(80), 2 + rnd(30)] : SPOTS[rnd(SPOTS.length)];
        p.style.setProperty('--lean', (x >= parseFloat(p.style.left) ? 5 : -5) + 'deg');
        p.classList.add('walk'); p.style.left = x + '%'; p.style.bottom = y + '%'; p.style.zIndex = 100 - y;
        setTimeout(() => p.classList.remove('walk'), 2000);
      }
    });
  }, 3800);
  window.addEventListener('resize', () => { if ($('#hub').classList.contains('on')) renderScene(S.view); });

  /* ================= Hub ================= */
  function availableTasks() {
    const ai = currentArea();
    return AREAS[ai].tasks.filter((t) => !isDone(t.id) && (!t.needs || isDone(t.needs))).slice(0, 2).map((t) => ({ ...t, area: ai }));
  }
  function renderHub() {
    const ai = S.view = Math.min(S.view, maxView());
    const a = AREAS[ai];
    $('#hStars').textContent = S.stars;
    $('#hCoins').textContent = S.coins;
    $('#areaName').textContent = `${a.icon} ${a.name}`;
    const nd = a.tasks.filter((t) => isDone(t.id)).length;
    $('#areaProg').textContent = `${nd}/${a.tasks.length}`;
    $('#areaBar').style.width = (nd / a.tasks.length * 100) + '%';
    $('#giftBtn').classList.toggle('ready', giftReady());
    $('#prevArea').style.visibility = ai > 0 ? 'visible' : 'hidden';
    $('#nextArea').style.visibility = ai < maxView() ? 'visible' : 'hidden';
    $('#camBtn').style.display = FAM.hasEnc() && !FAM.has() ? '' : 'none';
    renderScene(ai);
    const tasks = availableTasks();
    $('#tasks').innerHTML = S.finale && !tasks.length
      ? `<div class="taskdone">🏆 Alle Aufgaben erledigt! Olivia's Garden ist der schönste Garten der Straße.<br><small>Spiel weiter Level, sammle Münzen und schau dir die Gartenbereiche an.</small></div>`
      : tasks.map((t) => `<div class="task"><div class="ti">${t.variants ? t.variants[0][2] : AREAS[t.area].icon}</div><div class="tt"><b>${t.n}</b><span>${AREAS[t.area].name}</span></div>
        <button class="tbtn" data-t="${t.id}" ${S.stars >= t.cost ? '' : 'disabled'}>${t.cost} ⭐</button></div>`).join('');
    document.querySelectorAll('.tbtn').forEach((b) => b.onclick = () => doTask(ALLTASKS.find((t) => t.id === b.dataset.t)));
    $('#playBtn').innerHTML = `▶ Level ${S.level}${makeLevel(S.level).boss ? ' 🐺' : ''}<small>${tasks.some((t) => S.stars < t.cost) || !tasks.length ? 'Gewinne Level für ⭐' : 'Sterne reichen – erledige eine Aufgabe!'}</small>`;
  }

  /* ================= Dialoge ================= */
  const NAMES = { olivia: { n: 'Olivia', t: 'Gartenkönigin' }, martin: { n: 'Martin', t: 'Olivias Mann' }, ava: { n: 'Ava', t: 'eure Tochter' }, stefania: { n: 'Oma Stefania', t: 'Olivias Mama' } };
  function talk(lines) {
    return new Promise((done) => {
      if (!lines || !lines.length) return done();
      let i = 0;
      const el = $('#talk'), b = $('#bubbleBox');
      const step = () => {
        if (i >= lines.length) { el.classList.remove('on'); el.onclick = null; return done(); }
        const [who, text] = lines[i++];
        const c = { ...(FAM.CH[who] || FAM.CH.bambus), ...(NAMES[who] || {}) };
        b.innerHTML = `${F(who, 66)}<div style="flex:1"><div class="nm">${c.n}<small>${c.t ? ' · ' + c.t : ''}</small></div><div class="tx">${text}</div><div class="weiter">Tippen ▶</div></div>`;
        beep(660, 0.04);
      };
      el.classList.add('on'); el.onclick = step; step();
    });
  }
  function modal(html, buttons) {
    return new Promise((res) => {
      $('#mbox').innerHTML = html + `<div class="mbtns">${buttons.map((b, i) => `<button class="mbtn ${b.cls || ''}" data-i="${i}" ${b.disabled ? 'disabled' : ''}>${b.t}</button>`).join('')}</div>`;
      $('#ov').classList.add('on');
      $('#mbox').querySelectorAll('.mbtn').forEach((x) => x.onclick = () => { $('#ov').classList.remove('on'); res(+x.dataset.i); });
    });
  }
  let actx = null;
  function beep(f = 520, d = 0.08) {
    if (!S.sound) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.value = 0.04; o.connect(g); g.connect(actx.destination); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + d); o.start(); o.stop(actx.currentTime + d); } catch (e) {}
  }
  function confetti(n, set = ['🌸', '🌷', '🦋', '⭐', '💖', '🍃', '🌻']) {
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div'); d.className = 'conf'; d.textContent = set[rnd(set.length)];
      d.style.left = Math.random() * 100 + 'vw'; d.style.animationDuration = 2.2 + Math.random() * 2.5 + 's'; d.style.animationDelay = Math.random() + 's';
      document.body.appendChild(d); setTimeout(() => d.remove(), 5500);
    }
  }
  const toast = (t) => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); };

  /* ================= Tagesgeschenk ================= */
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const giftReady = () => S.introDone && S.lastGift !== today();
  async function openGift() {
    if (working) return;
    if (!giftReady()) { toast('Das nächste Geschenk gibt es morgen 🎁'); return; }
    S.lastGift = today();
    const r = [['coins', 100], ['coins', 150], ['shovel', 1], ['mower', 1], ['coins', 80], ['shovel', 2]][rnd(6)];
    if (r[0] === 'coins') S.coins += r[1]; else S.boosters[r[0]] = (S.boosters[r[0]] || 0) + r[1];
    store(); renderHub(); confetti(20, ['🎁', '🌸', '⭐', '🪙', '💖']);
    const who = ['martin', 'ava', 'elmo', 'stefania', 'jan', 'uschi', 'maike', 'steffen'][rnd(8)];
    const nm = ({ ...(FAM.CH[who] || {}), ...(NAMES[who] || {}) }).n;
    const txt = r[0] === 'coins' ? `+${r[1]} 🪙` : r[0] === 'shovel' ? `+${r[1]} 🪏 Schaufel` : '+1 🚜 Rasenmäher';
    await modal(`<div class="big">🎁</div><h2>Tagesgeschenk!</h2><div class="faces">${F(who, 64)}</div><p>${nm} hat dir etwas vor die Tür gestellt:</p><p style="font-size:24px;margin:6px"><b>${txt}</b></p><p class="muted">Morgen wartet das nächste Geschenk.</p>`, [{ t: 'Danke! 💖' }]);
  }

  /* ================= Aufgaben erledigen ================= */
  let working = false;
  function buildFx(t) {
    return new Promise((res) => {
      const sc = $('#garden'), pos = spotOf(t);
      const d = document.createElement('div'); d.className = 'build';
      d.style.left = pos[0] + '%'; d.style.bottom = pos[1] + '%';
      d.innerHTML = '<i></i><i></i><i></i><i></i><i></i><span>🔨</span>';
      sc.appendChild(d); [0, 260, 520].forEach((ms) => setTimeout(() => beep(280 + ms / 8, 0.07), ms));
      setTimeout(() => { d.classList.add('out'); res(); setTimeout(() => d.remove(), 600); }, 950);
    });
  }
  async function doTask(t) {
    if (working || S.stars < t.cost || isDone(t.id)) return;
    working = true;
    S.stars -= t.cost; store();
    S.view = t.area;
    renderHub();
    await talk(t.before_d);
    S.done[t.id] = 0; store();
    beep(660, 0.1); setTimeout(() => beep(880, 0.12), 120);
    await buildFx(t);
    renderScene(t.area, t.id);
    await new Promise((r) => setTimeout(r, 900));
    if (t.variants) await pickVariant(t, false);
    await talk(t.after);
    working = false;
    if (areaDone(t.area)) await areaComplete(t.area);
    renderHub();
  }
  function pickVariant(t, later) {
    return new Promise((res) => {
      const cur = S.done[t.id] || 0;
      const prev = (v) => {
        if (t.free) return `<div class="vprev">${v[2]}</div>`;
        const it = D[t.item](v[1]);
        return `<div class="vprev"><div class="mini" style="--u:${Math.min(6, 70 / Math.max(it.w, it.h))}px;width:calc(var(--u)*${it.w});height:calc(var(--u)*${it.h});position:relative">${it.html}</div></div>`;
      };
      $('#mbox').innerHTML = `<h2>${later ? '🎨 Design ändern' : '🎨 Welches Design gefällt dir?'}</h2><p class="muted">${t.n}</p>
        <div class="variants">${t.variants.map((v, i) => `<button class="vopt ${i === cur ? 'on' : ''}" data-i="${i}">${prev(v)}<span>${v[0]}</span></button>`).join('')}</div>
        <div class="mbtns"><button class="mbtn" id="vok">✔ Fertig</button></div>`;
      $('#ov').classList.add('on');
      $('#mbox').querySelectorAll('.vopt').forEach((b) => b.onclick = () => {
        S.done[t.id] = +b.dataset.i; store();
        $('#mbox').querySelectorAll('.vopt').forEach((x) => x.classList.toggle('on', x === b));
        renderScene(t.area); beep(700, 0.05);
      });
      $('#vok').onclick = () => { $('#ov').classList.remove('on'); res(); };
    });
  }
  const FOTOAREAS = 6; // Fotos gehören zu den ersten sechs Bereichen, damit niemand schon freie Fotos verliert
  function albumCount() { const al = FAM.album(); let done = 0; for (let i = 0; i < FOTOAREAS; i++) if (areaDone(i)) done++; return Math.min(al.length, Math.ceil(al.length * done / FOTOAREAS)); }
  async function areaComplete(ai) {
    confetti(40);
    const al = FAM.album(), from = Math.ceil(al.length * ai / FOTOAREAS), to = albumCount();
    const pics = al.slice(from, to).slice(0, 4);
    await talk(AREAS[ai].done);
    if (ai === AREAS.length - 1) return finale2();
    if (AREAS[ai].id === 'winter') { await finale(); profiAn(); S.view = ai + 1; store(); renderHub(); await lenzBild(); await talk(AREAS[ai + 1].intro); S.seen.lenz = 1; return store(); }
    const gold = AREAS[ai].id === 'fest';
    if (gold) { S.coins += 500; store(); confetti(50, ['🏆', '🌸', '💖', '⭐', '🌻']); }
    await modal((gold ? `<div class="big">🏆</div><h2>Die Goldene Gießkanne!</h2><p><b>Olivia's Garden</b> ist offiziell der schönste Garten der ganzen Straße! <b>+500 🪙</b></p>`
      : `<div class="big">🏅</div><h2>Geschafft: ${AREAS[ai].name}!</h2>`)
      + (pics.length ? `<p class="muted">Neue Fotos im Album:</p><div class="polarow">${pics.map((p, i) => `<div class="pola" style="transform:rotate(${[-6, 4, -3, 6][i]}deg)"><img src="${p.src}" alt=""></div>`).join('')}</div>` : '')
      + `<p>Als Nächstes: <b>${AREAS[ai + 1].icon} ${AREAS[ai + 1].name}</b></p>`, [{ t: 'Weiter' }]);
    S.view = ai + 1; store(); renderHub();
    await talk(AREAS[ai + 1].intro);
  }
  const CREDITS = [['olivia', 'Gartenkönigin'], ['martin', 'Grillmeister und Schaukel-Anschubser'], ['ava', 'Chef-Rutschentesterin'], ['elmo', 'Oberbuddler und Würstchenwächter'],
    ['stefania', 'Kräuter, Kuchen und Christbaumkugeln'], ['jan', 'Werkzeugkasten auf zwei Beinen'], ['uschi', 'Kuchen. Sehr viel Kuchen.'], ['manfred', 'Senf in fünf Sorten'], ['steffen', 'Rasenmäher und Brennholz'],
    ['katharina', 'Kaffee und gute Laune'], ['markus', 'Spielhaus-Baumeister'], ['elisabeth', 'Schaukel-Lehrerin'], ['anna', 'Sandkuchen-Bäckerin'], ['maike', 'DJ Maike'], ['larissa', 'Spieleabend-Chefin'],
    ['klee', 'Apfelkuchen und Plätzchen'], ['wolfgang', 'der Wunderbare Wolfgang']];
  function credits() {
    return new Promise((res) => {
      const c = document.createElement('div'); c.id = 'credits';
      const al = FAM.album();
      const pics = al.length ? [0, 2, 6, 9, 12, 17].filter((i) => al[i]).map((i, k) => `<div class="pola" style="transform:rotate(${[-6, 5, -3, 7, -5, 3][k]}deg)"><img src="${al[i].src}" alt=""></div>`).join('') : '';
      c.innerHTML = `<div id="credScene"></div><div class="roll"><div class="rin">
        <div style="font-size:56px">🎄</div><h1>Olivia's Garden</h1><p class="ct">Frohe Weihnachten!</p>
        ${CREDITS.map(([id, r]) => `<div class="cr">${F(id, 52, 'nobadge')}<div><b>${id === 'wolfgang' ? 'Wolfgang' : ({ ...(FAM.CH[id] || {}), ...(NAMES[id] || {}) }).n}</b><span>${r}</span></div></div>`).join('')}
        ${pics ? `<div class="credpics">${pics}</div>` : ''}
        <p class="ct">Danke fürs Spielen, Olivia! 💖</p><p style="font-size:44px;margin:0">🌷🐶🌷</p></div></div>
        <button class="mbtn" id="credX">Zurück in den Garten</button>`;
      document.body.appendChild(c);
      dreamScene(5, c.querySelector('#credScene'));
      c.querySelector('#credX').onclick = () => { c.remove(); res(); };
    });
  }
  // Ab hier gelten die Profi-Level. Wer das alte Ende schon kennt, startet beim nächsten Laden direkt im Frühling.
  const profiAn = () => { if (S.finale && !S.profi) { S.profi = S.level; S.view = AREAS.length - 1; store(); } };
  const lenzBild = () => modal(`<h2>🌷 Neu: Frühlingserwachen</h2><img src="bilder/real/garten.webp" alt="Ein Frühlingsgarten mit Kirschblüten, Gewächshaus und Ballon" style="display:block;width:100%;border-radius:16px"><p>Neun neue Aufgaben und richtig knifflige <b>Profi-Level</b>. So könnte es hier bald aussehen!</p>`, [{ t: 'An die Schaufeln!' }]);
  async function finale2() {
    S.finale2 = true; S.coins += 1000; store();
    confetti(90, ['🌷', '🎈', '💖', '🐝', '🌸', '🐶', '🐺', '🐥']);
    await modal(`<video src="bilder/film3d/ballon.mp4" autoplay muted playsinline loop style="display:block;width:min(100%,260px,27vh);aspect-ratio:3/4;object-fit:cover;margin:8px auto;border-radius:18px;box-shadow:0 8px 20px rgba(0,0,0,.3)"></video><h2>Der Garten ist komplett!</h2><p>Fünfundvierzig Aufgaben, vier Jahreszeiten und drei Hühner namens Gisela. Liebe Olivia, das ist nicht mehr nur ein Garten. Das ist ein Meisterwerk.</p><p>Belohnung: <b>+1.000 🪙</b>. Die Profi-Level gehen weiter, so lange du magst.</p>`, [{ t: 'Danke! 💖' }]);
  }
  async function finale() {
    S.finale = true; S.coins += 1000; store();
    confetti(90, ['❄️', '⭐', '💖', '🎁', '🌟', '🐶', '🐺', '🎄']);
    await modal(`<div class="big">🎄</div><h2>Frohe Weihnachten aus Olivia's Garden!</h2>
      <p>Aus einem verwilderten Garten ist ein Zuhause für alle geworden – für Familie, Nachbarn, Freunde, Elmo und sogar für einen wunderbaren Wolf.</p>
      <div class="faces">${['martin', 'olivia', 'ava', 'elmo'].map((w) => F(w, w === 'olivia' ? 64 : 50)).join('')}</div>
      <p>Belohnung: <b>+1.000 🪙</b> und alle Fotos im Album. Die Level gehen weiter, so lange du magst.</p>`, [{ t: 'Abspann ansehen 🎬' }]);
    await credits();
  }

  /* ================= Level spielen ================= */
  const INTROS = {
    basics: [['martin', 'So geht\'s: Tausche zwei benachbarte Felder, damit drei oder mehr gleiche in einer Reihe liegen. Vier in einer Reihe ergeben einen Gartenschlauch, der eine ganze Reihe abräumt.'], ['olivia', 'Und mit fünf in einer Reihe bekomme ich einen Regenbogen 🌈 – der räumt alle Felder einer Sorte ab!']],
    grass: [['stefania', 'Unkraut! 🌿 Bilde Reihen direkt auf den grünen Feldern, dann ist es weg. Dunkelgrün braucht zwei Durchgänge.']],
    crate: [['jan', 'Laubhaufen 🍂 und Kisten 📦 verschwinden, wenn du direkt daneben eine Reihe bildest. Kisten brauchen zwei Treffer.']],
    bone: [['elmo', 'WUFF! Meine Knochen 🦴! (Übersetzung: Räume die Felder darunter weg, bis meine Knochen ganz unten ankommen.)']],
    dog: [['ava', 'Mama! Vier gleiche im Quadrat ergeben einen Elmo-Stein! Dann flitzt Elmo übers Feld und räumt ein Hindernis weg!'], ['elmo', 'WUFF! (Ich bin schnell!)']],
    profi: [['klee', 'Achtung, Profi-Level! Die grauen Findlinge 🪨 brauchen drei Treffer. Erst werden sie zur Kiste, dann zu Laub, dann sind sie weg.'], ['olivia', 'Drei Treffer. Verstanden. Das wird ein Spaß.']],
    thistle: [['wolfgang', 'HAHA! Meine Grummel-Disteln 🌵! Sie wachsen jede Runde weiter – außer, du triffst eine!'], ['martin', 'Bilde direkt neben den Disteln Reihen. Und dann nichts wie weg damit!']],
  };
  let curDef = null;
  async function playLevel() {
    if (working) return;
    curDef = makeLevel(S.level);
    if (curDef.intro && !S.seen[curDef.intro]) { await talk(INTROS[curDef.intro]); S.seen[curDef.intro] = 1; store(); }
    const g = curDef.goals.map((x) => { const ico = x.k === 'col' ? Match.EM[x.t] : { grass: '🌿', crate: '📦', bone: '🦴', thistle: '🌵', score: '⭐' }[x.k];
      const n = x.k === 'col' || x.k === 'bone' || x.k === 'score' ? x.n : x.k === 'grass' ? (curDef.grassMap || []).flat().filter(Boolean).length : x.k === 'crate' ? curDef.crateCells.length : curDef.thistleCells.length;
      return `<div class="goal big"><span class="ico">${ico}</span><b>${n}</b></div>`; }).join('');
    const c = await modal(`<h2>${curDef.boss ? '🐺 Wolfgang-Level ' : 'Level '}${curDef.n}</h2>${curDef.boss ? '<p class="muted">Wolfgang hat Disteln gepflanzt! Belohnung: 2 ⭐</p>' : ''}<div class="goals">${g}</div><p class="muted">${curDef.moves} Züge</p>`, [{ t: '▶ Spielen' }, { t: 'Zurück', cls: 'grey' }]);
    if (c !== 0) return;
    startMatch();
  }
  function startMatch() {
    show('game');
    renderScene(currentArea(), null, $('#gameScene'), true);
    { const ca = AREAS[currentArea()]; $('#gameTitle').textContent = ca.icon + ' ' + ca.name; }
    Match.setSound(S.sound);
    Match.start(curDef, {
      boosters: () => S.boosters,
      useBooster: (id) => { if (!(S.boosters[id] > 0)) return false; S.boosters[id]--; store(); return true; },
      buyBooster: (id) => { const price = id === 'shovel' ? 120 : 200; if (S.coins < price) { toast(`Zu wenig Münzen (${price} 🪙)`); return false; } S.coins -= price; S.boosters[id] = (S.boosters[id] || 0) + 1; store(); toast(`Gekauft für ${price} 🪙`); return true; },
      onWin: async ({ movesLeft }) => {
        const st = curDef.boss ? 2 : 1, coins = 20 + movesLeft * 5;
        S.stars += st; S.coins += coins; S.level++; store();
        confetti(24);
        const lines = ['Super gemacht!', 'Wunderbar!', 'Blitzsauber!', 'Gartenprofi!', 'Elmo ist stolz auf dich!'];
        await modal(`<div class="winstars">${'<i>⭐</i>'.repeat(st === 2 ? 2 : 1)}</div><h2>${lines[rnd(lines.length)]}</h2><p style="font-size:20px"><b>+${st} ⭐</b> &nbsp; <b>+${coins} 🪙</b></p>${curDef.boss ? '<p>Wolfgang muss die Disteln wieder einsammeln. „Mist!“</p>' : ''}`, [{ t: 'Zum Garten 🌷' }]);
        show('hub'); renderHub();
      },
      onLose: async ({ goals }) => {
        const price = 150;
        const c = await modal(`<div class="big">🙈</div><h2>Fast geschafft!</h2><p>Es fehlen noch: ${goals.filter((g) => g[1] > 0).map((g) => `${g[0]} ${g[1]}`).join(' · ')}</p>`,
          [{ t: `+5 Züge für ${price} 🪙`, disabled: S.coins < price }, { t: '🔄 Nochmal' }, { t: 'Zum Garten', cls: 'grey' }]);
        if (c === 0 && S.coins >= price) { S.coins -= price; store(); Match.addMoves(5); return; }
        if (c === 1) { startMatch(); return; }
        show('hub'); renderHub();
      },
    });
  }

  /* ================= Album ================= */
  function showAlbum() {
    const al = FAM.album(), n = albumCount();
    let html;
    if (!al.length) html = `<p>Hier sammelst du eure Familienfotos – ein paar für jeden fertigen Gartenbereich.</p>${FAM.hasEnc() ? '<button class="mbtn" id="albUnlock">📷 Mit Familien-Passwort öffnen</button>' : ''}`;
    else html = `<p class="muted">Für jeden fertigen Gartenbereich gibt es neue Fotos: ${n} / ${al.length}</p><div class="album">${al.map((p, i) => i < n ? `<div class="ph" data-i="${i}"><img src="${p.src}" alt=""></div>` : '<div class="ph">🔒</div>').join('')}</div>`;
    $('#mbox').innerHTML = `<h2>📸 Unser Fotoalbum</h2><div style="max-height:62vh;overflow:auto">${html}</div><div class="mbtns"><button class="mbtn grey" id="albClose">Schließen</button></div>`;
    $('#ov').classList.add('on');
    $('#albClose').onclick = () => $('#ov').classList.remove('on');
    const u = $('#albUnlock'); if (u) u.onclick = () => FAM.askPassword((ok) => { if (ok) { renderHub(); showAlbum(); } });
    document.querySelectorAll('.album .ph[data-i]').forEach((p) => p.onclick = () => {
      const ph = al[+p.dataset.i];
      $('#mbox').innerHTML = `<div class="pola big"><img src="${ph.src}" alt=""><span>${ph.text}</span></div><div class="mbtns"><button class="mbtn grey" id="albBack">⬅ Zurück</button></div>`;
      $('#albBack').onclick = showAlbum;
    });
  }

  /* ================= Bildschirme & Start ================= */
  function show(id) { document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id)); if (id !== 'game') Match.stop(); }
  function renderTitle() {
    const al = FAM.album();
    if ($('#title').classList.contains('on')) dreamScene(3, $('#titleScene'));
    $('#tFaces').innerHTML = ['martin', 'olivia', 'ava', 'elmo'].map((w) => F(w, w === 'olivia' ? 76 : 58)).join('');
    $('#tPolas').innerHTML = al.length ? [[1, -8], [0, 3], [17, 9]].map(([i, r]) => al[i] ? `<div class="pola" style="transform:rotate(${r}deg)"><img src="${al[i].src}" alt=""></div>` : '').join('') : '';
    $('#tLock').style.display = FAM.hasEnc() && !FAM.has() ? '' : 'none';
    $('#tStart').textContent = S.introDone ? '▶ Weiterspielen' : '▶ Los geht\'s!';
  }
  $('#tStart').onclick = async () => {
    show('hub'); renderHub();
    if (S.finale && !S.seen.lenz) { S.view = AREAS.length - 1; renderHub(); await lenzBild(); await talk(AREAS[AREAS.length - 1].intro); S.seen.lenz = 1; store(); renderHub(); }
    if (!S.introDone) { await talk(AREAS[0].intro); S.introDone = true; store(); renderHub(); }
  };
  $('#tUnlock').onclick = () => FAM.askPassword((ok) => ok && renderTitle());
  $('#camBtn').onclick = () => FAM.askPassword((ok) => ok && renderHub());
  $('#playBtn').onclick = playLevel;
  $('#prevArea').onclick = () => { S.view = Math.max(0, S.view - 1); renderHub(); };
  $('#nextArea').onclick = () => { S.view = Math.min(maxView(), S.view + 1); renderHub(); };
  $('#albumBtn').onclick = showAlbum;
  $('#giftBtn').onclick = openGift;
  $('#designBtn').onclick = async () => {
    const list = AREAS[S.view].tasks.filter((t) => t.variants && isDone(t.id));
    if (!list.length) { toast('Hier gibt es noch nichts umzugestalten.'); return; }
    const c = await modal(`<h2>🎨 Umgestalten</h2><p class="muted">${AREAS[S.view].name}</p>`, [...list.map((t) => ({ t: `${t.variants[S.done[t.id] || 0][2]} ${t.n}` })), { t: 'Schließen', cls: 'grey' }]);
    if (c < list.length) pickVariant({ ...list[c], area: S.view }, true);
  };
  $('#soundBtn').onclick = () => { S.sound = !S.sound; store(); $('#soundBtn').textContent = S.sound ? '🔊' : '🔇'; };
  $('#soundBtn').textContent = S.sound ? '🔊' : '🔇';
  $('#quitBtn').onclick = async () => { const c = await modal('<h2>Level verlassen?</h2><p>Du kannst es jederzeit nochmal spielen.</p>', [{ t: 'Ja, zum Garten' }, { t: 'Weiterspielen', cls: 'grey' }]); if (c === 0) { show('hub'); renderHub(); } };
  window.addEventListener('resize', () => { if ($('#title').classList.contains('on')) dreamScene(3, $('#titleScene')); });
  $('#resetLink').onclick = async (e) => { e.preventDefault(); const c = await modal('<h2>Neu anfangen?</h2><p>Der ganze Garten wird zurückgesetzt. Dein jetziger Stand wird vorher gesichert.</p>', [{ t: 'Ja, neu anfangen' }, { t: 'Abbrechen', cls: 'grey' }, ...(localStorage.getItem(KEY + '_sicherung') ? [{ t: 'Gesicherten Stand holen' }] : [])]); if (c === 2) { const alt = JSON.parse(localStorage.getItem(KEY + '_sicherung')); localStorage.setItem(KEY + '_sicherung', JSON.stringify(S)); S = Object.assign(fresh(), alt); store(); profiAn(); renderTitle(); } if (c === 0) { localStorage.setItem(KEY + '_sicherung', JSON.stringify(S)); S = fresh(); store(); renderTitle(); show('title'); } };

  profiAn();
  FAM.init().then(() => { renderTitle(); if ($('#hub').classList.contains('on')) renderHub(); FAM.autoAsk((ok) => ok && renderTitle()); });
  renderTitle();

  // für Tests
  window.GARDEN = { makeLevel, AREAS, credits, finale, get S() { return S; }, set S(v) { S = v; }, renderHub, renderScene, doTask, ALLTASKS, playLevel, show, store };
})();
