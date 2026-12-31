// Rahmen für die drei Winterferien-Spiele: Titel, Etappen, Level, Film, Spielstand. Aufruf: FEIER.start('spa' | 'haus' | 'ava' | 'pflege')
window.FEIER = (() => {
  'use strict';
  const $ = (q, w) => (w || document).querySelector(q), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, B = (n) => `bilder/${n}.webp`;
  let X, KEY, N, LV, ART, save, spiel = null, lauf = 0, jetzt = 0, hilfen = 0, SP;
  const HELFER = { elmo: 1, ava: 1 };

  /* ---- Spielstand: vor jedem Zurücksetzen wird gesichert ---- */
  const lies = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const leer = () => ({ sterne: [], elmo: 3, ava: 3, gesehen: {}, ende: false });
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const ab = (o) => X.orte.slice(0, o).reduce((a, q) => a + q.level.length, 0), ortVon = (i) => X.orte.findIndex((o, k) => i < ab(k) + o.level.length);

  /* ---- Töne (gleicher Aus-Schalter wie die Startseite) ---- */
  let ac = null; const stumm = () => { try { return localStorage.getItem('olivia_klang_aus') === '1'; } catch (e) { return false; } };
  function ton(f, d = .12, t = 0, typ = 'sine', l = .09, f2) { if (stumm()) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = typ; o.frequency.setValueAtTime(f, z); if (f2) o.frequency.exponentialRampToValueAtTime(f2, z + d); g.gain.setValueAtTime(.0001, z); g.gain.exponentialRampToValueAtTime(l, z + .012); g.gain.exponentialRampToValueAtTime(.0001, z + d); o.connect(g); g.connect(ac.destination); o.start(z); o.stop(z + d + .02); } catch (e) {} }
  const T = { tipp: () => ton(620, .08), nein: () => { ton(190, .12, 0, 'triangle'); ton(150, .15, .08, 'triangle'); }, plopp: (n = 1) => ton(560 + n * 110, .09, 0, 'sine', .06), wumm: () => { ton(180, .25, 0, 'triangle', .13, 70); ton(900, .15, .02, 'sine', .05, 1500); }, aua: () => ton(320, .3, 0, 'triangle', .1, 120), flieg: () => ton(220, .3, 0, 'triangle', .06, 640), gut: () => [784, 988, 1319].forEach((f, i) => ton(f, .22, i * .07)), sieg: () => [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, .4, i * .11, 'triangle')), verloren: () => [440, 370, 294].forEach((f, i) => ton(f, .3, i * .16, 'triangle')) };

  /* ---- Bausteine ---- */
  const kopfbild = (w) => w.startsWith('b_') ? `<img class="ganz" src="${B((X.bossordner || 'spa') + '/' + w)}" alt="">` : w === 'oma' ? `<img class="ganz" src="${B('oma/oma')}" alt="">` : `<img src="${B('figuren/' + w)}" alt="">`;
  const VORAB = { spa: ['t0', 't1', 't2', 't3', 't4', 't5', 's_flieger', 's_paket', 's_globus', 'b_kiste', 'b_kiste2', 'b_wolke', 'b_schaum', 'b_ofen', 'b_ente', 'b_walross', 'b_koi', 'b_eis'], pflege: ['mum', 'mum_stress', 'ava_kopf', 'tee', 'zitrone', 'herz', 'teddy', 'buch', 'decke', 'honig', 'taschentuch', 'suppe', 'waermflasche', 'schal', 'kissen', 'b_schnupfi'], haus: ['mum', 'mum_stress', 'i_kekse', 'i_kakao', 'i_geschenk', 'i_kugel', 'i_decke', 'i_fern', 'i_socke'], oma: ['ava_sprung', 'ava_auto_oben', 'auto_oben', 'h_huetchen', 'h_stein', 'h_pfuetze', 'h_maulwurf', 'k_nudeln', 'k_tomate', 'k_topf', 'k_kaese', 'k_loeffel', 'k_kohl', 'm_kugel', 'm_stern', 'm_schleife', 'm_kerze', 'm_glocke', 'm_zucker', 'm_engel', 'm_panda', 'm_schlitten', 'm_muetze', 'm_schneemann', 'm_stiefel', 'schlitten_oben', 'h_haufen', 'h_igel', 'h_tanne', 'h_schneemann'] };
  const vorladen = (o) => setTimeout(() => VORAB[o].forEach((n) => { new Image().src = B(o + '/' + n); }), 600);
  const zeig = (id) => document.querySelectorAll('.seite').forEach((s) => s.classList.toggle('an', s.id === id));
  const grund = (n, matt) => { $('#bg').style.backgroundImage = `url(${B(n)})`; $('#bg').classList.toggle('matt', !!matt); };
  const sterne = (n) => `<div class="sterne">${[1, 2, 3].map((k) => `<img src="${B('weltreise/stern')}" alt="" class="${k > n ? 'leer' : ''}">`).join('')}</div>`;
  function rede(zeilen, danach) { if (!zeilen || !zeilen.length) return danach && danach(); let i = 0; const el = $('#rede'); const weiter = () => { if (i >= zeilen.length) { el.classList.remove('an'); el.onclick = null; return danach && danach(); } const [w, t] = zeilen[i++]; T.tipp(); el.innerHTML = `<div class="blase">${kopfbild(w)}<div style="flex:1"><h4>${FEIERTEXT.figur[w]}</h4><p>${t}</p><span class="mehr">Weiter tippen</span></div></div>`; }; el.classList.add('an'); el.onclick = weiter; weiter(); }
  function fenster(html, akt) { const f = $('#fenster'); f.innerHTML = `<div class="fenster">${html}</div>`; f.classList.add('an'); f.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { T.tipp(); f.classList.remove('an'); const a = akt[+b.dataset.a]; a && a(); }; }); }
  const konfetti = () => { if (!ruhig) for (let i = 0; i < 60; i++) { const k = document.createElement('i'); k.className = 'konfetti'; k.style.cssText = `left:${Math.random() * 100}vw;background:${['#ff5f4f', '#ffc933', '#119fb4', '#35a566', '#8b57d1', '#f27fb4'][i % 6]};animation-duration:${2 + Math.random() * 2}s;animation-delay:${Math.random() * .6}s`; document.body.append(k); setTimeout(() => k.remove(), 5000); } };
  let tippT; const tipp = (t, ms = 2600) => { const e = $('#tipp'); if (!e) return; e.textContent = t; e.classList.add('an'); clearTimeout(tippT); tippT = setTimeout(() => e.classList.remove('an'), ms); };
  function aufraeumen() { lauf++; if (spiel && spiel.ende) spiel.ende(); spiel = null; $('#fenster').classList.remove('an'); $('#rede').classList.remove('an'); $('#spiel').innerHTML = ''; }
  // Familienfotos (nur mit Familien-Passwort): je geschaffter Aufgabe eines
  const fotos = () => window.FAM && FAM.weihnacht ? FAM.weihnacht() : [], foto = (i) => X.fotos ? fotos()[X.fotos[i]] : null;
  const pola = (f) => f ? `<figure class="pola"><img src="${f.src}" alt=""><figcaption>${f.text}</figcaption></figure>` : '';

  /* ---- Film: gemalte Szenen mit Bewegung, jederzeit überspringbar ---- */
  const WEG = { steg: [['-70vw,0', 0], ['12vw,0', .35], ['18vw,0', .7], ['110vw,0', 1]], links: [['-60vw,0', 0], ['2vw,0', .3], ['4vw,0', 1]], rechts: [['110vw,0', 0], ['46vw,0', .35], ['44vw,0', 1]], raus1: [['4vw,0', 0], ['4vw,0', .25], ['-70vw,0', .6], ['-70vw,0', 1]], raus2: [['36vw,0', 0], ['36vw,0', .4], ['-70vw,0', .8], ['-70vw,0', 1]], raus3: [['66vw,0', 0], ['20vw,0', .45], ['60vw,0', .65], ['-70vw,0', 1]], huepf: [['-50vw,0', 0], ['0vw,-22vh', .2], ['20vw,0', .4], ['38vw,-26vh', .62], ['62vw,0', .8], ['110vw,-10vh', 1]], fahr: [['28vw,50vh', 0], ['24vw,10vh', .4], ['34vw,-10vh', .7], ['28vw,-80vh', 1]] };
  // Filme hängen an ihrer Etappe (orte[k].kino). So bleibt der erste Film an seiner Stelle, wenn neue Level dahinter kommen.
  const filme = () => X.orte.filter((o) => o.kino).map((o) => o.kino), gesehen = () => X.orte.filter((o, k) => o.kino && save.sterne.length >= ab(k) + o.level.length).map((o) => o.kino);
  const kinoknopf = (cls) => gesehen().map((z, i) => `<button class="${cls}" data-kino="${i}">${i ? 'Zweiten Film' : 'Film'} ansehen</button>`).join(''), kinoan = () => document.querySelectorAll('[data-kino]').forEach((b) => { b.onclick = () => film(null, gesehen()[+b.dataset.kino]); });
  function film(danach, X = filme()[0]) { // X = { film, ende }; ohne Angabe läuft der erste Film
    const f = $('#film'); let i = 0, uhr, zu = false; f.innerHTML = '<div class="halter"></div><div class="text" role="status"></div><button class="leise aus">Überspringen</button>'; f.classList.add('an'); X.film.forEach((z) => { new Image().src = B(z.b); });
    const ende = () => { if (zu) return; zu = true; clearTimeout(uhr); f.classList.remove('an'); f.innerHTML = ''; danach && danach(); };
    const naechste = () => {
      if (i >= X.film.length) return ende(); const z = X.film[i++], s = document.createElement('div'); s.className = 'sz'; const quer = z.b.includes('/szene_'); s.classList.toggle('quer', quer); s.innerHTML = `${quer ? `<div class="unscharf" style="background-image:url(${B(z.b)})"></div>` : ''}<div class="kamera" style="background-image:url(${B(z.b)})">${z.v && !ruhig ? `<video src="bilder/film3d/${z.v}.mp4" muted playsinline autoplay loop style="width:100%;height:100%;object-fit:cover"></video>` : ''}</div>`;
      if (!ruhig) $('.kamera', s).animate(z.nah ? [{ transform: 'scale(1)' }, { transform: 'scale(1.32) translateY(-3%)' }] : i % 2 ? [{ transform: 'scale(1.16) translateX(-3%)' }, { transform: 'scale(1.04) translateX(2%)' }] : [{ transform: 'scale(1.03)' }, { transform: 'scale(1.17) translateY(2%)' }], { duration: z.d + 700, fill: 'both', easing: 'ease-in-out' });
      (z.f || []).forEach(([n, w]) => { const m = new Image(); m.src = B(n); m.alt = ''; m.className = 'held ' + (n.startsWith('figuren') ? 'rund2' : '') + ' ' + w; s.append(m); const a = m.animate(WEG[w].map(([p, o]) => ({ transform: `translate(${p})`, offset: o })), { duration: z.d, fill: 'both', easing: 'ease-in-out' }); if (ruhig) { a.pause(); a.currentTime = z.d * .4; } });
      if (!ruhig) for (let k = 0; k < 12; k++) { const e = document.createElement('span'); e.className = 'schweb'; e.textContent = z.e[k % z.e.length]; e.style.cssText = `left:${4 + Math.random() * 88}%;font-size:${20 + Math.random() * 26}px;animation-delay:${Math.random() * z.d / 1400}s;animation-duration:${2.6 + Math.random() * 2}s`; s.append(e); }
      $('.halter', f).append(s); setTimeout(() => { const alt = f.querySelectorAll('.sz'); if (alt.length > 1) alt[0].remove(); }, 650); $('.text', f).textContent = z.t; [523, 659, 784].forEach((q, k) => ton(q * (1 + (i % 3) * .125), .5, k * .16, 'sine', .05)); uhr = setTimeout(naechste, z.d);
    };
    $('.aus', f).onclick = ende; naechste();
  }

  /* ---- Titel ---- */
  function titel() {
    aufraeumen(); grund(X.titelbild); zeig('titel'); const neu = !save.gesehen.start, sich = lies(KEY + '_sicherung');
    $('#titel').innerHTML = `<h1 class="logo" style="font-size:min(64px,${Math.min(14, 152 / Math.max(X.logo[0].length, X.logo[1].length)).toFixed(1)}vw)">${X.logo[0]}<span>${X.logo[1]}</span></h1><div class="truppe">${X.titelfiguren.map((n) => `<img src="${B(n)}" alt="" class="${n.startsWith('figuren') ? 'kopfi' : ''}">`).join('')}</div><div class="unten"><p>${neu ? X.willkommen : save.sterne.length >= N ? X.fertig : save.ende ? X.neues : X.zurueck}</p><button class="knopf" id="los">${neu ? 'Los geht’s' : 'Weiterspielen'}</button><div class="reihe">${kinoknopf('leise')}<button class="leise" id="ton"></button><a class="leise" href="index.html#spiele">Alle Spiele</a></div>${neu ? (sich ? '<button class="leise klein" id="hol">Gesicherten Stand holen</button>' : '') : '<button class="leise klein" id="neu">Von vorn beginnen</button>'}</div>`;
    const tk = $('#ton'), t = () => { tk.textContent = stumm() ? 'Ton ist aus' : 'Ton ist an'; }; t(); tk.onclick = () => { try { localStorage.setItem('olivia_klang_aus', stumm() ? '0' : '1'); } catch (e) {} t(); T.tipp(); };
    kinoan();
    $('#los').onclick = () => { T.gut(); if (!neu) return karte(); rede(X.start, () => { save.gesehen.start = 1; sichern(); karte(); }); };
    const holen = () => { const alt = lies(KEY + '_sicherung'); localStorage.setItem(KEY + '_sicherung', JSON.stringify(save)); save = Object.assign(leer(), alt); sichern(); titel(); };
    if ($('#hol')) $('#hol').onclick = holen;
    if ($('#neu')) $('#neu').onclick = () => fenster(`<h2>Wirklich von vorn?</h2><p>Dein jetziger Stand mit ${save.sterne.length} geschafften Leveln wird vorher gesichert.</p><button class="knopf" data-a="0">Weiterspielen</button><div class="reihe"><button class="leise" data-a="1">Von vorn beginnen</button>${sich ? '<button class="leise" data-a="2">Gesicherten Stand holen</button>' : ''}</div>`, [null, () => { localStorage.setItem(KEY + '_sicherung', JSON.stringify(save)); save = leer(); sichern(); titel(); }, holen]);
  }

  /* ---- Etappen ---- */
  function karte() {
    aufraeumen(); const dran = Math.min(save.sterne.length, N - 1), summe = save.sterne.reduce((a, b) => a + b, 0), al = X.fotos ? fotos() : []; grund(X.orte[ortVon(dran)].bg, true); zeig('karte');
    $('#karte').innerHTML = `<div class="kopf"><button class="leise" id="zur">Zurück</button><h2>${X.logo[0].replace(/,$/, '')}</h2><span class="konto"><img src="${B('weltreise/stern')}" alt="Sterne">${summe}/${N * 3}</span></div><div class="etappen">${X.orte.map((o, k) => { const a = ab(k), zu = save.sterne.length < a; return `<section class="etappe ${zu ? 'zu' : ''}"><div class="schild" style="background-image:url(${B(o.bg)})"><h3>${o.n}</h3>${o.neu && save.sterne.length < a + o.level.length ? '<span class="neu">Neu</span>' : ''}</div><div class="liste">${o.level.map((n, j) => { const i = a + j, s = save.sterne[i]; return `<button class="stufe ${i === save.sterne.length ? 'jetzt' : ''}" data-l="${i}" ${i > save.sterne.length ? 'disabled' : ''}><b>${LV[i].boss ? '👑' : i + 1}</b><span>${n}</span><small>${s ? '★'.repeat(s) + '<i>' + '★'.repeat(3 - s) + '</i>' : i === save.sterne.length ? 'Los!' : '🔒'}</small></button>`; }).join('')}</div></section>`; }).join('')}${X.fotos ? `<section class="etappe"><div class="album"><h3>Avas Fotoalbum</h3>${al.length ? `<div class="polas">${X.fotos.map((f, i) => save.sterne[i] ? pola(al[f]) : '').join('') || '<p>Jede geschaffte Aufgabe klebt ein echtes Foto von den letzten Tagen ein.</p>'}</div>` : window.FAM && FAM.hasEnc() ? '<p>Mit dem Familien-Passwort erscheinen hier echte Fotos von den letzten Tagen.</p><button class="leise" id="pw">Passwort eingeben</button>' : ''}</div></section>` : ''}${kinoknopf('knopf')}</div>`;
    $('#zur').onclick = titel; kinoan(); if ($('#pw')) $('#pw').onclick = () => FAM.askPassword(karte);
    document.querySelectorAll('.stufe').forEach((b) => { b.onclick = () => { T.tipp(); level(+b.dataset.l); }; }); const j = $('.stufe.jetzt'); if (j) j.scrollIntoView({ block: 'center' });
  }

  /* ---- Level ---- */
  function level(i) {
    const L = LV[i]; if (!L) return karte(); const k = ortVon(i), o = X.orte[k], j = i - ab(k), g = save.gesehen, einmal = (id, z) => { if (g[id] || !z) return false; rede(z, () => { g[id] = 1; sichern(); level(i); }); return true; };
    if (j === 0 && einmal('i' + k, o.intro)) return; if (L.boss && einmal('b' + k, o.boss)) return;
    aufraeumen(); jetzt = i; hilfen = 0; const art = L.art || ART, match = art === 'match'; grund(L.bg ? 'oma/' + L.bg : o.bg, match); zeig('spiel'); const meins = lauf, noch = (f) => (...a) => { if (meins === lauf) return f(...a); };
    $('#spiel').className = 'seite an art-' + art; $('#spiel').innerHTML = `<div class="leiste"><button class="rund" id="raus" aria-label="Level verlassen">✕</button><div class="mitte"><span>${o.level[j]}</span><small id="info"></small></div><button class="rund" id="nochmal" aria-label="Neu starten">↻</button>${match ? `<button class="rund" id="h_elmo" aria-label="Martin hilft"><img src="${B('figuren/martin')}" alt=""><em></em></button><button class="rund" id="h_ava" aria-label="${X.tuch ? 'Die Kuscheldecke' : 'Das Handtuch'} hilft"><img src="${B(X.tuch || 'spa/t2')}" alt=""><em></em></button>` : ''}</div><div id="tipp" role="status"></div><div id="buehne"></div>`;
    const knopf = () => { if (match) for (const n in HELFER) { $('#h_' + n + ' em').textContent = save[n]; $('#h_' + n).disabled = !save[n]; } }; knopf(); const verbraucht = noch((n) => { save[n]--; hilfen++; sichern(); knopf(); T.gut(); });
    const api = { T, ruhig, saat: 1 + Math.floor(Math.random() * 1e6), lebt: () => meins === lauf, name: (n) => FEIERTEXT.figur[n], tipp: noch(tipp), verbraucht, scharf: noch((n) => { if (match) for (const q in HELFER) $('#h_' + q).classList.toggle('scharf', q === n); }), info: noch((h) => { const e = $('#info'); if (e.dataset.z !== h) { e.dataset.z = h; e.innerHTML = h; } }), sieg: noch((s) => setTimeout(noch(() => sieg(Math.max(1, s - (hilfen > 0 ? 1 : 0)))), 700)), verloren: noch((x, rettbar = true) => setTimeout(noch(() => verloren(x, rettbar)), 500)) };
    $('#raus').onclick = karte; $('#nochmal').onclick = () => level(i); if (match) for (const n in HELFER) $('#h_' + n).onclick = () => { if (save[n] > 0 && spiel) spiel[n](); };
    spiel = SP[art]($('#buehne'), L, api);
    const eis = L.kisten && L.kisten.join('').includes('e'), sa = L.hilfe ? L.hilfe : eis ? 'eis' : L.rueck ? 'rueck' : L.schnee ? 'schnee' : L.wagen === 'schlitten' ? 'schlitten' : art, h = ART === 'haus' ? X.hinweis[i] : X.hilfe[sa], hk = 'h' + (ART === 'haus' ? i : sa); if (h && !g[hk]) rede([['martin', h]], () => { g[hk] = 1; sichern(); });
  }
  function sieg(n) {
    const i = jetzt, k = ortVon(i), o = X.orte[k], erst = save.sterne[i] === undefined; save.sterne[i] = Math.max(save.sterne[i] || 0, n); const durch = erst && i === ab(k) + o.level.length - 1, letztes = i === N - 1, kino = i === ab(k) + o.level.length - 1 && o.kino; if (durch) { save.elmo += 2; save.ava += 2; } if (kino) save.ende = true; sichern(); T.sieg(); konfetti();
    const weiter = () => { if (kino) return rede(o.ende, () => film(() => finale(kino), kino)); if (durch) return rede(o.ende, karte); level(i + 1); };
    fenster(`<h2>${['Geschafft!', 'Richtig gut!', 'Pandastark!'][n - 1]}</h2>${sterne(n)}${pola(foto(i))}<p>${X.spass[(i + n) % X.spass.length]}</p><button class="knopf" data-a="0">${kino ? 'Zum Film' : 'Weiter'}</button><div class="reihe"><button class="leise" data-a="1">Zur Übersicht</button></div>`, [weiter, durch || kino ? weiter : karte]);
  }
  function verloren(x, rettbar) { T.verloren(); const i = jetzt, mt = (LV[i].art || ART) === 'match', r = rettbar && spiel && spiel.retten && (!mt || save.elmo > 0); fenster(`<img class="figur" src="${B(X.verloren)}" alt=""><h2>${X.verlorenTitel}</h2><p>${x}</p><button class="knopf" data-a="0">Noch einmal</button><div class="reihe">${r ? `<button class="leise" data-a="1">${mt && X.retteMatch || X.rette}${mt ? ` (${save.elmo})` : ''}</button>` : ''}<button class="leise" data-a="2">Zur Übersicht</button></div>`, [() => level(i), () => { hilfen++; if (mt) { save.elmo--; sichern(); $('#h_elmo em').textContent = save.elmo; $('#h_elmo').disabled = !save.elmo; } spiel.retten(); T.gut(); }, karte]); }
  function finale(X = filme()[0]) { konfetti(); setTimeout(konfetti, 1500); T.sieg(); karte(); const z = X.film[X.film.length - 1]; fenster(`<h2>${X.ende[0]}</h2><div class="post"><img src="${B(z.b)}" alt=""></div><p>${X.ende[1]}</p><button class="knopf" data-a="0">Schön!</button><div class="reihe"><button class="leise" data-a="1">Film noch einmal</button></div>`, [null, () => film(() => finale(X), X)]); }

  async function start(welches) {
    X = FEIERTEXT[welches]; X.orte[X.kinoNach].kino = { film: X.film, ende: X.ende }; if (X.film2) X.orte[X.orte.length - 1].kino = { film: X.film2, ende: X.ende2 }; KEY = X.key; ART = { spa: 'match', haus: 'haus', ava: '', pflege: '' }[welches]; LV = FEIERLOGIK[{ spa: 'SPA', haus: 'HAUS', ava: 'AVA', pflege: 'PFLEGE' }[welches]]; N = LV.length; if (welches === 'ava') X.fotos = [0, 3, 4, 5, 6, 2, 3, 4, 7, 6, 1];
    SP = Object.assign({}, FEIERSPIELE, window.REISESPIELE && { match: REISESPIELE.match }); document.documentElement.style.setProperty('--koralle2', X.farbe); save = Object.assign(leer(), lies(KEY) || {}); vorladen({ ava: 'oma' }[welches] || welches);
    if (window.FAM && X.fotos) { titel(); await FAM.init(); } titel();
  }
  return { start, level, karte, film, titel, finale, stand: () => save, get spiel() { return spiel; } };
})();
