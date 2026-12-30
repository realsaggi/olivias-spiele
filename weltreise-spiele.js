// Die vier Spielarten der Panda-Weltreise (Anzeige und Bedienung). Regeln: weltreise-logik.js.
window.REISESPIELE = (() => {
  'use strict';
  const { Match, Stau, Flug, zufall } = REISE;
  const FARBEN = ['#e5394b', '#2f7be0', '#f6b81f', '#2ea56a', '#8b57d1', '#f27fb4', '#f08327'];
  const B = window.REISEBILD || ((n) => `bilder/weltreise/${n}.webp`);
  // Sprüche; andere Spiele (feier.js) setzen eigene über window.REISEWORTE
  const WORTE = Object.assign({ kette: ['Pandastark!', 'Was für eine Kette!', 'Wolfgang staunt!'], wurf: 'schickt Wölkchen!', mischt: 'Kein Zug mehr möglich. Meister Bambus mischt neu.', leer: 'Keine Züge mehr. Der Koffer geht noch nicht zu.', kreuz: 'Tippe auf ein Feld. Elmo buddelt dort alles frei.', reihe: 'Tippe auf eine Reihe. Ava räumt sie mit HAIJA ab.' }, window.REISEWORTE);
  const warte = (ms) => new Promise((r) => setTimeout(r, ms));
  const STEIN = ['t0', 't1', 't2', 't3', 't4', 't5', 't6'], NAMEN = { h: 's_flieger', v: 's_flieger', bombe: 's_paket', globus: 's_globus' };

  /* ---------- Match-3 ---------- */
  function match(w, L, api) {
    const S = Match.start(L, api.saat), steine = L.steine || [0, 1, 2, 3, 4, 5], { B: X, H: Y } = Match, els = new Map();
    let zu = false, wahl = null, modus = null, hinweisT, aus = false, gegner = null;
    const zielBild = (z) => z === 'kiste' ? 'b_kiste' : z === 'eis' ? 'b_eis' : STEIN[steine[z]];
    w.innerHTML = `${L.boss ? `<div class="gegner"><img src="${B(L.boss)}" alt="${api.name(L.boss)}"><div class="leben"><i></i><b></b></div></div>` : '<div class="auftrag"></div>'}<div class="brett"></div>`;
    const br = w.querySelector('.brett'), auf = w.querySelector('.auftrag'); gegner = w.querySelector('.gegner img');
    const platz = w.clientHeight - (L.boss ? (innerHeight < 700 ? 96 : 124) : 74) - 34, C = Math.floor(Math.min((w.clientWidth - 22) / X, platz / Y, 62));
    br.style.cssText = `width:${C * X}px;height:${C * Y}px`;
    br.innerHTML = Array.from({ length: X * Y }, (_, k) => `<div class="feld" style="left:${k % X * C + 1}px;top:${Math.floor(k / X) * C + 1}px;width:${C - 2}px;height:${C - 2}px"></div>`).join('');
    const setz = (e, x, y) => { e.style.transform = `translate(${x * C}px,${y * C}px)`; };
    function innen(e, p) {
      const z = `${p.t}|${p.s || ''}|${p.k || 0}|${p.e || 0}`; if (e.dataset.z === z) return; e.dataset.z = z;
      const bild = p.k ? (p.art === 'wolke' ? 'b_wolke' : p.k > 1 ? 'b_kiste2' : 'b_kiste') : p.s ? NAMEN[p.s] : STEIN[steine[p.t]];
      e.innerHTML = `<div style="background-image:url(${B(bild)})${p.s === 'v' ? ';rotate:-50deg' : p.s === 'h' ? ';rotate:40deg' : ''}"></div>${p.s && p.t >= 0 ? `<div style="background-image:url(${B(STEIN[steine[p.t]])});inset:56% 0 0 56%"></div>` : ''}${p.e ? `<div style="background-image:url(${B('b_eis')});inset:0;filter:none"></div>` : ''}`;
    }
    function zeige(g, fall) {
      const da = new Set(), neu = {};
      g.forEach((p, k) => { if (p && !els.has(p.id)) neu[k % X] = (neu[k % X] || 0) + 1; });
      g.forEach((p, k) => {
        if (!p) return; da.add(p.id); let e = els.get(p.id); const x = k % X, y = Math.floor(k / X);
        if (!e) { e = document.createElement('div'); e.className = 'st' + (fall ? '' : ' neu'); e.style.width = e.style.height = C + 'px'; els.set(p.id, e); br.append(e); if (fall) { e.style.transition = 'none'; setz(e, x, y - neu[x]); e.offsetWidth; e.style.transition = ''; } }
        innen(e, p); setz(e, x, y);
      });
      els.forEach((e, id) => { if (!da.has(id)) { e.remove(); els.delete(id); } });
    }
    function kopf() {
      if (L.boss) { w.querySelector('.leben i').style.width = Math.max(0, S.hp / L.hp * 100) + '%'; w.querySelector('.leben b').textContent = `Noch ${Math.max(0, S.hp)}`; }
      else auf.innerHTML = Object.entries(S.rest).map(([z, n]) => `<span class="${n <= 0 ? 'ok' : ''}"><img src="${B(zielBild(z))}" alt="">${n > 0 ? n : '✓'}</span>`).join('');
      api.info(`${S.zuege} Züge`);
    }
    const effekt = (cls, x, y, b, h) => { const e = document.createElement('div'); e.className = cls; e.style.cssText = `left:${x}px;top:${y}px;width:${b}px;height:${h}px`; br.append(e); setTimeout(() => e.remove(), 420); };
    async function spiele(schritte) {
      let n = 0;
      for (const s of schritte) {
        if (!api.lebt()) return; n++;
        s.wirkung.forEach(({ k, s: a }) => { const x = k % X * C, y = Math.floor(k / X) * C; if (a === 'h' || a === 'kombi') effekt('strahl', 0, y + C * .3, C * X, C * .4); if (a === 'v' || a === 'kombi') effekt('strahl', x + C * .3, 0, C * .4, C * Y); if (a === 'bombe' || a === 'globus') effekt('knall', x - C * 1.6, y - C * 1.6, C * 4.2, C * 4.2); });
        s.fort.forEach((id) => { const e = els.get(id); if (e) e.classList.add('weg'); }); s.getroffen.forEach((id) => { const e = els.get(id); if (e) { e.classList.add('wackel'); setTimeout(() => e.classList.remove('wackel'), 300); } });
        if (s.wirkung.length) api.T.wumm(); else api.T.plopp(n); if (gegner) { gegner.classList.remove('autsch'); gegner.offsetWidth; gegner.classList.add('autsch'); }
        await warte(200); if (!api.lebt()) return; zeige(s.vorher, false); await warte(30); zeige(s.nachher, true); await warte(260);
      }
      if (n > 3) api.tipp(WORTE.kette[n % 3], 1200);
    }
    async function nach(schritte, zug) {
      zu = true; clearTimeout(hinweisT); br.querySelectorAll('.hinweis').forEach((e) => e.classList.remove('hinweis'));
      await spiele(schritte); if (!api.lebt()) return; kopf();
      if (Match.gewonnen(S)) { aus = true; return api.sieg(S.zuege > 4 ? 3 : S.zuege > 1 ? 2 : 1); }
      if (zug && S.bosszug) { api.T.nein(); api.tipp(`${api.name(L.boss)} ${L.frost ? 'friert Steine ein!' : WORTE.wurf}`, 1300); zeige(S.bosszug.nachher, false); await warte(320); if (!api.lebt()) return; }
      if (zug && S.gemischt) { api.tipp(WORTE.mischt); zeige(S.gemischtBild, false); await warte(350); if (!api.lebt()) return; }
      if (S.zuege <= 0) { aus = true; return api.verloren(L.boss ? `${api.name(L.boss)} hat noch ${S.hp} Laune übrig, aber du keine Züge mehr.` : WORTE.leer); }
      zu = false; hinweis();
    }
    function hinweis() { clearTimeout(hinweisT); hinweisT = setTimeout(() => { if (zu || aus || !api.lebt()) return; const z = Match.zuegeListe(S)[0]; if (z) z.forEach((k) => els.get(S.g[k].id).classList.add('hinweis')); }, 9000); }
    const markier = (k) => { if (wahl !== null && els.get(S.g[wahl].id)) els.get(S.g[wahl].id).classList.remove('wahl'); wahl = k; if (k !== null) els.get(S.g[k].id).classList.add('wahl'); };
    function versuch(a, b) {
      if (zu || aus) return false; markier(null); const pa = S.g[a], pb = S.g[b], ea = els.get(pa.id), eb = els.get(pb.id), s = Match.zug(S, a, b);
      if (!s) { if (!pa.k && !pb.k && !pa.e && !pb.e) { setz(ea, b % X, Math.floor(b / X)); setz(eb, a % X, Math.floor(a / X)); setTimeout(() => { setz(ea, a % X, Math.floor(a / X)); setz(eb, b % X, Math.floor(b / X)); }, 230); } api.T.nein(); return false; }
      setz(ea, b % X, Math.floor(b / X)); setz(eb, a % X, Math.floor(a / X)); zu = true; api.T.tipp(); warte(210).then(() => api.lebt() && nach(s, true)); return true;
    }
    function tippe(k) {
      if (zu || aus) return; if (modus) { const a = modus; modus = null; api.scharf(null); api.verbraucht(a); return nach(Match.hilfe(S, k, a), false); }
      if (S.g[k].s) { markier(null); return nach(Match.tippe(S, k), true); }
      if (S.g[k].k) return; if (S.g[k].e) { markier(null); api.T.nein(); return api.tipp('Festgefroren! Bring zwei gleiche daneben, dann taut der Stein auf.', 2200); } if (wahl !== null && Match.neben(wahl, k)) versuch(wahl, k); else markier(wahl === k ? null : k);
    }
    const feld = (e) => { const r = br.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / C), y = Math.floor((e.clientY - r.top) / C); return x < 0 || y < 0 || x >= X || y >= Y ? -1 : y * X + x; };
    let ab = null;
    br.onpointerdown = (e) => { const k = feld(e); if (k < 0) return; ab = { k, x: e.clientX, y: e.clientY }; try { br.setPointerCapture(e.pointerId); } catch (f) {} };
    br.onpointermove = (e) => { if (!ab || modus) return; const dx = e.clientX - ab.x, dy = e.clientY - ab.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < C * .38) return; const k = ab.k, x = k % X, y = Math.floor(k / X); ab = null; const u = Math.abs(dx) > Math.abs(dy) ? x + Math.sign(dx) : x, v = u !== x || Math.abs(dx) > Math.abs(dy) ? y : y + Math.sign(dy); if (u >= 0 && v >= 0 && u < X && v < Y) versuch(k, v * X + u); };
    br.onpointerup = () => { if (ab) { const k = ab.k; ab = null; tippe(k); } }; br.onpointercancel = () => { ab = null; };
    zeige(S.g, false); kopf(); hinweis();
    const waehle = (a) => { if (zu || aus) return false; modus = modus === a ? null : a; api.scharf(modus); if (modus) api.tipp(a === 'elmo' ? WORTE.kreuz : WORTE.reihe); return false; };
    return { S, versuch, tippe, frei: () => !zu && !aus, elmo: () => waehle('elmo'), ava: () => waehle('ava'), retten() { S.zuege += 5; aus = zu = false; kopf(); hinweis(); return true; }, ende() { clearTimeout(hinweisT); } };
  }

  /* ---------- Rollfeld-Stau ---------- */
  const panda = (c, px) => `<svg viewBox="0 0 40 40" width="${px}" height="${px}" aria-hidden="true"><circle cx="8" cy="15" r="6" fill="#23233a"/><circle cx="32" cy="15" r="6" fill="#23233a"/><ellipse cx="20" cy="24" rx="16" ry="14" fill="#fff" stroke="${c}" stroke-width="3"/><ellipse cx="13.500" cy="24" rx="4.200" ry="5" fill="#23233a"/><ellipse cx="26.500" cy="24" rx="4.200" ry="5" fill="#23233a"/><circle cx="14.200" cy="23" r="1.500" fill="#fff"/><circle cx="25.800" cy="23" r="1.500" fill="#fff"/><ellipse cx="20" cy="29.500" rx="2.400" ry="1.700" fill="#23233a"/><ellipse cx="20" cy="13.500" rx="18" ry="4.200" fill="${c}"/><path d="M10 13Q11 2 20 2T30 13z" fill="${c}"/><path d="M10.500 10.500Q20 13.500 29.500 10.500" stroke="#fff" stroke-width="2.600" fill="none"/></svg>`;
  function stau(w, o, api) {
    const T = LOGIK.Schlitten, L = Stau.bau(o), S = T.start(L), F = FARBEN, Q = 60, D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let aus = false, uhr;
    const bild = (s, k) => { // Flugzeug von oben, Nase bei y = 0
      const l = s.l * Q - 8, f = F[s.c], m = l * .42; let z = ''; for (let q = 0; q < s.l; q++) z += `<circle cx="0" cy="${26 + q * (l - 38) / Math.max(1, s.l - .4)}" r="3.600" fill="#fff" opacity=".9"/>`;
      return `<g class="fl" data-k="${k}" role="button" aria-label="Flugzeug"><g transform="translate(${s.x * Q + Q / 2} ${s.y * Q + Q / 2}) rotate(${s.d * 90}) translate(0 ${-Q / 2 + 4})"><rect x="-28" y="0" width="56" height="${l}" fill="transparent"/><g stroke="#fff" stroke-width="2.500" stroke-linejoin="round"><path d="M0 ${m - 14}L27 ${m + 13}V${m + 24}L0 ${m + 14}L-27 ${m + 24}V${m + 13}z" fill="${f}"/><path d="M0 ${l - 18}L15 ${l - 5}V${l + 1}L0 ${l - 4}L-15 ${l + 1}V${l - 5}z" fill="${f}"/><path d="M0 0C10 2 12 12 12 20V${l - 20}Q10 ${l - 4} 0 ${l}Q-10 ${l - 4} -12 ${l - 20}V20C-12 12 -10 2 0 0z" fill="${f}"/></g><path d="M-7 14Q0 6 7 14L5 19Q0 15 -5 19z" fill="#1d2b53"/>${z}</g></g>`;
    };
    let gras = ''; for (let y = 0; y < L.H; y++) for (let x = 0; x < L.B; x++) if ((x + y) % 2) gras += `<rect x="${x * Q}" y="${y * Q}" width="${Q}" height="${Q}" fill="#66748a"/>`;
    w.innerHTML = `<div class="schlange"><div class="leute"></div><b></b></div><div class="tore"></div><div class="asphalt"><svg viewBox="0 0 ${L.B * Q} ${L.H * Q}">${gras}${L.schlitten.map(bild).join('')}</svg></div>`;
    w.querySelector('.asphalt').style.width = `${Math.min(w.clientWidth - 16, (w.clientHeight - 170) * L.B / L.H, 480)}px`;
    const leute = w.querySelector('.leute'), zahl = w.querySelector('.schlange b'), tore = w.querySelector('.tore');
    const schlange = () => { leute.innerHTML = S.q.slice(0, 15).map((c) => `<span>${panda(F[c], 38)}</span>`).join(''); zahl.textContent = S.q.length > 15 ? `+${S.q.length - 15}` : ''; };
    const plaetze = () => { tore.innerHTML = Array.from({ length: S.max }, (_, k) => { const p = S.park[k]; return `<div class="tor">${p ? `<div class="voll" style="background:${F[p.c]}${p.alt ? ';animation:none' : ''}">${p.voll}/${p.platz}</div>` : ''}</div>`; }).join(''); S.park.forEach((p) => { p.alt = true; }); api.info(`${S.da.length} Flugzeuge, ${S.q.length} Pandas`); };
    function raus(s, el) { const [dx, dy] = D[s.d]; el.style.pointerEvents = 'none'; el.style.transform = `translate(${dx * 720}px,${dy * 720}px)`; el.style.opacity = '0'; setTimeout(() => el.remove(), 440); T.raus(S, s); api.T.flieg(); plaetze(); }
    function nimm(k) {
      const s = L.schlitten[k], el = w.querySelector(`[data-k="${k}"]`); if (aus || !S.da.includes(s)) return false;
      if (S.park.length >= S.max) { api.T.nein(); api.tipp('Alle Flugsteige sind besetzt.'); return false; }
      const b = T.blocker(L, s, S.da);
      if (b) { const [dx, dy] = D[s.d], frei = T.weg(L, s).findIndex(([x, y]) => T.zellen(b).some(([p, q]) => p === x && q === y)); el.style.transform = `translate(${dx * (frei * Q + 7)}px,${dy * (frei * Q + 7)}px)`; setTimeout(() => { el.style.transform = ''; }, 260); api.T.nein(); return false; }
      raus(s, el); return true;
    }
    function takt() {
      if (aus) return; const s = T.einsteigen(S); if (s) { api.T.plopp(1); schlange(); plaetze(); if (s.voll === s.platz) api.T.gut(); return; }
      if (!S.q.length && !S.da.length) { aus = true; return api.sieg(3); }
      if (T.fest(S)) { aus = true; api.verloren('Alle Flugsteige sind voll und der erste Panda findet kein passendes Flugzeug.'); }
    }
    w.querySelector('svg').onclick = (e) => { const q = e.target.closest('.fl'); if (q) nimm(+q.dataset.k); };
    schlange(); plaetze(); uhr = setInterval(takt, 95);
    const mehr = () => { if (S.max >= 7) { api.tipp('Mehr Flugsteige gibt es nicht.'); return false; } S.max++; aus = false; plaetze(); return true; };
    return { L, S, nimm, ruhe: () => !S.park.some((p) => p.c === S.q[0]), ende() { clearInterval(uhr); }, elmo: mehr, retten: mehr,
      ava() { const s = !aus && S.park.length < S.max && S.da.find((q) => q.c === S.q[0]); if (!s) { api.tipp('Gerade passt kein Flugzeug zum ersten Panda, oder es ist kein Flugsteig frei.'); return false; } raus(s, w.querySelector(`[data-k="${L.schlitten.indexOf(s)}"]`)); return true; } };
  }

  /* ---------- Suchbild ---------- */
  function suche(w, L, api) {
    const D = REISESUCH[L.bild], weg = new Set(), t0 = Date.now(); let fehler = 0, aus = false, wolf = false;
    w.innerHTML = `<div class="suchbild"><div class="roll"><div class="innen"><img src="${B(L.bild)}" alt="Suchbild mit versteckten Pandas"></div></div></div>`;
    const roll = w.querySelector('.roll'), innen = w.querySelector('.innen'), img = innen.querySelector('img');
    const kopf = () => api.info(`${weg.size} von ${D.pandas.length} Pandas gefunden`), pz = (n, g) => n / g * 100 + '%';
    const kringel = (p, cls = '') => { const e = document.createElement('div'); e.className = 'kringel ' + cls; const d = p[2] * 2.5 * img.clientHeight / D.h; e.style.cssText = `left:${pz(p[0], D.b)};top:${pz(p[1], D.h)};width:${d}px;height:${d}px`; innen.append(e); if (cls) setTimeout(() => e.remove(), 2100); };
    const hin = (p) => roll.scrollTo({ left: p[0] / D.b * innen.clientWidth - roll.clientWidth / 2, behavior: api.ruhig ? 'auto' : 'smooth' });
    function finde(k) { if (aus || weg.has(k)) return; weg.add(k); kringel(D.pandas[k]); api.T.gut(); kopf(); if (weg.size === D.pandas.length) { aus = true; const s = (Date.now() - t0) / 1000; api.sieg(s < 50 && fehler < 3 ? 3 : s < 110 && fehler < 7 ? 2 : 1); } }
    function tippe(x, y) { // Bildkoordinaten
      if (aus) return; const m = 24 * D.h / img.clientHeight, nah = (p) => Math.hypot(p[0] - x, p[1] - y) < Math.max(p[2] * 1.25, m);
      const k = D.pandas.findIndex((p, i) => !weg.has(i) && nah(p)); if (k >= 0) return finde(k); if (D.pandas.some(nah)) return;
      if (D.wolf && !wolf && nah(D.wolf)) { wolf = true; kringel(D.wolf); api.T.sieg(); api.wolf(); return; }
      fehler++; api.T.nein(); const e = document.createElement('div'); e.className = 'nix'; e.textContent = 'Nö!'; e.style.left = pz(x, D.b); e.style.top = pz(y, D.h); innen.append(e); setTimeout(() => e.remove(), 700);
    }
    innen.onclick = (e) => { const r = img.getBoundingClientRect(); tippe((e.clientX - r.left) / r.width * D.b, (e.clientY - r.top) / r.height * D.h); };
    kopf();
    return { D, tippe, ende() {}, retten: () => true, elmo() { const k = D.pandas.findIndex((_, i) => !weg.has(i)); if (k < 0) return false; hin(D.pandas[k]); setTimeout(() => api.lebt() && finde(k), 500); return true; },
      ava() { D.pandas.forEach((p, i) => { if (!weg.has(i)) kringel(p, 'ruf'); }); const k = D.pandas.findIndex((_, i) => !weg.has(i)); if (k >= 0) hin(D.pandas[k]); return true; } };
  }

  /* ---------- Flug ---------- */
  const lager = {}; const lade = (n) => { if (!lager[n]) { lager[n] = new Image(); lager[n].src = B(n); } return lager[n]; };
  const GROSS = { bambus: 11, stern: 11, ring: 21, gewitter: 21, moewe: 14, socke: 12, kissen: 13, herz: 10 };
  function flug(w, L, api) {
    w.innerHTML = '<canvas id="flug"></canvas>'; const c = w.firstChild, x = c.getContext('2d'), S = Flug.start(Flug.bau(L)); let W, H, u, lauf = true, an = false, zuletzt = 0, rest = 0, funken = [], raf, wolfRuck = 0, gemeldet = '';
    const pano = lade('pano_' + api.ort), flieger = lade('flugzeug'), wolf = lade('wolfflieger'); ['wolke1', 'wolke2', 'blase', ...Object.keys(GROSS)].forEach(lade);
    const mass = () => { const d = Math.min(2, devicePixelRatio || 1); W = w.clientWidth; H = w.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); u = H / 100; }; mass(); addEventListener('resize', mass);
    const px = () => Math.max(13 * u, W * .23);
    const mal = (im, cx, cy, b, rot = 0, al = 1) => { if (!im.complete || !im.naturalWidth) return; const h = b * im.naturalHeight / im.naturalWidth; x.save(); x.globalAlpha = al; x.translate(cx, cy); if (rot) x.rotate(rot); x.drawImage(im, -b / 2, -h / 2, b, h); x.restore(); };
    const r = zufall(5), wolken = Array.from({ length: 9 }, (_, i) => ({ x: r() * 220, y: 8 + r() * 80, g: 16 + r() * 26, v: .25 + r() * .5, n: 'wolke' + (i % 2 + 1) }));
    const herzen = () => { const t = L.boss ? `Wolfgangs Trotz: ${Math.max(0, S.hp)}` : `Bambus ${S.bambus} von ${L.brauch}`, k = S.herz + t + Math.floor(S.x / 20); if (k === gemeldet) return; gemeldet = k; api.info(`<span class="herzen">${[1, 2, 3].map((n) => `<img src="${B('herz')}" alt="" class="${n > S.herz ? 'leer' : ''}">`).join('')}</span>${L.boss ? '' : `<span style="display:block;height:6px;border-radius:4px;background:#e6d3a8;margin-top:3px"><span style="display:block;height:6px;border-radius:4px;background:#ff5f4f;width:${Math.min(100, S.x / L.strecke * 100)}%"></span></span>`}`, t); };
    function zeichne() {
      if (pano.complete && pano.naturalWidth) { const b = H * pano.naturalWidth / pano.naturalHeight, o = (S.x * u * .35) % (2 * b); for (let i = -1; i < 2 + W / b + 1; i++) { const l = i * b - o + b, sp = ((i % 2) + 2) % 2; if (l > W || l + b < 0) continue; x.save(); if (sp) { x.translate(l + b, 0); x.scale(-1, 1); x.drawImage(pano, 0, 0, b + 1, H); } else x.drawImage(pano, l, 0, b + 1, H); x.restore(); } } else { x.fillStyle = '#8fd8ee'; x.fillRect(0, 0, W, H); }
      wolken.forEach((k) => { const s = 220 + k.g, l = (((k.x - S.x * k.v) % s) + s) % s - k.g; mal(lade(k.n), l * u, k.y * u, k.g * u, 0, .75); });
      const X = px(); S.dinge.forEach((d) => { const wx = X + (d.x - S.x) * u; if (wx < -20 * u || wx > W + 20 * u) return; mal(lade(d.art), wx, (d.y + (/bambus|stern|kissen|herz/.test(d.art) ? Math.sin(S.t * 3 + d.x) * .8 : 0)) * u, GROSS[d.art] * u, d.art === 'socke' ? S.t * 5 : d.art === 'bambus' ? .3 : 0); });
      if (L.boss) { const wx = X + 42 * u + Math.sin(S.t * 1.7) * 2 * u; mal(wolf, Math.min(wx, W - 9 * u), S.wolf.y * u, 22 * u, Math.sin(S.t * 5) * .06 + wolfRuck * .5); wolfRuck *= .9; S.fliegt.forEach((k) => mal(lade('kissen'), X + (Math.min(wx, W - 9 * u) - X) * k.t, (k.y + (S.wolf.y - k.y) * k.t - Math.sin(k.t * Math.PI) * 14) * u, 11 * u, k.t * 9)); }
      if (!(S.schutz && Math.floor(S.t * 12) % 2)) mal(flieger, X, S.y * u, 27 * u, Math.max(-.3, Math.min(.3, (S.vy || 0) * .006)) + Math.sin(S.t * 2.2) * .02);
      if (S.blase) mal(lade('blase'), X, S.y * u, 31 * u, S.t * .4, S.blase < 1.5 && Math.floor(S.t * 8) % 2 ? .4 : 1);
      funken = funken.filter((f) => (f.l -= .03) > 0); funken.forEach((f) => { f.x += f.vx; f.y += f.vy; f.vy += .08; x.globalAlpha = f.l; x.fillStyle = f.c; x.beginPath(); x.arc(f.x, f.y, f.r * f.l, 0, 7); x.fill(); }); x.globalAlpha = 1;
      if (!an) { x.fillStyle = 'rgba(29,43,83,.82)'; const b = Math.min(W * .86, 380); x.beginPath(); x.roundRect((W - b) / 2, H * .66, b, 92, 20); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 18px Nunito,sans-serif'; x.fillText('Finger auf den Himmel legen und', W / 2, H * .66 + 38); x.fillText('hoch oder runter ziehen', W / 2, H * .66 + 64); }
    }
    const streu = (n, farbe) => { for (let i = 0; i < n; i++) funken.push({ x: px() + 6 * u, y: S.y * u, vx: Math.random() * 5 - 2.5, vy: Math.random() * 5 - 3.5, r: 3 + Math.random() * 4, l: 1, c: farbe[i % farbe.length] }); };
    function ereignis(e) { if (e === 'aua') { api.T.aua(); streu(8, ['#fff', '#8794a8']); w.classList.remove('wackel'); w.offsetWidth; w.classList.add('wackel'); } else if (e === 'treffer') { wolfRuck = 1; api.T.wumm(); if (S.hp === Math.floor(L.hp / 2)) api.tipp('Wolfgang: „Hihi, das kitzelt! ÄH – ich meine: AUFHÖREN!“', 2200); } else if (e === 'ring') { api.T.gut(); streu(18, FARBEN); } else if (e !== 'wurf') { api.T.plopp(2); streu(5, ['#ffd23f', '#fff']); } }
    function rahmen(z) {
      if (!lauf) return; raf = requestAnimationFrame(rahmen); const dt = Math.min(.05, (z - (zuletzt || z)) / 1000); zuletzt = z;
      if (an && !S.ende && !document.hidden) { rest += dt; while (rest > 1 / 60) { rest -= 1 / 60; Flug.schritt(S, 1 / 60); S.neu.forEach(ereignis); if (S.ende) break; } if (S.ende) schluss(); }
      zeichne(); herzen();
    }
    function schluss() { if (S.ende === 'sieg') api.sieg(S.herz); else api.verloren(S.ende === 'wenig' ? `Gelandet, aber die Pandas haben noch Hunger: ${S.bambus} von ${L.brauch} Bambus.` : 'Zu viele Rumpler. Elmo ist schwindelig, wir landen kurz.', S.ende !== 'wenig'); }
    const ziel = (e) => { const r2 = c.getBoundingClientRect(); S.zielY = Math.max(6, Math.min(94, (e.clientY - r2.top) / u)); };
    c.onpointerdown = (e) => { an = true; ziel(e); try { c.setPointerCapture(e.pointerId); } catch (f) {} }; c.onpointermove = (e) => { if (an && (e.buttons || e.pointerType !== 'mouse')) ziel(e); };
    const taste = (e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { an = true; S.zielY = Math.max(6, Math.min(94, S.zielY + (e.key === 'ArrowUp' ? -9 : 9))); e.preventDefault(); } }; addEventListener('keydown', taste);
    raf = requestAnimationFrame(rahmen);
    return { S, los() { an = true; }, ende() { lauf = false; cancelAnimationFrame(raf); removeEventListener('resize', mass); removeEventListener('keydown', taste); },
      elmo() { if (S.herz >= 3) { api.tipp('Alle Herzen sind noch da.'); return false; } S.herz++; return true; }, ava() { S.blase = 7; api.tipp('Avas Seifenblase schützt euch 7 Sekunden.'); return true; }, retten() { S.herz = 2; S.schutz = 2.5; S.ende = null; return true; } };
  }
  return { match, stau, suche, flug, B, panda };
})();
