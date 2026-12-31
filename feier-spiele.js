// Anzeige und Bedienung: Weihnachtsquest (haus) und Avas Aufgaben. Regeln: feier-logik.js. Match-3 kommt aus weltreise-spiele.js.
window.FEIERSPIELE = (() => {
  'use strict';
  const { Haus, Puzzle, Fahrt, Sprung, Kochen, Baum } = FEIERLOGIK, warte = (ms) => new Promise((r) => setTimeout(r, ms));
  const H = (n) => `bilder/haus/${n}.webp`, O = (n) => `bilder/${n.includes('/') ? n : 'oma/' + n}.webp`, K = (n) => `bilder/figuren/${n}.webp`;
  const offen = () => document.querySelector('.decke.an') || document.hidden;
  // Bildtakt; steht still, solange ein Fenster offen ist
  function takt(api, f) { let alt = 0, zu = false; const t = (jetzt) => { if (zu || !api.lebt()) return; const dt = Math.min(.05, (jetzt - alt) / 1000 || 0); alt = jetzt; if (!offen()) f(dt); requestAnimationFrame(t); }; requestAnimationFrame(t); return () => { zu = true; }; }
  const flug = (w, x, y, t) => { const e = document.createElement('b'); e.className = 'ruf'; e.textContent = t; e.style.left = Math.max(26, Math.min(74, x)) + '%'; e.style.top = y + '%'; w.append(e); setTimeout(() => e.remove(), 1000); };

  /* ---------- Olivias Weihnachtsquest ---------- */
  const NAMEN = { kekse: 'Kekse', kakao: 'Kakao', geschenk: 'Geschenk', kugel: 'Kugel', decke: 'Decke', fern: 'Fernbedienung' };
  // Gleiche Regeln, andere Sachen: im Pflege-Spiel stehen Tee, Suppe und Co. auf den Ablagen
  const PFLEGE = { kekse: ['tee', 'Tee'], kakao: ['suppe', 'Suppe'], geschenk: ['buch', 'Vorlesebuch'], kugel: ['waermflasche', 'Wärmflasche'], decke: ['decke', 'Decke'], fern: ['teddy', 'Teddy'] };
  function haus(w, L, api) {
    const pf = !!L.pflege, TXT = FEIERTEXT[pf ? 'pflege' : 'haus'], NAME = pf ? Object.fromEntries(Object.entries(PFLEGE).map(([k, v]) => [k, v[1]])) : NAMEN;
    const P = (n) => `bilder/pflege/${n}.webp`, H2 = (n) => !pf ? H(n) : n === 'i_socke' ? P('taschentuch') : n.startsWith('i_') ? P(PFLEGE[n.slice(2)][0]) : P(n), K2 = (n) => pf && n === 'ava' ? P('ava_kopf') : K(n);
    const S = Haus.start(L, api.saat), SP = TXT.spruch; let vorbei = false; const zufall = (l) => l[Math.floor(Math.random() * l.length)];
    w.innerHTML = `<div class="nerven"><span>Nerven</span><div class="leben"><i></i><b></b></div></div><div class="stube">${Object.entries(Haus.WER).filter(([n]) => L.wer.includes(n)).map(([n, p]) => `<button class="gast" data-w="${n}" style="left:${Haus.wo(L, n)}%;top:${p.y}%" aria-label="${api.name(n)}"><span class="wunsch"></span><img src="${K2(n)}" alt=""><i class="uhr"><i></i></i></button>`).join('')}${Haus.DINGE.map((d) => `<button class="ablage" data-d="${d}" style="left:${Haus.ORT[d][0]}%;top:${Haus.ORT[d][1]}%" aria-label="${NAME[d]}"><img src="${H2('i_' + d)}" alt=""><img class="socke" src="${H2('i_socke')}" alt=""></button>`).join('')}<div class="lauf"><img src="${H2('mum')}" alt="Olivia"></div></div><div class="haende"><small>Olivias Hände<br>antippen = weglegen</small><button class="fach" data-f="0"></button><button class="fach" data-f="1"></button><button class="hilf"><img src="${K('martin')}" alt=""><span>Martin hilft</span><em></em></button></div>`;
    const q = (s) => w.querySelector(s), st = q('.stube'), lauf = q('.lauf'), nadel = q('.nerven i'), zahl = q('.nerven b'); let handAlt = null;
    st.onpointerdown = (e) => { const b = e.target.closest('button'); if (!b || vorbei) return; if (Haus.tippe(S, b.dataset.w ? 'wer' : 'ding', b.dataset.w || b.dataset.d)) { api.T.tipp(); b.classList.remove('dran'); b.offsetWidth; b.classList.add('dran'); } else if (b.dataset.w) api.T.nein(); };
    w.querySelectorAll('.fach').forEach((b) => { b.onclick = () => { Haus.weg(S, +b.dataset.f); api.T.tipp(); }; });
    q('.hilf').onclick = () => { if (!Haus.martin(S)) { api.T.nein(); api.tipp(S.helfer ? 'Gerade will keiner etwas. Martin genießt das kurz.' : 'Martin verschnauft. Nach sieben erfüllten Wünschen hilft er wieder.'); } };
    const ereignis = { neu: (n) => { api.T.plopp(2); if (n === 'klee') api.tipp('Herr Klee drängelt! Allen anderen läuft die Zeit schneller weg.', 1700); flug(st, Haus.wo(L, n), 33, zufall(SP[n])); }, froh: (n) => { api.T.gut(); flug(st, Haus.wo(L, n), 33, zufall(SP.froh)); }, sauer: (n) => { api.T.aua(); flug(st, Haus.wo(L, n), 33, 'Menno!'); w.classList.remove('beben'); w.offsetWidth; w.classList.add('beben'); }, anders: () => { api.T.nein(); api.tipp('Jan: „Ach nee, doch lieber was anderes!“', 1700); }, socke: () => { api.T.aua(); api.tipp(pf ? 'Wolfgang niest alles voll! Taschentücher erst wegräumen.' : 'Wolfgang wirft mit Socken! Erst antippen und wegräumen.', 1700); }, sauber: () => api.T.plopp(3), nimm: () => api.T.plopp(1), voll: () => { api.T.nein(); api.tipp('Beide Hände sind voll.', 1300); }, falsch: (n) => { api.T.nein(); flug(st, Haus.wo(L, n), 33, 'Das nicht!'); }, teil: (n) => { api.T.plopp(3); flug(st, Haus.wo(L, n), 33, 'Und das andere?'); }, helfer: () => api.tipp('Martin ist wieder frisch und hilft!', 1600), martin: () => { api.T.gut(); api.tipp(zufall(SP.martin), 1700); } };
    function male() {
      const n = Math.ceil(S.nerven); nadel.style.width = n + '%'; nadel.style.background = n > 60 ? 'linear-gradient(#8be08e,#35a566)' : n > 30 ? 'linear-gradient(#ffd97a,#f0a020)' : ''; zahl.textContent = n; api.info(`Noch ${Math.max(0, Math.ceil(L.dauer - S.t))} Sekunden`);
      lauf.style.left = S.x + '%'; lauf.style.top = S.y + '%'; const p = S.plan[0]; if (p) { const zx = p.art === 'ding' ? Haus.ORT[p.id][0] : Haus.wo(L, p.id); if (Math.abs(zx - S.x) > 1) lauf.classList.toggle('links', zx < S.x); } lauf.classList.toggle('geht', !!p && S.tun <= 0); lauf.classList.toggle('muede', S.nerven < 40);
      L.wer.forEach((id) => { const g = S.w[id], e = q(`[data-w=${id}]`), b = e.querySelector('.wunsch'), z = g ? (id === 'ava' ? (pf ? 'Mama, kuscheln!' : 'WÄÄÄH!') : g.will.join()) : ''; e.classList.toggle('will', !!g); e.classList.toggle('eilig', !!g && g.rest < 4); if (b.dataset.z !== z) { b.dataset.z = z; b.innerHTML = id === 'ava' ? z : g ? g.will.map((d) => `<img src="${H2('i_' + d)}" alt="${NAME[d]}">`).join('') : ''; } e.querySelector('.uhr i').style.width = g && id !== 'ava' ? Math.min(100, g.rest / Haus.geduld(L, id) * 100) + '%' : '0'; });
      Haus.DINGE.forEach((d) => q(`[data-d=${d}]`).classList.toggle('dreck', !!S.socken[d]));
      const h = S.hand.join(); if (h !== handAlt) { handAlt = h; w.querySelectorAll('.fach').forEach((b, k) => { b.innerHTML = S.hand[k] ? `<img src="${H2('i_' + S.hand[k])}" alt="${NAME[S.hand[k]]} weglegen">` : ''; }); }
      const m = q('.hilf em'); if (+m.textContent !== S.helfer || !m.textContent) { m.textContent = S.helfer; q('.hilf').classList.toggle('leer', !S.helfer); }
    }
    const ende = takt(api, (dt) => { if (vorbei) return; Haus.schritt(S, dt); S.ev.splice(0).forEach(([a, b]) => ereignis[a](b)); male(); if (S.aus) { vorbei = true; if (S.aus === 'sieg') api.sieg(Haus.sterne(S)); else { lauf.querySelector('img').src = H2('mum_stress'); api.verloren(pf ? 'Auch die beste Mama braucht mal eine Pause. Einmal tief durchatmen.' : 'Olivias Nerven sind mit den Keksen aus dem Fenster gesprungen.', S.helfer > 0 || !S.trost); } } }); male();
    return { S, ende, retten() { S.trost = 1; S.nerven = 45; S.aus = ''; vorbei = false; lauf.querySelector('img').src = H2('mum'); return true; } };
  }

  /* ---------- Ava: Puzzle ---------- */
  function puzzle(w, L, api) {
    const S = Puzzle.start(L, api.saat), n = L.B, g = Math.min(w.clientWidth - 24, w.clientHeight - 60, 460); let wahl = null, aus = false;
    w.innerHTML = `<div class="puzzle" style="width:${g}px;height:${g}px;grid-template-columns:repeat(${n},1fr)"></div>`; const p = w.firstChild;
    const male = () => { p.innerHTML = S.f.map((x, i) => `<button class="teil ${wahl === i ? 'wahl' : ''} ${x === i ? 'ok' : ''}" data-i="${i}" aria-label="Teil ${x + 1}" style="background-image:url(${O(L.bild)});background-size:${n * 100}% ${n * 100}%;background-position:${x % n / (n - 1) * 100}% ${Math.floor(x / n) / (n - 1) * 100}%"></button>`).join(''); api.info(`${S.f.filter((x, i) => x === i).length} von ${S.f.length} Teilen liegen richtig`); };
    p.onclick = (e) => { const b = e.target.closest('.teil'); if (!b || aus) return; const i = +b.dataset.i; if (wahl === null) { wahl = i; api.T.tipp(); } else { if (wahl !== i) { Puzzle.tausche(S, wahl, i); (S.f[i] === i || S.f[wahl] === wahl ? api.T.gut : api.T.plopp)(); } wahl = null; } male(); if (Puzzle.fertig(S)) { aus = true; p.classList.add('fertig'); api.sieg(Puzzle.sterne(S)); } };
    male(); return { S, ende() {} };
  }

  /* ---------- Ava: Feuerwehr und Heimfahrt ---------- */
  function fahrt(w, L, api) {
    const S = Fahrt.start(L, api.saat), auto = L.wagen === 'auto', piste = L.wagen === 'schlitten', el = new Map(), X = [20, 50, 80]; let vorbei = false, streifen = 0;
    w.innerHTML = `<div class="bahn ${auto ? 'nacht' : piste ? 'piste' : ''}"><div class="strich"></div><img class="wagen" src="${O(auto ? 'auto_oben' : piste ? 'schlitten_oben' : 'ava_auto_oben')}" alt=""></div>`; const b = w.firstChild, wg = b.querySelector('.wagen'), str = b.querySelector('.strich');
    const lenk = (s) => { if (vorbei) return; const n = Math.max(0, Math.min(2, s)); if (n !== S.spur) { S.spur = n; api.T.tipp(); } };
    let ab = null; b.onpointerdown = (e) => { ab = e.clientX; }; b.onpointerup = (e) => { if (ab === null) return; const dx = e.clientX - ab, r = b.getBoundingClientRect(); ab = null; if (Math.abs(dx) > 24) return lenk(S.spur + Math.sign(dx)); const ziel = Math.floor((e.clientX - r.left) / r.width * 3); lenk(S.spur + Math.sign(ziel - S.spur)); };
    const taste = (e) => { if (e.key === 'ArrowLeft') lenk(S.spur - 1); if (e.key === 'ArrowRight') lenk(S.spur + 1); }; addEventListener('keydown', taste);
    const BILD = { stern: 'bilder/weltreise/stern.webp', huetchen: O(piste ? 'h_tanne' : 'h_huetchen'), stein: O(piste ? 'h_schneemann' : 'h_stein') };
    const ende = takt(api, (dt) => {
      if (vorbei) return; Fahrt.schritt(S, dt); S.ev.splice(0).forEach((a) => { if (a === 'stern') { api.T.plopp(3); flug(b, X[S.spur], 70, '⭐'); } else { api.T.aua(); flug(b, X[S.spur], 70, 'Rums!'); wg.classList.remove('wackel'); wg.offsetWidth; wg.classList.add('wackel'); } });
      wg.style.left = X[S.spur] + '%'; streifen = (streifen + L.v * dt * 1.1) % 16; str.style.backgroundPositionY = streifen / 100 * b.clientHeight + 'px'; if (auto || piste) b.style.backgroundPositionY = S.d * .011 * b.clientHeight + 'px';
      S.z.forEach((z, i) => z.f.forEach((a, s) => { const k = i * 3 + s, y = 78 - (z.d - S.d) * 1.1, da = a && y > -12 && y < 112; let e = el.get(k); if (da && !e) { e = document.createElement('img'); e.className = 'ding ' + a; e.alt = ''; e.src = BILD[a]; e.style.left = X[s] + '%'; b.append(e); el.set(k, e); } if (e) { if (da) e.style.top = y + '%'; else { e.remove(); el.delete(k); } } }));
      api.info(`${'❤️'.repeat(S.herzen)} ⭐ ${S.sterne} · noch ${Math.max(0, Math.round((S.z[S.z.length - 1].d + 25 - S.d) / 10))} km`);
      if (S.aus) { vorbei = true; S.aus === 'sieg' ? api.sieg(Fahrt.sterne(S)) : api.verloren('Zu viel gerumpelt. Ava parkt kurz und zählt bis drei.'); }
    });
    return { S, lenk, ende() { ende(); removeEventListener('keydown', taste); }, retten() { S.herzen = 2; S.aus = ''; vorbei = false; return true; } };
  }

  /* ---------- Ava: Pfützenspringen ---------- */
  function sprung(w, L, api) {
    const S = Sprung.start(L, api.saat), el = new Map(); let vorbei = false;
    w.innerHTML = `<div class="pfuetzen ${L.schnee ? 'winter' : ''}"><div class="boden"></div><img class="ava" alt="Ava"></div>`; const b = w.firstChild, a = b.querySelector('.ava'); a.src = O('ava');
    const hopp = () => { if (!vorbei && Sprung.spring(S)) api.T.flieg(); }; b.onpointerdown = hopp; const taste = (e) => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); hopp(); } }; addEventListener('keydown', taste); let luft = false;
    const ende = takt(api, (dt) => {
      if (vorbei) return; Sprung.schritt(S, dt); S.ev.splice(0).forEach((x) => { if (x === 'platsch') { api.T.wumm(); flug(b, 24, 50, (L.schnee ? ['PUFF!', 'HAIJA!', 'Brrr, nochmal!'] : ['PLATSCH!', 'HAIJA!', 'Nochmal!'])[S.treffer % 3]); for (let i = 0; i < 7; i++) { const t = document.createElement('i'); t.className = 'tropfen' + (L.schnee ? ' flocke' : ''); t.style.cssText = `left:${20 + Math.random() * 8}%;--x:${(Math.random() - .5) * 150}px;--y:${-60 - Math.random() * 80}px`; b.append(t); setTimeout(() => t.remove(), 700); } } else if (x === 'autsch') { api.T.aua(); flug(b, 24, 45, 'Hoppla!'); } });
      const h = Sprung.hoehe(S), l = S.luft > 0; a.style.transform = `translate(-50%,${-h * b.clientHeight * .27}px)${l ? '' : ` rotate(${Math.sin(S.d * .55) * 5}deg)`}`; if (l !== luft) { luft = l; a.src = O(l ? 'ava_sprung' : 'ava'); }
      S.o.forEach((o) => { let e = el.get(o); if (!e) { e = document.createElement('img'); e.alt = ''; e.className = 'hin ' + o.art; e.src = O(o.art === 'pfuetze' ? (L.schnee ? 'h_haufen' : 'h_pfuetze') : L.schnee ? 'h_igel' : 'h_maulwurf'); b.append(e); el.set(o, e); } e.style.left = 24 + o.x * .9 + '%'; e.classList.toggle('weg', !!o.weg); }); el.forEach((e, o) => { if (!S.o.includes(o)) { e.remove(); el.delete(o); } });
      api.info(`${'❤️'.repeat(S.herzen)} · noch ${Math.max(0, L.ziel - S.treffer)} ${L.schnee ? 'Schneehaufen' : 'Pfützen'}`);
      if (S.aus) { vorbei = true; S.aus === 'sieg' ? api.sieg(Sprung.sterne(S)) : api.verloren(L.schnee ? 'Der Igel hat gewonnen. Er friert, aber er ist stolz.' : 'Der Maulwurf hat gewonnen. Er verbeugt sich höflich.'); }
    });
    return { S, hopp, ende() { ende(); removeEventListener('keydown', taste); }, retten() { S.herzen = 2; S.aus = ''; vorbei = false; return true; } };
  }

  /* ---------- Ava: Kochen mit Oma (Reihenfolge merken) ---------- */
  function kochen(w, L, api) {
    const S = Kochen.start(L, api.saat), D = FEIERTEXT.ava.zutat; let zu = true, aus = false;
    w.innerHTML = `<div class="kueche"><img class="oma" src="${O('oma')}" alt="Oma"><div class="sagt"><p></p><div class="folge"></div></div></div><div class="zutaten">${Kochen.ZUTAT.map((z, i) => `<button data-z="${i}"><img src="${O('k_' + z)}" alt=""><span>${D[i]}</span></button>`).join('')}</div>`;
    const p = w.querySelector('.sagt p'), f = w.querySelector('.folge'), bild = (z) => `<img src="${O('k_' + Kochen.ZUTAT[z])}" alt="${D[z]}">`;
    const info = () => api.info(`Runde ${Math.min(S.runde + 1, S.folgen.length)} von ${S.folgen.length} · ${'❤️'.repeat(L.fehler - S.fehler)}`);
    async function vor() { zu = true; info(); p.textContent = L.rueck ? 'Merk dir das Rezept, gleich geht es RÜCKWÄRTS:' : `Merk dir die Reihenfolge, ${L.fuer || 'Ava'}:`; f.innerHTML = ''; for (const z of S.folgen[S.runde]) { while (offen() && api.lebt()) await warte(150); if (!api.lebt()) return; f.innerHTML = bild(z) + `<b>${D[z]}</b>`; api.T.plopp(z); await warte(950); f.innerHTML = ''; await warte(170); } if (!api.lebt()) return; p.textContent = L.rueck ? 'Und jetzt von hinten nach vorn!' : 'Und jetzt du!'; stand(); zu = false; }
    const stand = () => { const q = L.rueck ? S.folgen[S.runde].slice().reverse() : S.folgen[S.runde]; f.innerHTML = q.map((z, i) => i < S.k ? bild(z) : '<s>?</s>').join(''); };
    w.querySelector('.zutaten').onclick = async (e) => { const b = e.target.closest('button'); if (!b || zu || aus) return; const z = +b.dataset.z, r = Kochen.nimm(S, z); if (r === 'gut') { api.T.plopp(z); return stand(); } zu = true; info(); if (S.aus) { aus = true; return S.aus === 'sieg' ? (p.textContent = 'Das duftet! Essen ist fertig!', f.innerHTML = '', api.sieg(Kochen.sterne(S))) : api.verloren('Jetzt schwimmt der Löffel im Kakao. Oma lacht Tränen.'); } if (r === 'runde') { api.T.gut(); p.textContent = 'Prima umgerührt!'; f.innerHTML = '😋'; } else { api.T.nein(); p.textContent = L.rueck ? 'Fast! Fang mit dem LETZTEN an. Schau noch mal:' : 'Hihi, das kam später. Schau noch mal:'; f.innerHTML = ''; } await warte(1100); if (api.lebt()) vor(); };
    info(); setTimeout(vor, 500); return { S, D, frei: () => !zu, ende() {}, retten() { S.fehler = L.fehler - 1; S.aus = ''; aus = false; vor(); return true; } };
  }

  /* ---------- Ava: Baum schmücken (Paare finden) ---------- */
  function baum(w, L, api) {
    const S = Baum.start(L, api.saat), sp = 4, z = Math.ceil(S.k.length / sp), g = Math.min((w.clientWidth - 20) / sp, (w.clientHeight - 24) / z, 104); let auf = [], zu = false, aus = false;
    w.innerHTML = `<div class="memo" style="grid-template-columns:repeat(${sp},${g}px);grid-auto-rows:${g}px">${S.k.map((k, i) => `<button data-i="${i}" aria-label="Karte"><i></i><img src="${L.karten ? O('pflege/' + L.karten[k]) : O('m_' + Baum.SCHMUCK[k])}" alt=""></button>`).join('')}</div>`;
    const b = [...w.querySelectorAll('button')], info = () => api.info(`Noch ${S.versuche} Versuche · ${S.weg.filter(Boolean).length / 2} von ${L.paare} Paaren`); info();
    b.forEach((e, i) => { e.onclick = async () => { if (zu || aus || S.weg[i] || auf.includes(i)) return; e.classList.add('auf'); api.T.tipp(); auf.push(i); if (auf.length < 2) return; zu = true; const [p, q] = auf, ok = Baum.paar(S, p, q); await warte(ok ? 350 : 800); if (!api.lebt()) return; if (ok) { api.T.gut(); b[p].classList.add('paar'); b[q].classList.add('paar'); } else { b[p].classList.remove('auf'); b[q].classList.remove('auf'); } auf = []; zu = false; info(); if (S.aus) { aus = true; S.aus === 'sieg' ? api.sieg(Baum.sterne(S)) : api.verloren(L.leer || 'Der Baum ist noch halb nackig. Er bekommt gleich eine zweite Chance.'); } }; });
    return { S, frei: () => !zu, ende() {}, retten() { S.versuche = 5; S.aus = ''; aus = false; info(); return true; } };
  }
  return { haus, puzzle, fahrt, sprung, kochen, baum };
})();
