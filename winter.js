// Gemeinsamer Rahmen der drei Winterspiele: Titel, Karte, Geschichte, Fotos, Töne, Spielstand.
// Ein Spiel ruft WINTER.start({...}) auf und bekommt für jedes Level eine kleine Schnittstelle (api).
window.WINTER = (() => {
  'use strict';
  const $ = (q, w) => (w || document).querySelector(q), N = LOGIK.ANZAHL;
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FARBEN = ['#e5394b', '#2f7be0', '#f6b81f', '#2ea56a', '#8b57d1', '#f27fb4', '#f08327', '#25b3b8'];
  let K, save, lv = 0, versuche = 0, hilfen = 0, spiel = null, lauf = 0;

  /* ---- Spielstand: vor jedem Zurücksetzen wird gesichert ---- */
  const lies = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const leer = () => ({ frei: 1, sterne: {}, elmo: 3, ava: 3, gesehen: {}, ende: false });
  const sichern = () => { try { localStorage.setItem(K.key, JSON.stringify(save)); } catch (e) {} };

  /* ---- Töne (gleicher Aus-Schalter wie die Startseite) ---- */
  let ac = null;
  const stumm = () => { try { return localStorage.getItem('olivia_klang_aus') === '1'; } catch (e) { return false; } };
  function ton(f, d = .12, t = 0, typ = 'sine', l = .09) {
    if (stumm()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = typ; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, z); g.gain.exponentialRampToValueAtTime(l, z + .012); g.gain.exponentialRampToValueAtTime(.0001, z + d);
      o.connect(g); g.connect(ac.destination); o.start(z); o.stop(z + d + .02);
    } catch (e) {}
  }
  const T = {
    tipp: () => ton(620, .08), nein: () => { ton(190, .12, 0, 'triangle'); ton(150, .15, .08, 'triangle'); }, plopp: () => ton(700 + Math.random() * 300, .06, 0, 'sine', .04),
    gut: () => [784, 988, 1319].forEach((f, i) => ton(f, .22, i * .07)), sieg: () => [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, .4, i * .11, 'triangle')),
    verloren: () => [440, 370, 294].forEach((f, i) => ton(f, .3, i * .16, 'triangle')), fahr: () => { ton(300, .25, 0, 'triangle'); ton(1500, .06, .02); ton(1500, .06, .14); ton(1500, .06, .26); },
  };

  /* ---- Pandas mit bunter Mütze ---- */
  const panda = (c, px) => `<svg viewBox="0 0 40 40" width="${px}" height="${px}" aria-hidden="true"><circle cx="8" cy="14" r="6" fill="#23233a"/><circle cx="32" cy="14" r="6" fill="#23233a"/><ellipse cx="20" cy="23" rx="16" ry="14.5" fill="#fff" stroke="${c}" stroke-width="3"/><ellipse cx="13.5" cy="23" rx="4.2" ry="5" fill="#23233a"/><ellipse cx="26.5" cy="23" rx="4.2" ry="5" fill="#23233a"/><circle cx="14.2" cy="22" r="1.5" fill="#fff"/><circle cx="25.8" cy="22" r="1.5" fill="#fff"/><ellipse cx="20" cy="28.5" rx="2.4" ry="1.7" fill="#23233a"/><path d="M4 17Q20-9 36 17Q20 12 4 17z" fill="${c}"/><path d="M4 17.500Q20 11 36 17.500" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="20" cy="3.5" r="3.4" fill="#fff"/></svg>`;

  /* ---- Hintergründe: je Spiel ein Ort, je Kapitel ein Licht ---- */
  const HIMMEL = [['#0d1b4a', '#3b4fa8', '#d98bb0'], ['#101a52', '#4a3f9c', '#f0a36b'], ['#07223f', '#17618a', '#8fd6d2'], ['#1a1147', '#6a3c9e', '#f59ac0'], ['#0a1a3f', '#2b5fae', '#bfe0ff'], ['#160f3d', '#7a2f6b', '#ffb45e']];
  function szene(ort, k) {
    const r = LOGIK.rng(31 + k * 17), [a, b, c] = HIMMEL[k % 6], W = 800, H = 1000; let s = '';
    for (let i = 0; i < 70; i++) s += `<circle cx="${r() * W | 0}" cy="${r() * 520 | 0}" r="${(.6 + r() * 1.7).toFixed(1)}" fill="#fff" opacity="${(.35 + r() * .6).toFixed(2)}"/>`;
    s += `<circle cx="${k % 2 ? 640 : 150}" cy="150" r="90" fill="#fff6d6" opacity=".13"/><circle cx="${k % 2 ? 640 : 150}" cy="150" r="46" fill="#fff6d6"/>`;
    if (k === 2 || k === 4) for (let i = 0; i < 3; i++) s += `<path d="M0 ${230 + i * 60}Q200 ${120 + i * 70} 400 ${240 + i * 50}T800 ${190 + i * 60}" stroke="${['#7dffc8', '#7ac8ff', '#c89bff'][i]}" stroke-width="46" fill="none" opacity=".2" filter="url(#w)"/>`;
    const berg = (y, h, f, n) => { let p = `M0 ${H}V${y}`; for (let i = 0; i < n; i++) { const x = W / n * i, d = W / n, q = h * (.6 + r() * .6); p += `L${x + d / 2 | 0} ${y - q | 0}L${x + d | 0} ${y - r() * 30 | 0}`; } return `<path d="${p}V${H}z" fill="${f}"/>`; };
    s += berg(640, 230, '#7f92cf', 4) + berg(690, 150, '#5d70b8', 6);
    const licht = (x, y, f) => `<circle cx="${x | 0}" cy="${y | 0}" r="9" fill="${f}" opacity=".25"/><circle cx="${x | 0}" cy="${y | 0}" r="3.4" fill="${f}"/>`;
    const tanne = (x, y, h, bunt) => { let t = `<rect x="${x - 6}" y="${y - 14}" width="12" height="18" fill="#4b3226"/>`; for (let i = 0; i < 3; i++) { const w = h * (.46 - i * .1), o = y - 12 - i * h * .27; t += `<path d="M${x - w} ${o}L${x} ${o - h * .44}L${x + w} ${o}Q${x} ${o + 14} ${x - w} ${o}z" fill="${['#164f3c', '#1d6a4d', '#27805d'][i]}"/><path d="M${x - w} ${o}Q${x - w * .5} ${o - 12} ${x - w * .15} ${o + 5}T${x + w} ${o}" stroke="#f5f9ff" stroke-width="7" fill="none" stroke-linecap="round"/>`; if (bunt) for (let j = 0; j < 4; j++) t += licht(x - w * .7 + w * 1.4 * j / 3, o - 14 - (j % 3) * 9, FARBEN[(i + j) % 6]); } return t + (bunt ? `<text x="${x}" y="${y - h * .98}" font-size="${h * .16}" text-anchor="middle">⭐</text>` : ''); };
    const haus = (x, w, h, f) => { const y = 800; let t = `<path d="M${x} ${y}V${y - h}L${x + w / 2} ${y - h - w * .5}L${x + w} ${y - h}V${y}z" fill="${f}"/><path d="M${x - 8} ${y - h + 6}L${x + w / 2} ${y - h - w * .54}L${x + w + 8} ${y - h + 6}" stroke="#f5f9ff" stroke-width="13" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`; for (let i = 0; i < h / 48 - 1; i++) for (let j = 0; j < 2; j++) t += `<rect x="${x + w * (.2 + j * .38)}" y="${y - h + 18 + i * 46}" width="${w * .22}" height="28" rx="3" fill="${r() < .75 ? '#ffd983' : '#2a2f63'}"/>`; return t; };
    if (ort === 'promenade') {
      const f = ['#7a3140', '#3d4a8c', '#8a5a3c', '#2f5f63', '#6b3f74']; for (let i = 0; i < 7; i++) s += haus(-20 + i * 120, 104, 130 + r() * 90, f[(i + k) % 5]);
      for (let g = 0; g < 2; g++) { const y = 480 + g * 80; s += `<path d="M0 ${y}Q200 ${y + 80} 400 ${y}T800 ${y}" stroke="#101a4c" stroke-width="3" fill="none"/>`; for (let i = 0; i <= 26; i++) { const x = i * 31, u = (x % 400) / 400; s += licht(x, y + (x < 400 ? 1 : -1) * 160 * u * (1 - u) + 6, FARBEN[i % 7]); } }
    } else if (ort === 'schloss') {
      const e = ['#a9d4ff', '#c9b6ff', '#a5efe6', '#ffc6e2', '#bfe6ff', '#ffd3a8'][k % 6], turm = (x, w, h) => `<path d="M${x} 830V${830 - h}h${w}V830z" fill="${e}" opacity=".88"/><path d="M${x} 830V${830 - h}h${w * .35}V830z" fill="#fff" opacity=".3"/><path d="M${x - 12} ${830 - h}L${x + w / 2} ${830 - h - w * 1.4}L${x + w + 12} ${830 - h}z" fill="#4a5fc0"/><path d="M${x + w / 2} ${830 - h - w * 1.4}L${x + w * .2} ${830 - h - 20}" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="${x + w * .34}" y="${830 - h + 40}" width="${w * .32}" height="46" rx="${w * .16}" fill="#ffd983"/>`;
      s += turm(80, 90, 260) + turm(630, 90, 290) + turm(190, 110, 370) + turm(500, 110, 340) + turm(320, 160, 440) + `<path d="M350 830V740a50 50 0 0 1 100 0V830z" fill="#1b2560"/>`;
      for (let i = 0; i < 20; i++) s += `<path d="M${i * 42} 560l9 ${20 + r() * 40}l9-${20 + r() * 20}z" fill="#fff" opacity=".0"/>`;
    } else {
      s += `<path d="M420 640Q250 700 460 760T330 1000H640Q520 860 640 780T470 640z" fill="#dfe9ff"/><path d="M440 650Q330 700 520 765T470 1000" stroke="#a9bde8" stroke-width="5" stroke-dasharray="20 16" fill="none"/>`;
      for (let i = 0; i < 12; i++) { const x = r() * W; if (Math.abs(x - 460) > 120) s += tanne(x, 740 + r() * 60, 90 + r() * 70, false); }
    }
    s += `<path d="M0 800Q200 750 420 800T800 780V1000H0z" fill="#eaf1ff"/><path d="M0 860Q240 810 470 865T800 845V1000H0z" fill="#fff"/>`;
    s += tanne(60, 900, 210, true) + tanne(745, 890, 230, true) + (ort === 'promenade' ? tanne(640, 930, 130, false) : tanne(170, 930, 120, false));
    s += `<g transform="translate(${ort === 'schloss' ? 610 : 200} 905)"><circle r="34" cy="0" fill="#fff" stroke="#d3def6" stroke-width="3"/><circle r="24" cy="-48" fill="#fff" stroke="#d3def6" stroke-width="3"/><circle cx="-8" cy="-53" r="3"/><circle cx="8" cy="-53" r="3"/><path d="M0-48l20 5l-20 4z" fill="#f08327"/><path d="M-22-30Q0-18 22-30" stroke="#d8232f" stroke-width="9" fill="none"/><rect x="-18" y="-84" width="36" height="20" rx="3" fill="#23233a"/><rect x="-27" y="-68" width="54" height="6" rx="3" fill="#23233a"/></g>`;
    $('#szene').innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="h" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset=".72" stop-color="${c}"/></linearGradient><filter id="w"><feGaussianBlur stdDeviation="16"/></filter></defs><rect width="${W}" height="${H}" fill="url(#h)"/>${s}</svg>`;
  }
  function flocken() {
    const c = $('#flocken'), x = c.getContext('2d'); let B, H; const mass = () => { B = c.width = innerWidth; H = c.height = innerHeight; }; mass(); addEventListener('resize', mass);
    const f = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.6, v: .0005 + Math.random() * .0012, p: Math.random() * 6 }));
    (function mal() { x.clearRect(0, 0, B, H); x.fillStyle = 'rgba(255,255,255,.8)'; f.forEach((q) => { q.y += q.v; q.p += .01; if (q.y > 1.02) { q.y = -.02; q.x = Math.random(); } x.beginPath(); x.arc((q.x + Math.sin(q.p) * .012) * B, q.y * H, q.r, 0, 7); x.fill(); }); if (!ruhig) requestAnimationFrame(mal); })();
  }
  function bogen(t, u) {
    let l = ''; for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2, x = 230 + 193 * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .55), y = 84 + 49 * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .55); l += `<circle class="lampe" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#ffe7a8"/>`; }
    return `<svg viewBox="0 0 460 178" role="img" aria-label="${t}"><path d="M14 178V120Q30 8 230 8T446 120V178" stroke="#4b66d8" stroke-width="9" fill="none"/><path d="M34 178V124Q50 26 230 26T426 124V178" stroke="#33489f" stroke-width="5" fill="none"/><path d="M22 150q14-14 0-28M438 150q-14-14 0-28" stroke="#4b66d8" stroke-width="5" fill="none"/><rect x="30" y="29" width="400" height="110" rx="55" fill="#14247a"/><rect x="36" y="35" width="388" height="98" rx="49" fill="#2036a6" stroke="#ffd983" stroke-width="3"/><g>${l}</g><text x="230" y="${u ? 88 : 98}" text-anchor="middle" font-size="${Math.min(44, 620 / t.length)}">${t}</text><text x="230" y="114" text-anchor="middle" font-size="17" style="font-family:Nunito,sans-serif;font-weight:800;fill:#ffd983">${u}</text></svg>`;
  }

  /* ---- Fotos ---- */
  const fotos = () => { const w = FAM.winter(), a = FAM.album(); return [...w, ...a]; };
  const pola = (f, cls = '') => f ? `<div class="pola ${cls}"><img src="${f.src}" alt=""><i>${f.text}</i></div>` : '';
  const kapFoto = (k) => { const f = fotos(); return f.length ? f[(k + K.akt * 3) % Math.min(f.length, 8)] : null; };

  /* ---- Seiten ---- */
  const zeig = (id) => document.querySelectorAll('.seite').forEach((s) => s.classList.toggle('an', s.id === id));
  function titel() {
    aufraeumen(); szene(K.ort, 0); zeig('titel'); const f = fotos()[K.akt - 1], neu = save.frei === 1 && !save.sterne[0];
    $('#titel').innerHTML = `<div class="bogen">${bogen(K.titel, K.unter)}</div>${pola(f, 'titelbild') || `<div class="reihe">${['olivia', 'ava', 'elmo', 'wolfgang'].map((w) => FAM.face(w, 74)).join('')}</div>`}<p class="vorwort">${save.frei > N ? 'Alle vierzig Level geschafft! Du darfst jedes noch einmal spielen.' : save.ende ? K.neues : K.vorwort}</p>
      <button class="knopf" id="los"><span>${neu ? 'Geschichte beginnen' : 'Weiterspielen'}</span></button><div class="reihe"><button class="leise" id="ton"></button>${FAM.hasEnc() && !FAM.has() ? '<button class="leise" id="fo">Fotos freischalten</button>' : ''}<a class="leise" href="index.html#spiele" style="text-decoration:none">Alle Spiele</a></div>${neu ? '' : '<button class="leise" id="neu" style="opacity:.8;font-size:13px">Von vorn beginnen</button>'}`;
    const tk = $('#ton'), t = () => { tk.textContent = stumm() ? 'Ton ist aus' : 'Ton ist an'; }; t();
    tk.onclick = () => { try { localStorage.setItem('olivia_klang_aus', stumm() ? '0' : '1'); } catch (e) {} t(); T.tipp(); };
    if ($('#fo')) $('#fo').onclick = () => FAM.askPassword(() => titel());
    $('#los').onclick = () => { T.gut(); if (!save.gesehen.start) rede(K.start, () => { save.gesehen.start = 1; sichern(); karte(); }); else karte(); };
    if ($('#neu')) $('#neu').onclick = () => fenster(`<h2>Wirklich von vorn?</h2><p>Du bist bei Level ${Math.min(N, save.frei)}. Dein jetziger Stand wird vorher gesichert.</p><button class="knopf" data-a="0"><span>Weiterspielen</span></button><div class="reihe"><button class="leise" data-a="1">Von vorn beginnen</button>${lies(K.key + '_sicherung') ? '<button class="leise" data-a="2">Gesicherten Stand holen</button>' : ''}</div>`, [() => {}, () => { localStorage.setItem(K.key + '_sicherung', JSON.stringify(save)); save = leer(); sichern(); titel(); }, () => { const alt = lies(K.key + '_sicherung'); localStorage.setItem(K.key + '_sicherung', JSON.stringify(save)); save = alt; sichern(); titel(); }]);
  }
  function karte() {
    aufraeumen(); const kj = Math.min(K.kapitel.length - 1, Math.floor((save.frei - 1) / 5)); szene(K.ort, kj); zeig('karte');
    $('#karte').innerHTML = `<div class="kopf"><button class="leise" id="zur">Zurück</button><h2>${K.titel}</h2><span class="leise" style="box-shadow:none;white-space:nowrap">⭐ ${Object.values(save.sterne).reduce((a, b) => a + b, 0)}</span></div><div class="ringel" title="Fortschritt"><i style="width:${Math.max(5, (save.frei - 1) / N * 100)}%"></i></div>` +
      K.kapitel.map((k, j) => { const zu = j > kj, fertig = save.frei > (j + 1) * 5; return `<section class="kap ${zu ? 'zu' : ''}" ${j === kj ? 'id="hier"' : ''}><div class="oben"><div class="${fertig ? '' : 'frost'}">${FAM.face(k.wer, 58)}</div><div><h3>${k.n}${j > 5 && !fertig ? ' <em style="font:800 12px Nunito,sans-serif;background:#e5394b;color:#fff;border-radius:10px;padding:2px 8px">Neu</em>' : ''}</h3><p>${fertig ? k.fertig : k.d}</p></div></div><div class="stufen">${[0, 1, 2, 3, 4].map((q) => { const i = j * 5 + q, st = save.sterne[i] || 0; return `<button class="stufe ${q === 4 ? 'boss' : ''} ${i + 1 === save.frei ? 'jetzt' : ''}" data-l="${i}" ${i + 1 > save.frei ? 'disabled' : ''} aria-label="Level ${i + 1}">${q === 4 ? '🐺' : i + 1}<small>${st ? '★'.repeat(st) : '&nbsp;'}</small></button>`; }).join('')}</div></section>`; }).join('') +
      (kapFoto(0) && save.frei > 5 ? `<h2 style="color:#fff;font-family:'Berkshire Swash';font-weight:400;margin:4px">Befreite Erinnerungen</h2><div class="fotoreihe">${K.kapitel.map((_, j) => save.frei > (j + 1) * 5 ? pola(kapFoto(j)) : '').join('')}</div>` : '') + (save.ende ? '<button class="knopf" id="nochmal"><span>Das Ende noch einmal ansehen</span></button>' : '') + (save.frei > N ? '<button class="knopf" id="nochmal2"><span>Das zweite Ende ansehen</span></button>' : '');
    $('#zur').onclick = titel; if ($('#nochmal')) $('#nochmal').onclick = () => rede(K.finale, () => finale()); if ($('#nochmal2')) $('#nochmal2').onclick = () => rede(K.finale2, () => finale(1));
    document.querySelectorAll('.stufe').forEach((b) => { b.onclick = () => { T.tipp(); versuche = 0; level(+b.dataset.l); }; });
    $('#hier') && $('#hier').scrollIntoView({ block: 'center' });
  }
  function rede(zeilen, fertig) {
    let i = 0; const el = $('#rede');
    const weiter = () => {
      if (i >= zeilen.length) { el.classList.remove('an'); el.onclick = null; return fertig && fertig(); }
      const [w, t, z] = zeilen[i++]; T.tipp();
      el.innerHTML = w === 'bild' ? `<div class="blase"><div class="bild">${t}<span class="mehr">Weiter tippen</span></div></div>` : `<div class="blase"><div class="${z ? 'zauber' : ''}">${FAM.face(w, 70)}</div><div style="flex:1"><h4>${w === 'olivia' ? 'Pandolivia' : FAM.CH[w].n}${z ? ' (verzaubert)' : ''}</h4><p>${t}</p><span class="mehr">Weiter tippen</span></div></div>`;
    };
    el.classList.add('an'); el.onclick = weiter; weiter();
  }
  function fenster(html, akt) { const f = $('#fenster'); f.innerHTML = `<div class="fenster">${html}</div>`; f.classList.add('an'); f.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { T.tipp(); f.classList.remove('an'); akt[+b.dataset.a](); }; }); }
  const konfetti = () => { if (!ruhig) for (let i = 0; i < 60; i++) { const k = document.createElement('i'); k.className = 'konfetti'; k.style.cssText = `left:${Math.random() * 100}vw;background:${FARBEN[i % 8]};animation-duration:${2 + Math.random() * 2}s;animation-delay:${Math.random() * .6}s`; document.body.append(k); setTimeout(() => k.remove(), 5000); } };
  let tippT; const tipp = (t, ms = 2600) => { const e = $('#tipp'); e.textContent = t; e.classList.add('an'); clearTimeout(tippT); tippT = setTimeout(() => e.classList.remove('an'), ms); };

  /* ---- Level ---- */
  function aufraeumen() { lauf++; if (spiel && spiel.ende) spiel.ende(); spiel = null; $('#fenster').classList.remove('an'); }
  function level(i) {
    const k = Math.floor(i / 5), intro = K.kapitel[k].intro;
    if (i % 5 === 0 && !save.gesehen['k' + k]) return rede(intro, () => { save.gesehen['k' + k] = 1; sichern(); level(i); });
    if (i % 5 === 4 && !save.gesehen['b' + k]) return rede(K.boss[k], () => { save.gesehen['b' + k] = 1; sichern(); level(i); });
    aufraeumen(); lv = i; hilfen = 0; szene(K.ort, k); zeig('spiel'); const meins = lauf;
    $('#spiel').innerHTML = `<div class="leiste"><button class="rund" id="raus" aria-label="Zur Karte">✕</button><b>${i % 5 === 4 ? 'Wolfgangs Rätsel' : 'Level ' + (i + 1)}<small id="info"></small></b><button class="rund" id="neu2" aria-label="Neu starten">↻</button><button class="rund" id="hElmo" aria-label="Elmo hilft">🐶<em></em></button><button class="rund" id="hAva" aria-label="Ava hilft">🥋<em></em></button></div><div id="tipp" role="status"></div><div id="buehne"></div>`;
    const knopf = () => { for (const [id, n] of [['hElmo', 'elmo'], ['hAva', 'ava']]) { $('#' + id + ' em').textContent = save[n]; $('#' + id).disabled = !save[n]; } }; knopf();
    const noch = (f) => (...a) => { if (meins === lauf) return f(...a); };
    const api = {
      farben: FARBEN, panda, T, tipp: noch(tipp), ruhig, lebt: () => meins === lauf, info: noch((t) => { $('#info').textContent = t; }), foto: () => { const f = fotos(); return f.length ? f[(i + K.akt) % f.length] : null; }, wer: K.kapitel[k].wer,
      sieg: noch(() => setTimeout(noch(sieg), 500)), verloren: noch((t) => setTimeout(noch(() => verloren(t)), 450)),
    };
    const hilf = (n, f) => () => { if (save[n] > 0 && spiel && spiel[f]()) { save[n]--; hilfen++; sichern(); knopf(); T.gut(); } };
    $('#hElmo').onclick = hilf('elmo', 'elmo'); $('#hAva').onclick = hilf('ava', 'ava');
    $('#raus').onclick = karte; $('#neu2').onclick = () => { versuche++; level(i); };
    spiel = K.spiel($('#buehne'), i, api); if (i === 0) tipp(K.hilfe, 6500); else if (i >= 30 && K.profi && !save.gesehen['p' + (i > 34)]) { save.gesehen['p' + (i > 34)] = 1; sichern(); tipp(K.profi[i > 34 ? 1 : 0], 6500); } else if (i === 1) tipp(`🐶 ${K.elmo}  🥋 ${K.ava}`, 6500);
    WINTER.spiel = spiel;
  }
  function sieg() {
    const st = Math.max(1, 3 - hilfen - (versuche > 1 ? 1 : 0)), i = lv, k = Math.floor(i / 5), erst = save.frei === i + 1; versuche = 0;
    save.sterne[i] = Math.max(st, save.sterne[i] || 0); const kapEnde = i % 5 === 4 && erst;
    if (erst) save.frei = i + 2; if (kapEnde) { save.elmo++; save.ava++; } sichern(); T.sieg(); konfetti();
    const weiter = () => { if (i === 29 && (erst || !save.ende)) { save.ende = true; sichern(); return rede(K.finale, () => finale()); } if (i + 1 >= N) return erst ? rede(K.finale2, () => finale(1)) : karte(); level(i + 1); };
    const f = kapEnde ? kapFoto(k) : null;
    const zeig2 = () => fenster(`<h2>${kapEnde ? 'Kapitel geschafft!' : ['Geschafft!', 'Wunderbar!', 'Pandastark!', 'Klasse gemacht!'][i % 4]}</h2><div class="sterne">${'★'.repeat(st)}<s>${'★'.repeat(3 - st)}</s></div>${f ? pola(f) : ''}<p>${kapEnde ? 'Elmo und Ava helfen dir je einmal mehr.' : 'Wolfgang grummelt schon.'}</p><button class="knopf" data-a="0"><span>Weiter</span></button><div class="reihe"><button class="leise" data-a="1">Zur Karte</button></div>`, [weiter, karte]);
    if (kapEnde) rede(K.kapitel[k].ende, zeig2); else zeig2();
  }
  function verloren(t) {
    T.verloren(); versuche++; const kann = (n) => save[n] > 0;
    fenster(`<div style="display:flex;justify-content:center">${FAM.face('wolfgang', 84)}</div><h2>„Muahaha!“</h2><p>${t}</p><button class="knopf" data-a="0"><span>Noch einmal</span></button><div class="reihe">${kann('elmo') ? `<button class="leise" data-a="1">🐶 Elmo rettet dich (${save.elmo})</button>` : ''}<button class="leise" data-a="2">Zur Karte</button></div>`, [() => level(lv), () => { if (spiel.elmo(true)) { save.elmo--; hilfen++; sichern(); $('#hElmo em').textContent = save.elmo; T.gut(); } else level(lv); }, karte]);
  }
  function finale(zwei) { konfetti(); fenster(`<h2>${zwei ? K.ende2[0] : K.endeTitel}</h2>${zwei && K.akt === 3 && !ruhig ? '<video src="bilder/film3d/schlitten.mp4" autoplay muted playsinline loop style="display:block;width:min(100%,260px);aspect-ratio:3/4;object-fit:cover;margin:8px auto;border-radius:18px;box-shadow:0 8px 20px rgba(0,0,0,.3)"></video>' : pola(fotos()[K.akt === 3 ? 2 : K.akt]) || '<div class="sterne">🐼💖🐼</div>'}<p>${zwei ? K.ende2[1] : K.endeText}</p>${zwei ? '' : '<p>Und danach warten <b>zehn neue Level</b> für Profis auf der Karte!</p>'}${!zwei && K.weiter ? `<a class="knopf" style="display:inline-block;text-decoration:none" href="${K.weiter[0]}"><span>${K.weiter[1]}</span></a>` : ''}<div class="reihe"><button class="leise" data-a="0">Zur Karte</button></div>`, [karte]); }

  async function start(k) {
    K = k; save = Object.assign(leer(), lies(K.key) || {}); document.title = K.titel;
    document.body.insertAdjacentHTML('afterbegin', '<div id="szene"></div><canvas id="flocken"></canvas><main id="titel" class="seite"></main><main id="karte" class="seite"></main><main id="spiel" class="seite"></main><div id="rede" class="decke"></div><div id="fenster" class="decke"></div>');
    await FAM.init(); flocken(); titel(); FAM.autoAsk(() => titel());
  }
  return { start, FARBEN, panda, T, ruhig, _level: (i) => { versuche = 0; level(i); }, _stand: () => save };
})();
