// Olivia's Garden – Match-3-Engine mit Garten-Hindernissen
'use strict';
window.Match = (() => {
  const N = 8;
  const EM = ['🌸', '🍓', '🥕', '🍃', '💧', '🐞'];
  const CRATE = 8, RAINBOW = 9, THISTLE = 10, BONE = 11;
  const $ = (s) => document.querySelector(s);
  const rnd = (n) => Math.floor(Math.random() * n);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const key = (r, c) => r * N + c;
  const matchable = (t) => t >= 0 && t < 6;

  let grid, grass, L, moves, score, collected, bonesDone, busy = false, sel = null, cell = 44, combo = 0, cb, movesMade = 0,
    thistleHit = false, booster = null, idleT, uid = 0, board, ended = false, down = null, soundOn = true, actx = null;

  const at = (k) => grid[Math.floor(k / N)][k % N];
  const typeAt = (r, c) => (r >= 0 && r < N && c >= 0 && c < N && grid[r][c]) ? grid[r][c].t : -1;

  /* ---------- Ton ---------- */
  function beep(f = 520, d = 0.08, type = 'sine', v = 0.05) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(actx.destination);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + d); o.start(); o.stop(actx.currentTime + d);
    } catch (e) {}
  }
  const chord = (b) => [0, 4, 7].forEach((s, i) => setTimeout(() => beep(b * Math.pow(2, s / 12), 0.12, 'triangle'), i * 60));

  /* ---------- Steine ---------- */
  function newTile(t, r, c, hp) {
    const el = document.createElement('div');
    const tile = { id: uid++, t, sp: null, el, r, c, hp: hp || 1 };
    paint(tile); board.appendChild(el);
    return tile;
  }
  function paint(t) {
    let e = EM[t.t];
    if (t.t === CRATE) e = t.hp > 2 ? '🪨' : t.hp > 1 ? '📦' : '🍂';
    if (t.t === THISTLE) e = '🌵';
    if (t.t === BONE) e = '🦴';
    if (t.t === RAINBOW) e = '🌈';
    t.el.className = `tile t${t.t}${t.sp && t.sp !== 'rainbow' ? ' sp-' + t.sp : ''}${t.t === THISTLE && t.hp > 1 ? ' tough' : ''}`;
    const dog = t.sp === 'dog' ? `<span class="dogb">${FAM.face('elmo', Math.round(cell * 0.46), 'nobadge')}</span>` : '';
    t.el.innerHTML = `<div class="in"><span class="em" style="font-size:${cell * 0.54}px">${e}</span>${dog}</div>`;
    t.el.style.width = t.el.style.height = cell + 'px';
  }
  function place(t, instant) {
    if (instant) t.el.style.transition = 'none';
    t.el.style.transform = `translate(${t.c * cell}px,${t.r * cell}px)`;
    if (instant) { t.el.offsetHeight; t.el.style.transition = ''; }
  }
  function layout() {
    const maxW = Math.min(window.innerWidth * 0.96, 520) - 12;
    const maxH = window.innerHeight - 230;
    cell = Math.floor(Math.max(34, Math.min(maxW, maxH)) / N);
    board.style.width = board.style.height = cell * N + 'px';
    board.querySelectorAll('.cellbg').forEach((b) => {
      const r = +b.dataset.r, c = +b.dataset.c;
      Object.assign(b.style, { left: c * cell + 2 + 'px', top: r * cell + 2 + 'px', width: cell - 4 + 'px', height: cell - 4 + 'px' });
    });
    if (grid) grid.flat().forEach((t) => { if (t) { paint(t); place(t, true); } });
  }
  function drawGrass() {
    board.querySelectorAll('.cellbg').forEach((b) => {
      const g = grass[+b.dataset.r][+b.dataset.c];
      b.className = 'cellbg' + ((+b.dataset.r + +b.dataset.c) % 2 ? ' dk' : '') + (g ? ' g' + g : '');
    });
  }

  /* ---------- Start ---------- */
  function start(def, callbacks) {
    L = def; cb = callbacks; board = $('#board');
    board.innerHTML = '';
    moves = def.moves; score = 0; collected = [0, 0, 0, 0, 0, 0]; bonesDone = 0; movesMade = 0; sel = null; busy = false; ended = false; booster = null;
    grass = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => (def.grassMap ? def.grassMap[r][c] : 0)));
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const b = document.createElement('div'); b.className = 'cellbg'; b.dataset.r = r; b.dataset.c = c; board.appendChild(b);
    }
    grid = Array.from({ length: N }, () => Array(N).fill(null));
    const special = {};
    (def.crateCells || []).forEach(([r, c, hp]) => special[key(r, c)] = [CRATE, hp]);
    (def.thistleCells || []).forEach(([r, c]) => special[key(r, c)] = [THISTLE, def.thistleHp || 1]);
    (def.boneCols || []).forEach((c, i) => special[key(i % 2, c)] = [BONE, 1]);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const sp = special[key(r, c)];
      if (sp) { grid[r][c] = newTile(sp[0], r, c, sp[1]); continue; }
      let t;
      do { t = rnd(def.types); } while (
        (typeAt(r, c - 1) === t && typeAt(r, c - 2) === t) || (typeAt(r - 1, c) === t && typeAt(r - 2, c) === t) ||
        (typeAt(r - 1, c) === t && typeAt(r, c - 1) === t && typeAt(r - 1, c - 1) === t));
      grid[r][c] = newTile(t, r, c);
    }
    if (!findMove()) shuffle(true);
    layout(); drawGrass();

    /* Einmaliger Geschenk-Bonus: 2 Bonus-Bomben (eigener Speicherplatz, Spielstand bleibt unberührt) */
    try { const BK = 'oliviasgarden_bonusbomben_v1'; let bn = localStorage.getItem(BK); if (bn === null) bn = '2'; if (!localStorage.getItem(BK + '_extra1')) { bn = String(+bn + 1); localStorage.setItem(BK + '_extra1', '1'); localStorage.setItem(BK, bn); } if (!localStorage.getItem(BK + '_extra2')) { bn = String(+bn + 2); localStorage.setItem(BK + '_extra2', '1'); localStorage.setItem(BK, bn); }
      if (+bn > 0) { const cand = grid.flat().filter((x) => x && x.t < 6 && !x.sp); const bt = cand[Math.floor(Math.random() * cand.length)];
        if (bt) { bt.sp = 'bomb'; paint(bt); localStorage.setItem(BK, String(+bn - 1)); setTimeout(() => floatText('🎁 Bonus-Bombe für dich, hübsche Olivia!', 3, 0, 17), 700); } } } catch (e) {}
    grid.flat().forEach((t) => place(t, true));
    hud(); renderBoosters();
    resetIdle();
  }

  /* ---------- Ziele & Anzeige ---------- */
  const countType = (t) => grid.flat().filter((x) => x && x.t === t).length;
  const grassLeft = () => grass.flat().filter((g) => g > 0).length;
  function goalDone(g) {
    if (g.k === 'col') return collected[g.t] >= g.n;
    if (g.k === 'grass') return grassLeft() === 0;
    if (g.k === 'crate') return countType(CRATE) === 0;
    if (g.k === 'bone') return bonesDone >= g.n;
    if (g.k === 'thistle') return countType(THISTLE) === 0;
    if (g.k === 'score') return score >= g.n;
    return true;
  }
  function goalView(g) {
    if (g.k === 'col') return [EM[g.t], Math.max(0, g.n - collected[g.t])];
    if (g.k === 'grass') return ['🌿', grassLeft()];
    if (g.k === 'crate') return ['📦', countType(CRATE)];
    if (g.k === 'bone') return ['🦴', Math.max(0, g.n - bonesDone)];
    if (g.k === 'thistle') return ['🌵', countType(THISTLE)];
    if (g.k === 'score') return ['⭐', Math.max(0, g.n - score)];
  }
  function hud() {
    $('#hudMoves').textContent = moves;
    $('#hudLevel').textContent = (L.boss ? '🐺 ' : '') + 'Level ' + L.n;
    $('#hudGoals').innerHTML = L.goals.map((g) => {
      const [ico, n] = goalView(g), ok = goalDone(g);
      return `<div class="goal ${ok ? 'ok' : ''}"><span class="ico">${ico}</span><b>${ok ? '✔' : n}</b></div>`;
    }).join('');
  }
  function renderBoosters() {
    const b = cb.boosters();
    $('#boosters').innerHTML = [['shovel', '🪏', 'Schaufel'], ['mower', '🚜', 'Rasenmäher']].map(([id, e, n]) =>
      `<button class="boost ${booster === id ? 'on' : ''}" data-b="${id}" title="${n}">${e}<i>${b[id] || '+'}</i></button>`).join('');
    document.querySelectorAll('.boost').forEach((x) => x.onclick = () => {
      if (busy || ended) return;
      const id = x.dataset.b;
      if (booster === id) { booster = null; renderBoosters(); hint(''); return; }
      if (!(cb.boosters()[id] > 0) && !cb.buyBooster(id)) return;
      booster = id; renderBoosters();
      hint(id === 'shovel' ? '🪏 Tippe auf ein Feld, das weggeschaufelt werden soll.' : '🚜 Tippe auf eine Reihe, die gemäht werden soll.');
    });
  }
  function hint(t) { const h = $('#boardHint'); h.textContent = t; h.style.display = t ? '' : 'none'; }

  /* ---------- Eingabe ---------- */
  function cellFromEvent(e) {
    const rect = board.getBoundingClientRect();
    const c = Math.floor((e.clientX - rect.left) / cell), r = Math.floor((e.clientY - rect.top) / cell);
    return r < 0 || r >= N || c < 0 || c >= N ? null : [r, c];
  }
  function bindInput() {
    const bw = $('#board');
    bw.addEventListener('pointerdown', (e) => {
      if (busy || ended) return;
      const p = cellFromEvent(e); if (!p) return;
      down = { p, x: e.clientX, y: e.clientY, used: false }; resetIdle();
    });
    bw.addEventListener('pointermove', (e) => {
      if (!down || down.used || busy || booster) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > cell * 0.35) {
        down.used = true;
        const [r, c] = down.p;
        const t = Math.abs(dx) > Math.abs(dy) ? [r, c + Math.sign(dx)] : [r + Math.sign(dy), c];
        clearSel();
        if (t[0] >= 0 && t[0] < N && t[1] >= 0 && t[1] < N) trySwap([r, c], t);
      }
    });
    bw.addEventListener('pointerup', () => {
      if (!down || down.used || busy) { down = null; return; }
      const p = down.p; down = null;
      if (booster) return useBooster(p);
      if (sel && Math.abs(sel[0] - p[0]) + Math.abs(sel[1] - p[1]) === 1) { const s = sel; clearSel(); trySwap(s, p); return; }
      const same = sel && sel[0] === p[0] && sel[1] === p[1];
      clearSel();
      if (same) return;
      sel = p; grid[p[0]][p[1]] && grid[p[0]][p[1]].el.classList.add('sel'); beep(440, 0.04);
    });
    window.addEventListener('resize', () => { if ($('#game').classList.contains('on')) layout(); });
  }
  function clearSel() { if (sel && grid[sel[0]][sel[1]]) grid[sel[0]][sel[1]].el.classList.remove('sel'); sel = null; }
  function resetIdle() {
    clearTimeout(idleT);
    document.querySelectorAll('.tile.hint').forEach((t) => t.classList.remove('hint'));
    idleT = setTimeout(showHint, 9000);
  }
  function showHint() {
    if (busy || ended || !$('#game').classList.contains('on')) return;
    const m = findMove(); if (m) m.forEach(([r, c]) => grid[r][c].el.classList.add('hint'));
  }

  /* ---------- Treffer finden ---------- */
  function swapCells(a, b) {
    const ta = grid[a[0]][a[1]], tb = grid[b[0]][b[1]];
    grid[a[0]][a[1]] = tb; grid[b[0]][b[1]] = ta;
    if (ta) { ta.r = b[0]; ta.c = b[1]; }
    if (tb) { tb.r = a[0]; tb.c = a[1]; }
  }
  function findRuns() {
    const runs = [];
    for (let r = 0; r < N; r++) { let c = 0; while (c < N) { const t = typeAt(r, c); let e = c; if (matchable(t)) { while (e + 1 < N && typeAt(r, e + 1) === t) e++; if (e - c >= 2) { const cells = []; for (let x = c; x <= e; x++) cells.push(key(r, x)); runs.push({ dir: 'h', cells, t }); } } c = e + 1; } }
    for (let c = 0; c < N; c++) { let r = 0; while (r < N) { const t = typeAt(r, c); let e = r; if (matchable(t)) { while (e + 1 < N && typeAt(e + 1, c) === t) e++; if (e - r >= 2) { const cells = []; for (let y = r; y <= e; y++) cells.push(key(y, c)); runs.push({ dir: 'v', cells, t }); } } r = e + 1; } }
    return runs;
  }
  function findSquares(excl) {
    const sq = [], used = new Set(excl || []);
    for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) {
      const t = typeAt(r, c);
      if (!matchable(t) || typeAt(r, c + 1) !== t || typeAt(r + 1, c) !== t || typeAt(r + 1, c + 1) !== t) continue;
      const cells = [key(r, c), key(r, c + 1), key(r + 1, c), key(r + 1, c + 1)];
      if (cells.some((k) => used.has(k))) continue;
      cells.forEach((k) => used.add(k)); sq.push({ cells, t });
    }
    return sq;
  }
  const swappable = (t) => t && t.t !== CRATE && t.t !== THISTLE;
  function findMove() {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const r2 = r + dr, c2 = c + dc; if (r2 >= N || c2 >= N) continue;
      const a = grid[r][c], b = grid[r2][c2];
      if (!swappable(a) || !swappable(b)) continue;
      if (a.t === RAINBOW || b.t === RAINBOW || a.sp === 'dog' || b.sp === 'dog') return [[r, c], [r2, c2]];
      swapCells([r, c], [r2, c2]);
      const ok = findRuns().length > 0 || findSquares().length > 0;
      swapCells([r, c], [r2, c2]);
      if (ok) return [[r, c], [r2, c2]];
    }
    return null;
  }
  function shuffle(silent) {
    let tries = 0;
    do {
      const tiles = grid.flat().filter((t) => t && matchable(t.t) && !t.sp);
      const types = tiles.map((t) => t.t).sort(() => Math.random() - 0.5);
      tiles.forEach((t, i) => { t.t = types[i]; paint(t); });
      tries++;
    } while ((findRuns().length || findSquares().length || !findMove()) && tries < 80);
    for (let k = 0; tries >= 80 && k < 300 && (k === 0 || !findMove()); k++) grid.flat().forEach((t) => { if (t && matchable(t.t) && !t.sp) { t.t = rnd(L.types); paint(t); } });
    if (!silent) floatText('Neu gemischt! 🔀', 3, 2);
  }

  /* ---------- Zug ---------- */
  async function trySwap(a, b) {
    const ta = grid[a[0]][a[1]], tb = grid[b[0]][b[1]];
    if (!swappable(ta) || !swappable(tb)) return;
    busy = true; resetIdle();
    swapCells(a, b); place(ta); place(tb); beep(380, 0.06);
    await sleep(165);
    thistleHit = false;
    // Regenbogen
    if (ta.t === RAINBOW || tb.t === RAINBOW) {
      const rb = ta.t === RAINBOW ? ta : tb, other = rb === ta ? tb : ta;
      const set = new Set([key(rb.r, rb.c)]); rb.fired = true;
      if (other.t === RAINBOW) { grid.flat().forEach((t) => t && set.add(key(t.r, t.c))); other.fired = true; floatText('MEGA-REGENBOGEN! 🌈', 3, 1); }
      else if (other.t === BONE) { const tt = rnd(L.types); grid.flat().forEach((t) => t && t.t === tt && set.add(key(t.r, t.c))); }
      else {
        const tt = other.t;
        grid.flat().forEach((t) => {
          if (t && t.t === tt) { if (other.sp && other.sp !== 'rainbow' && !t.sp) { t.sp = other.sp === 'bomb' ? 'bomb' : other.sp === 'dog' ? 'dog' : (Math.random() < .5 ? 'row' : 'col'); paint(t); } set.add(key(t.r, t.c)); }
        });
        floatText('Regenbogen! 🌈', 3, 2);
      }
      chord(523);
      await explode(set, []); await gravity(); await cascade(); return endMove();
    }
    // Zwei Spezialsteine
    if (ta.sp && tb.sp) {
      const kinds = [ta.sp, tb.sp];
      if (kinds.includes('dog')) { ta.sp = 'dog'; tb.sp = 'dog'; }
      else if (kinds.includes('bomb')) ta.sp = kinds[0] === 'bomb' && kinds[1] === 'bomb' ? 'mega' : 'cross3';
      else ta.sp = 'cross';
      chord(587);
      await explode(new Set([key(ta.r, ta.c), key(tb.r, tb.c)]), []); await gravity(); await cascade(); return endMove();
    }
    // Elmo-Stein wird durch Tauschen aktiviert
    if (ta.sp === 'dog' || tb.sp === 'dog') {
      const d = ta.sp === 'dog' ? ta : tb;
      await explode(new Set([key(d.r, d.c)]), []); await gravity(); await cascade(); return endMove();
    }
    if (!findRuns().length && !findSquares().length) {
      swapCells(a, b); place(ta); place(tb); beep(200, 0.1, 'square', 0.03);
      await sleep(165); busy = false; return;
    }
    await cascade([key(a[0], a[1]), key(b[0], b[1])]);
    endMove();
  }

  function dogTarget(from) {
    const all = grid.flat().filter((t) => t && t !== from);
    const pick = (arr) => arr.length ? arr[rnd(arr.length)] : null;
    const goalCols = L.goals.filter((g) => g.k === 'col' && !goalDone(g)).map((g) => g.t);
    return pick(all.filter((t) => t.t === THISTLE)) || pick(all.filter((t) => t.t === CRATE)) ||
      pick(all.filter((t) => grass[t.r][t.c] > 0 && t.t !== BONE)) ||
      pick(all.filter((t) => t.t === BONE && t.r < N - 1).map((b) => grid[b.r + 1][b.c]).filter((t) => t && t.t !== BONE)) ||
      pick(all.filter((t) => goalCols.includes(t.t))) || pick(all.filter((t) => t.t !== BONE));
  }
  function effectCells(t) {
    const out = [], r = t.r, c = t.c;
    const add = (y, x) => { if (y >= 0 && y < N && x >= 0 && x < N) out.push(key(y, x)); };
    switch (t.sp) {
      case 'row': for (let x = 0; x < N; x++) add(r, x); beam(r, null); break;
      case 'col': for (let y = 0; y < N; y++) add(y, c); beam(null, c); break;
      case 'cross': for (let x = 0; x < N; x++) add(r, x); for (let y = 0; y < N; y++) add(y, c); beam(r, null); beam(null, c); break;
      case 'cross3': for (let d = -1; d <= 1; d++) { for (let x = 0; x < N; x++) add(r + d, x); for (let y = 0; y < N; y++) add(y, c + d); beam(r + d, null); beam(null, c + d); } break;
      case 'bomb': for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) add(r + y, x + c); break;
      case 'mega': for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) add(r + y, x + c); break;
      case 'dog': {
        add(r, c - 1); add(r, c + 1); add(r - 1, c); add(r + 1, c);
        const tg = dogTarget(t);
        if (tg) { flyDog(t, tg); add(tg.r, tg.c); add(tg.r - 1, tg.c); add(tg.r + 1, tg.c); add(tg.r, tg.c - 1); add(tg.r, tg.c + 1); }
        break;
      }
      case 'rainbow': {
        const cnt = [0, 0, 0, 0, 0, 0]; grid.flat().forEach((x) => x && matchable(x.t) && cnt[x.t]++);
        const tt = cnt.indexOf(Math.max(...cnt));
        grid.flat().forEach((x) => x && x.t === tt && out.push(key(x.r, x.c)));
        break;
      }
    }
    return out;
  }
  function beam(r, c) {
    if ((r != null && (r < 0 || r >= N)) || (c != null && (c < 0 || c >= N))) return;
    const b = document.createElement('div'); b.className = 'beam';
    if (r != null) Object.assign(b.style, { left: 0, top: r * cell + cell * 0.3 + 'px', width: N * cell + 'px', height: cell * 0.4 + 'px' });
    else Object.assign(b.style, { top: 0, left: c * cell + cell * 0.3 + 'px', height: N * cell + 'px', width: cell * 0.4 + 'px', background: 'linear-gradient(180deg,transparent,#e8fff0,transparent)' });
    board.appendChild(b); setTimeout(() => b.remove(), 400);
  }
  function flyDog(from, to) {
    const d = document.createElement('div'); d.className = 'flydog';
    d.innerHTML = FAM.face('elmo', Math.round(cell * 0.8), 'nobadge');
    Object.assign(d.style, { left: from.c * cell + cell * 0.1 + 'px', top: from.r * cell + cell * 0.1 + 'px' });
    board.appendChild(d);
    requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(d.style, { left: to.c * cell + cell * 0.1 + 'px', top: to.r * cell + cell * 0.1 + 'px' })));
    beep(880, 0.08, 'triangle'); setTimeout(() => beep(990, 0.08, 'triangle'), 120);
    setTimeout(() => d.remove(), 600);
  }

  async function cascade(swapKeys) {
    combo = 0;
    for (let guard = 0; guard < 60; guard++) {
      const runs = findRuns();
      const runCells = new Set(); runs.forEach((r) => r.cells.forEach((k) => runCells.add(k)));
      const squares = findSquares(runCells);
      if (!runs.length && !squares.length) { if (await collectBones()) continue; break; }
      combo++;
      const clear = new Set(runCells), creations = [], cellRuns = new Map(), used = new Set();
      runs.forEach((run) => run.cells.forEach((k) => { if (!cellRuns.has(k)) cellRuns.set(k, []); cellRuns.get(k).push(run); }));
      const pick = (cells) => (swapKeys && cells.find((k) => swapKeys.includes(k))) ?? cells[Math.floor(cells.length / 2)];
      cellRuns.forEach((rs, k) => {
        if (rs.length > 1 && !rs.some((x) => used.has(x))) {
          creations.push({ k, sp: rs.some((x) => x.cells.length >= 5) ? 'rainbow' : 'bomb' }); rs.forEach((x) => used.add(x));
        }
      });
      runs.forEach((run) => {
        if (used.has(run)) return;
        if (run.cells.length >= 5) creations.push({ k: pick(run.cells), sp: 'rainbow' });
        else if (run.cells.length === 4) creations.push({ k: pick(run.cells), sp: run.dir === 'h' ? 'row' : 'col' });
      });
      squares.forEach((sq) => { sq.cells.forEach((k) => clear.add(k)); creations.push({ k: pick(sq.cells), sp: 'dog' }); });
      if (combo > 1) floatText(['', '', 'Schön!', 'Prächtig!', 'Blütenzauber!', 'Gartenparty!', 'WUNDERBAR!'][Math.min(combo, 6)], 3.5, 2.5);
      beep(500 + combo * 80, 0.1, 'triangle');
      await explode(clear, creations);
      await gravity();
      swapKeys = null;
    }
  }

  async function collectBones() {
    let got = 0;
    for (let c = 0; c < N; c++) {
      const t = grid[N - 1][c];
      if (t && t.t === BONE) { got++; bonesDone++; t.el.classList.add('pop'); grid[N - 1][c] = null; setTimeout(() => t.el.remove(), 260); floatText('🦴 Elmo freut sich!', N - 1, Math.max(0, c - 1), 16); }
    }
    if (!got) return false;
    beep(700, 0.1, 'triangle'); beep(900, 0.1, 'triangle');
    hud(); await sleep(250); await gravity();
    return true;
  }

  function removeTile(t, k) {
    const r = Math.floor(k / N), c = k % N;
    if (matchable(t.t)) collected[t.t]++;
    if (t.t === THISTLE) thistleHit = true;
    if (grass[r][c] > 0) grass[r][c]--;
    t.el.classList.add('pop'); grid[r][c] = null; setTimeout(() => t.el.remove(), 260);
  }
  function damage(t, k) {
    if ((t.t === CRATE || t.t === THISTLE) && t.hp > 1) { t.hp--; if (t.t === THISTLE) thistleHit = true; paint(t); t.el.classList.add('hit'); setTimeout(() => t.el.classList.remove('hit'), 300); return false; }
    removeTile(t, k); return true;
  }

  async function explode(clearSet, creations) {
    const clear = new Set(clearSet), created = new Set(creations.map((c) => c.k)), q = [...clear];
    while (q.length) {
      const k = q.pop(), t = at(k);
      if (!t || created.has(k)) continue;
      if (t.sp && !t.fired) { t.fired = true; for (const k2 of effectCells(t)) if (!clear.has(k2)) { clear.add(k2); q.push(k2); } }
    }
    // Hindernisse neben normalen Treffern
    const hits = new Set();
    [...clear].forEach((k) => {
      const t = at(k); if (!t || !(matchable(t.t) || t.t === RAINBOW)) return;
      const r = Math.floor(k / N), c = k % N;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
        const y = r + dr, x = c + dc;
        if (y >= 0 && y < N && x >= 0 && x < N && grid[y][x] && (grid[y][x].t === CRATE || grid[y][x].t === THISTLE) && !clear.has(key(y, x))) hits.add(key(y, x));
      });
    });
    created.forEach((k) => clear.delete(k));
    creations.forEach(({ k, sp }) => {
      const t = at(k); if (!t) return;
      t.sp = sp; if (sp === 'rainbow') t.t = RAINBOW; t.fired = false;
      paint(t); place(t, true); score += 120;
      const r = Math.floor(k / N), c = k % N; if (grass[r][c] > 0) grass[r][c]--;
    });
    let n = 0;
    clear.forEach((k) => { const t = at(k); if (!t || t.t === BONE) return; damage(t, k); n++; });
    hits.forEach((k) => { const t = at(k); if (t) { damage(t, k); n++; } });
    const pts = n * 30 * Math.max(1, combo);
    score += pts;
    if (n) { const ks = [...clear]; const mid = ks[Math.floor(ks.length / 2)] ?? 0; floatText('+' + pts, Math.floor(mid / N), mid % N, 16); }
    drawGrass(); hud();
    await sleep(190);
  }

  async function gravity() {
    for (let c = 0; c < N; c++) {
      let write = N - 1;
      for (let r = N - 1; r >= 0; r--) { const t = grid[r][c]; if (t) { if (r !== write) { grid[write][c] = t; grid[r][c] = null; t.r = write; } write--; } }
      let spawn = -1;
      for (let r = write; r >= 0; r--) { const t = newTile(rnd(L.types), r, c); t.r = spawn--; place(t, true); t.r = r; grid[r][c] = t; }
    }
    await sleep(20);
    grid.flat().forEach((t) => t && place(t));
    await sleep(180);
  }

  function floatText(txt, r, c, size) {
    const d = document.createElement('div'); d.className = 'floattext'; d.textContent = txt;
    if (size) d.style.fontSize = size + 'px';
    d.style.left = Math.max(0, Math.min(N * cell - 140, c * cell - 10)) + 'px'; d.style.top = r * cell + 'px';
    board.appendChild(d); setTimeout(() => d.remove(), 1000);
  }

  async function useBooster(p) {
    const id = booster; booster = null; hint('');
    if (!cb.useBooster(id)) { renderBoosters(); return; }
    renderBoosters();
    busy = true; thistleHit = false;
    const set = new Set();
    if (id === 'shovel') set.add(key(p[0], p[1]));
    else for (let x = 0; x < N; x++) set.add(key(p[0], x));
    if (id === 'mower') { beam(p[0], null); beep(150, 0.4, 'sawtooth', 0.04); } else beep(300, 0.15, 'square', 0.04);
    // Booster treffen auch Kisten direkt
    await explode(set, []);
    await gravity(); await cascade();
    grid.flat().forEach((t) => t && (t.fired = false));
    hud();
    if (L.goals.every(goalDone)) return finish(true);
    if (!findMove()) shuffle();
    busy = false; resetIdle();
  }

  async function endMove() {
    moves--; movesMade++;
    grid.flat().forEach((t) => t && (t.fired = false));
    hud();
    if (L.goals.every(goalDone)) return finish(true);
    // Wolfgangs Disteln wachsen, wenn keine getroffen wurde
    if (countType(THISTLE) > 0 && !thistleHit && moves > 0) {
      const th = grid.flat().filter((t) => t && t.t === THISTLE).sort(() => Math.random() - .5);
      for (const t of th) {
        const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dr, dc]) => grid[t.r + dr] && grid[t.r + dr][t.c + dc]).filter((x) => x && matchable(x.t) && !x.sp);
        if (nb.length) {
          const v = nb[rnd(nb.length)]; v.t = THISTLE; v.hp = 1; paint(v); place(v, true);
          floatText('🐺 Wolfgang pflanzt eine Distel!', Math.max(0, v.r - 1), 0, 15);
          beep(140, 0.25, 'sawtooth', 0.04); hud(); break;
        }
      }
      await sleep(250);
    }
    if (moves <= 0) return finish(false);
    if (!findMove()) { shuffle(); await sleep(300); }
    busy = false; resetIdle();
  }

  async function finish(won) {
    busy = true; ended = true; clearTimeout(idleT);
    await sleep(350);
    if (won) { chord(659); setTimeout(() => chord(784), 250); try { window.OLIVIA && OLIVIA.lob && OLIVIA.lob(); } catch (e) {} cb.onWin({ n: L.n, movesLeft: moves, score }); }
    else cb.onLose({ n: L.n, goals: L.goals.map((g) => goalView(g)) });
  }
  function addMoves(n) { moves += n; ended = false; busy = false; hud(); resetIdle(); }
  function stop() { ended = true; clearTimeout(idleT); }

  let bound = false;
  return {
    EM, CRATE, THISTLE, BONE, RAINBOW, N,
    start(def, callbacks) { if (!bound) { bindInput(); bound = true; } start(def, callbacks); },
    addMoves, stop,
    setSound(v) { soundOn = v; },
    // für Tests
    _dbg: () => ({ grid, grass, moves, collected, bonesDone, busy, ended, L, findMove, trySwap, swapCells, findRuns, findSquares, countType, grassLeft, goalDone, typeAt }),
  };
})();
