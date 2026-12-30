// Rahmen der Panda-Weltreise: Titel, Film, Weltkarte, Reiseziele, Tickets, Spielstand.
(() => {
  'use strict';
  const { ORTE, PUNKTE } = REISE, TX = REISETEXT, SP = REISESPIELE, B = SP.B, KEY = 'pandaweltreise_v1';
  const $ = (q, w) => (w || document).querySelector(q), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FARBEN = ['#ff5f4f', '#ffc933', '#119fb4', '#35a566', '#8b57d1', '#f27fb4'];
  const NADEL = { heim: [30, 28], insel: [57, 55], asien: [81, 24], afrika: [49, 39], wolken: [35, 72], europa: [53, 13], nordamerika: [18, 13], suedamerika: [16, 46], australien: [83, 66], antarktis: [52, 88], ozean: [17, 85], mond: [81, 88] };
  let save, spiel = null, lauf = 0, versuche = 0, hilfen = 0, jetzt = null;

  /* ---- Spielstand: vor jedem Zurücksetzen wird gesichert ---- */
  const lies = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const leer = () => ({ punkte: 0, offen: ['heim'], sterne: {}, elmo: 3, ava: 3, gesehen: {}, ende: false });
  const sichern = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const ort = (id) => ORTE.find((o) => o.id === id), st = (id) => save.sterne[id] || [];
  const fertig = (id) => st(id).length >= ort(id).level.length;

  /* ---- Töne (gleicher Aus-Schalter wie die Startseite) ---- */
  let ac = null; const stumm = () => { try { return localStorage.getItem('olivia_klang_aus') === '1'; } catch (e) { return false; } };
  function ton(f, d = .12, t = 0, typ = 'sine', l = .09, f2) { if (stumm()) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = typ; o.frequency.setValueAtTime(f, z); if (f2) o.frequency.exponentialRampToValueAtTime(f2, z + d); g.gain.setValueAtTime(.0001, z); g.gain.exponentialRampToValueAtTime(l, z + .012); g.gain.exponentialRampToValueAtTime(.0001, z + d); o.connect(g); g.connect(ac.destination); o.start(z); o.stop(z + d + .02); } catch (e) {} }
  const T = { tipp: () => ton(620, .08), nein: () => { ton(190, .12, 0, 'triangle'); ton(150, .15, .08, 'triangle'); }, plopp: (n = 1) => ton(560 + n * 110, .09, 0, 'sine', .06), wumm: () => { ton(180, .25, 0, 'triangle', .13, 70); ton(900, .15, .02, 'sine', .05, 1500); }, aua: () => ton(320, .3, 0, 'triangle', .1, 120), flieg: () => ton(220, .45, 0, 'triangle', .07, 640), gut: () => [784, 988, 1319].forEach((f, i) => ton(f, .22, i * .07)), sieg: () => [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, .4, i * .11, 'triangle')), verloren: () => [440, 370, 294].forEach((f, i) => ton(f, .3, i * .16, 'triangle')), stempel: () => ton(130, .2, 0, 'square', .08, 60) };

  /* ---- Bausteine ---- */
  const GANZ = ['krabbe', 'fuchs', 'hyaene', 'gockel', 'waschbaer', 'lama', 'kaenguru', 'pinguin', 'oktopus', 'alien'];
  const kopfbild = (w) => GANZ.includes(w) ? `<img class="ganz" src="${B(w)}" alt="">` : `<img src="bilder/figuren/${w}.webp" alt="">`;
  const zeig = (id) => document.querySelectorAll('.seite').forEach((s) => s.classList.toggle('an', s.id === id));
  const grund = (n, matt) => { $('#bg').style.backgroundImage = `url(${B(n)})`; $('#bg').classList.toggle('matt', !!matt); $('#bg').classList.remove('meer'); };
  const konto = () => `<span class="konto" title="Reisepunkte"><img src="${B('stern')}" alt="Reisepunkte">${save.punkte}</span>`;
  const sterne = (n) => `<div class="sterne">${[1, 2, 3].map((k) => `<img src="${B('stern')}" alt="" class="${k > n ? 'leer' : ''}">`).join('')}</div>`;
  function rede(zeilen, danach) {
    let i = 0; const el = $('#rede');
    const weiter = () => { if (i >= zeilen.length) { el.classList.remove('an'); el.onclick = null; return danach && danach(); } const [w, t] = zeilen[i++]; T.tipp(); el.innerHTML = `<div class="blase">${kopfbild(w)}<div style="flex:1"><h4>${TX.figur[w]}</h4><p>${t}</p><span class="mehr">Weiter tippen</span></div></div>`; };
    el.classList.add('an'); el.onclick = weiter; weiter();
  }
  function fenster(html, akt) { const f = $('#fenster'); f.innerHTML = `<div class="fenster">${html}</div>`; f.classList.add('an'); f.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { T.tipp(); f.classList.remove('an'); const a = akt[+b.dataset.a]; a && a(); }; }); return f; }
  const konfetti = () => { if (!ruhig) for (let i = 0; i < 60; i++) { const k = document.createElement('i'); k.className = 'konfetti'; k.style.cssText = `left:${Math.random() * 100}vw;background:${FARBEN[i % 6]};animation-duration:${2 + Math.random() * 2}s;animation-delay:${Math.random() * .6}s`; document.body.append(k); setTimeout(() => k.remove(), 5000); } };
  let tippT; const tipp = (t, ms = 2600) => { const e = $('#tipp'); if (!e) return; e.textContent = t; e.classList.add('an'); clearTimeout(tippT); tippT = setTimeout(() => e.classList.remove('an'), ms); };
  function aufraeumen() { lauf++; if (spiel && spiel.ende) spiel.ende(); spiel = null; $('#fenster').classList.remove('an'); $('#rede').classList.remove('an'); $('#spiel').classList.remove('fliegt'); $('#spiel').innerHTML = ''; }

  /* ---- Film: animierte Szenen aus den Spielfiguren, jederzeit überspringbar ---- */
  const bild = (n, css, a, o) => ({ n, css, a, o }), HUEPF = [{ transform: 'translateY(0)' }, { transform: 'translateY(-26px) rotate(3deg)' }, { transform: 'translateY(0)' }], HO = { duration: 900, iterations: Infinity, easing: 'ease-in-out' };
  const flugquer = (von, nach, y1, y2, d) => [[{ transform: `translate(${von}vw,${y1}vh) rotate(${y2 < y1 ? -9 : 0}deg)` }, { transform: `translate(${nach}vw,${y2}vh) rotate(${y2 < y1 ? -5 : 0}deg)` }], { duration: d, fill: 'both', easing: 'ease-in-out' }];
  const pandas = (l) => l.map(([n, x, y, h], i) => bild(n, `left:${x}%;bottom:${y}%;height:${h}vh`, HUEPF, { ...HO, delay: -i * 230, duration: 800 + i * 90 }));
  const SZENEN = [
    { bg: 'flughafen', t: 'Eines Morgens am Flughafen …', d: 4200, b: [...['dad', 'mum', 'girl', 'dog'].map((n, i) => bild(n, `left:${[2, 27, 53, 73][i]}%;bottom:26%;height:${[31, 29, 20, 15][i]}vh`, [{ transform: 'translateX(-110vw)' }, { transform: 'translateX(-55vw) translateY(-14px)' }, { transform: 'none' }], { duration: 1900 + i * 160, fill: 'both', easing: 'ease-out' }))] },
    { bg: 'flughafen', t: 'Alle an Bord? Dann los!', d: 4300, b: [...pandas([['panda_wink', 4, 26, 15], ['panda_koffer', 68, 27, 14]]), bild('flugzeug', 'left:0;top:0;width:78vw;max-width:520px', [{ transform: 'translate(-85vw,58vh)' }, { transform: 'translate(-8vw,57vh)', offset: .45 }, { transform: 'translate(30vw,38vh) rotate(-15deg)', offset: .7 }, { transform: 'translate(115vw,2vh) rotate(-20deg)' }], { duration: 4100, fill: 'both', easing: 'ease-in' })] },
    { bg: 'wolken', t: 'Hoch über den Wolken wird gewinkt.', d: 4600, b: [bild('wolke1', 'left:0;top:14%;width:60vw', ...flugquer(100, -70, 0, 0, 4600)), ...pandas([['panda_schlaf', 6, 13, 15], ['panda_laterne', 66, 16, 17]]), bild('flugzeug', 'left:0;top:0;width:84vw;max-width:560px', ...flugquer(-90, 60, 44, 26, 4600)), bild('wolke2', 'left:0;top:52%;width:80vw', ...flugquer(110, -100, 0, 0, 3800))] },
    { bg: 'insel', t: 'Auf der Bambusinsel warten Pandas.', d: 3400, b: [bild('flugzeug', 'left:0;top:0;width:44vw;max-width:300px', ...flugquer(-46, 105, 16, 9, 3400)), ...pandas([['panda_blume', 6, 13, 21], ['panda_wink', 38, 9, 23], ['panda_kamera', 70, 14, 20]])] },
    { bg: 'asien', t: 'Im Kirschblütenland auch.', d: 3400, b: [bild('flugzeug', 'left:0;top:0;width:44vw;max-width:300px', ...flugquer(-46, 105, 22, 10, 3400)), ...pandas([['panda_laterne', 8, 11, 22], ['panda_kamera', 42, 9, 20], ['panda_schlaf', 70, 11, 17]])] },
    { bg: 'afrika', t: 'Und in der Savanne sowieso.', d: 3400, b: [bild('flugzeug', 'left:0;top:0;width:44vw;max-width:300px', ...flugquer(-46, 105, 14, 18, 3400)), ...pandas([['panda_safari', 8, 10, 23], ['panda_wink', 44, 8, 20], ['panda_koffer', 70, 12, 20]])] },
    { bg: 'wolken', t: 'Nur einer hat etwas dagegen: MUAHAHA!', d: 4400, b: [bild('flugzeug', 'left:0;top:0;width:62vw;max-width:420px', ...flugquer(-66, 4, 50, 44, 2600)), bild('wolfflieger', 'left:0;top:0;width:66vw;max-width:440px', [{ transform: 'translate(110vw,12vh)' }, { transform: 'translate(26vw,16vh) rotate(5deg)', offset: .5 }, { transform: 'translate(30vw,20vh) rotate(-7deg)', offset: .7 }, { transform: 'translate(-90vw,2vh) rotate(8deg)' }], { duration: 4400, fill: 'both', easing: 'ease-in-out' })] },
  ];
  function film(danach) {
    const f = $('#film'); let i = 0, uhr, zu = false; f.innerHTML = '<div class="halter"></div><div class="text" role="status"></div><button class="leise aus">Überspringen</button>'; f.classList.add('an');
    ['flugzeug', 'wolfflieger', 'flughafen', 'insel', 'asien', 'afrika', 'wolken'].forEach((n) => { new Image().src = B(n); });
    const ende = () => { if (zu) return; zu = true; clearTimeout(uhr); f.classList.remove('an'); f.innerHTML = ''; danach && danach(); };
    const naechste = () => {
      if (i >= SZENEN.length) return ende(); const z = SZENEN[i++], s = document.createElement('div'); s.className = 'sz'; s.style.backgroundImage = `url(${B(z.bg)})`;
      z.b.forEach((b) => { const m = new Image(); m.src = B(b.n); m.alt = ''; m.style.cssText = b.css; s.append(m); if (b.a && (!ruhig || b.o.fill)) { const an = m.animate(b.a, b.o); if (ruhig) an.finish(); } });
      $('.halter', f).append(s); setTimeout(() => { const alt = f.querySelectorAll('.sz'); if (alt.length > 1) alt[0].remove(); }, 650); $('.text', f).textContent = z.t; if (i === 2) T.flieg(); else T.tipp(); if (i === 7) setTimeout(T.nein, 1200); uhr = setTimeout(naechste, z.d);
    };
    $('.aus', f).onclick = ende; naechste();
  }
  function abflug(id, danach) { // kurzer Start vor jeder Reise
    const f = $('#film'), n = TX.orte[id].n; let zu = false;
    const weg = () => { if (zu) return; zu = true; f.onclick = null; f.classList.remove('an'); f.innerHTML = ''; danach(); };
    if ({ ozean: 1, mond: 1 }[id] && !ruhig) { // echter 3D-Film aus Blender
      f.innerHTML = `<video class="sz" src="bilder/film3d/${id}.mp4" muted playsinline autoplay style="width:100%;height:100%;object-fit:cover"></video><div class="text">Nächster Halt: ${n}!</div>`; f.classList.add('an'); T.flieg(); setTimeout(T.flieg, 1300);
      const v = $('video', f); v.onended = weg; v.onerror = weg; f.onclick = weg; setTimeout(weg, 7000); return;
    }
    f.innerHTML = `<div class="sz" style="background-image:url(${B('flughafen')})"></div><div class="text">Nächster Halt: ${n}!</div>`; f.classList.add('an');
    const m = new Image(); m.src = B('flugzeug'); m.alt = ''; m.style.cssText = 'left:0;top:0;width:80vw;max-width:520px'; $('.sz', f).append(m); m.animate([{ transform: 'translate(-80vw,58vh)' }, { transform: 'translate(0,57vh)', offset: .5 }, { transform: 'translate(110vw,6vh) rotate(-19deg)' }], { duration: ruhig ? 900 : 3000, fill: 'both', easing: 'ease-in' }); T.flieg(); setTimeout(T.flieg, 1300);
    f.onclick = weg; setTimeout(weg, ruhig ? 1000 : 3000);
  }

  /* ---- Titel ---- */
  function titel() {
    aufraeumen(); grund('titel'); zeig('titel'); const neu = !save.gesehen.start, sich = lies(KEY + '_sicherung');
    $('#titel').innerHTML = `<h1 class="logo">Panda-<span>Weltreise</span></h1><div class="unten"><p>${neu ? 'Einmal um die Welt mit Martin, Ava und Elmo. Und überall: Pandas!' : save.ende ? (fertig('mond') ? 'Elf Stempel, einmal Tiefsee und zurück vom Mond: Mehr Weltreisende geht nicht! Du kannst jedes Level noch einmal spielen.' : fertig('antarktis') ? 'Neue Bordkarten sind da: erst in die Tiefsee, dann auf den Mond. Vierzehn neue, richtig knifflige Level!' : 'Wolfgang will noch mehr fliegen: Fünf neue Reiseziele warten auf dich!') : `Willkommen zurück! ${save.punkte} Reisepunkte warten auf dich.`}</p><button class="knopf" id="los">${neu ? 'Reise beginnen' : 'Weiterspielen'}</button><div class="reihe"><button class="leise" data-film="welt">Neu: Olivias 3D-Film</button><button class="leise" id="kino">Vorgeschichte</button><button class="leise" id="ton"></button><a class="leise" href="index.html#spiele">Alle Spiele</a></div>${neu ? (sich ? '<button class="leise" id="hol" style="font-size:14px">Gesicherten Stand holen</button>' : '') : '<button class="leise" id="neu" style="font-size:14px;box-shadow:none;text-decoration:underline">Von vorn beginnen</button>'}</div>`;
    const tk = $('#ton'), t = () => { tk.textContent = stumm() ? 'Ton ist aus' : 'Ton ist an'; }; t(); tk.onclick = () => { try { localStorage.setItem('olivia_klang_aus', stumm() ? '0' : '1'); } catch (e) {} t(); T.tipp(); };
    $('#kino').onclick = () => film();
    $('#los').onclick = () => { T.gut(); if (neu) film(() => { karte(); rede(TX.start, () => { save.gesehen.start = 1; sichern(); }); }); else karte(); };
    const holen = () => { const alt = lies(KEY + '_sicherung'); localStorage.setItem(KEY + '_sicherung', JSON.stringify(save)); save = Object.assign(leer(), alt); sichern(); titel(); };
    if ($('#hol')) $('#hol').onclick = holen;
    if ($('#neu')) $('#neu').onclick = () => fenster(`<h2>Wirklich von vorn?</h2><p>Dein jetziger Stand mit ${save.punkte} Reisepunkten wird vorher gesichert.</p><button class="knopf" data-a="0">Weiterspielen</button><div class="reihe"><button class="leise" data-a="1">Von vorn beginnen</button>${sich ? '<button class="leise" data-a="2">Gesicherten Stand holen</button>' : ''}</div>`, [null, () => { localStorage.setItem(KEY + '_sicherung', JSON.stringify(save)); save = leer(); sichern(); titel(); }, holen]);
  }

  /* ---- Weltkarte ---- */
  function karte() {
    aufraeumen(); grund('karte'); $('#bg').style.backgroundImage = 'none'; $('#bg').classList.add('meer'); zeig('karte'); const naechster = ORTE.find((o) => !save.offen.includes(o.id)), hier = ORTE.filter((o) => save.offen.includes(o.id)).pop(), dran = fertig(hier.id) && naechster ? naechster : hier;
    const linie = ORTE.slice(0, ORTE.indexOf(dran) + 1).map((o, i) => (i ? 'L' : 'M') + NADEL[o.id].join(' ')).join('');
    $('#karte').innerHTML = `<div class="kopf"><button class="leise" id="zur">Zurück</button><h2>Weltkarte</h2>${konto()}</div><div class="welt"><img class="land" src="${B('karte')}" alt=""><svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${linie}" fill="none" stroke="#fff" stroke-width="3.500" stroke-dasharray="8 7" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>${ORTE.map((o) => { const auf = save.offen.includes(o.id), [x, y] = NADEL[o.id], s = st(o.id).reduce((a, b) => a + b, 0); return `<button class="nadel ${auf ? '' : 'zu'} ${fertig(o.id) ? 'fertig' : ''} ${o === dran ? 'jetzt' : ''}" data-o="${o.id}" style="left:${x}%;top:${y}%"><i><img src="${B({ heim: 'flughafen' }[o.id] || o.id)}" alt=""></i><b>${TX.orte[o.id].n}<small>${auf ? `${s} von ${o.level.length * 3} Sternen` : `Ticket: ${o.preis} Punkte`}</small></b></button>`; }).join('')}${TX.bald.map(([n, x, y]) => `<div class="bald" style="left:${x}%;top:${y}%">Coming Soon<small>${n}</small></div>`).join('')}<img class="mini" src="${B('flugzeug')}" alt="" style="left:${NADEL[hier.id][0] + (NADEL[hier.id][0] > 60 ? -15 : 15)}%;top:${NADEL[hier.id][1] - 5}%"></div><button class="leise" id="pass" style="position:fixed;right:12px;bottom:max(14px,env(safe-area-inset-bottom));z-index:6">Reisepass</button>`;
    $('#zur').onclick = titel; $('#pass').onclick = pass;
    document.querySelectorAll('.nadel').forEach((b) => { b.onclick = () => { T.tipp(); const id = b.dataset.o; save.offen.includes(id) ? ziel(id) : ticket(id); }; });
    const n = $('.nadel.jetzt'); if (n) { const k = $('#karte'); k.scrollTop = n.offsetTop - innerHeight / 2; }
  }
  function ticket(id) {
    const o = ort(id), vor = ORTE[ORTE.indexOf(o) - 1], t = TX.orte[id], darf = fertig(vor.id), geld = save.punkte >= o.preis;
    const kopf = `<h2>${t.n}</h2><p>${t.d}</p><div class="karte"><div class="haupt"><small>Bordkarte Panda-Air</small><strong>Familie Panda</strong><small style="margin-top:8px">Von ${TX.orte[vor.id].n}</small><small>Nach ${t.n}</small></div><div class="ab">${o.preis}<br><span style="font-size:13px">Punkte</span></div></div>`;
    if (darf && geld) return fenster(`${kopf}<button class="knopf" id="kauf">Ticket einlösen</button><div class="reihe"><button class="leise" data-a="0">Später</button></div>`, [null]) && ($('#kauf').onclick = (e) => {
      e.target.disabled = true; save.punkte -= o.preis; save.offen.push(id); sichern(); T.stempel(); $('.fenster .karte').classList.add('gerissen'); setTimeout(() => { $('#fenster').classList.remove('an'); abflug(id, () => ziel(id)); }, ruhig ? 100 : 800); });
    fenster(`${kopf}<p>${darf ? `Dir fehlen noch ${o.preis - save.punkte} Reisepunkte. Spiel ein paar Level noch einmal.` : `Erst alle Level bei „${TX.orte[vor.id].n}“ schaffen, dann geht es weiter.`}</p><button class="knopf" data-a="0">Alles klar</button>`, [null]);
  }
  function pass() { const l = ORTE.filter((o) => TX.orte[o.id].post); fenster(`<h2>Reisepass</h2><p>${l.filter((o) => fertig(o.id)).length} von ${l.length} Postkarten gesammelt</p><div class="pass">${l.map((o) => `<figure>${fertig(o.id) ? `<img src="${B(TX.orte[o.id].post)}" alt="">` : '<div class="leer">Noch leer</div>'}${TX.orte[o.id].n}</figure>`).join('')}</div>${save.ende ? '<div class="reihe"><button class="leise" data-a="1">Das Ende noch einmal ansehen</button></div>' : ''}<button class="knopf" data-a="0">Schließen</button>`, [null, () => rede(TX.orte.wolken.ende, finale)]); }

  /* ---- Reiseziel ---- */
  const ARTBILD = (l) => l.boss ? (l.boss === 'wolfgang' ? 'wolfflieger' : l.boss) : { match: 't4', stau: 'flugzeug', suche: 'panda_kamera', flug: 'ring' }[l.art];
  function ziel(id) {
    aufraeumen(); const o = ort(id), t = TX.orte[id], s = st(id); grund({ heim: 'flughafen' }[id] || id); zeig('ort');
    $('#ort').innerHTML = `<div class="kopf"><button class="leise" id="zur">Karte</button><h2>${t.n}</h2>${konto()}</div><div class="ziel">${o.level.map((l, i) => `<button class="halt ${i === s.length ? 'jetzt' : ''}" data-l="${i}" ${i > s.length ? 'disabled' : ''}><span class="nr"><img src="${B(ARTBILD(l))}" alt=""></span><span class="txt">${t.level[i]}<small>${s[i] ? '★'.repeat(s[i]) : i === s.length ? 'Los!' : '&nbsp;'}</small></span></button>`).join('')}<img class="deko" src="${B(t.wer)}" alt="" style="right:8px;bottom:10px"><img class="deko" src="${B(id === 'wolken' ? 'panda_schlaf' : 'panda_wink')}" alt="" style="left:4px;top:4%;height:88px;animation-delay:-1.2s"></div>`;
    $('#zur').onclick = karte; document.querySelectorAll('.halt').forEach((b) => { b.onclick = () => { T.tipp(); versuche = 0; level(id, +b.dataset.l); }; });
    const j = $('.halt.jetzt'); if (j) j.scrollIntoView({ block: 'center' });
    if (!save.gesehen[id]) rede(t.intro, () => { save.gesehen[id] = 1; sichern(); });
  }

  /* ---- Level ---- */
  function level(id, i) {
    const o = ort(id), L = o.level[i], t = TX.orte[id]; if (!L) return ziel(id);
    if (L.boss && !save.gesehen['b' + id]) return rede(t.boss, () => { save.gesehen['b' + id] = 1; sichern(); level(id, i); });
    aufraeumen(); jetzt = { id, i }; hilfen = 0; grund({ heim: 'flughafen' }[id] || id, true); zeig('spiel'); const meins = lauf, noch = (f) => (...a) => { if (meins === lauf) return f(...a); };
    $('#spiel').classList.toggle('fliegt', L.art === 'flug');
    $('#spiel').innerHTML = `<div class="leiste"><button class="rund" id="raus" aria-label="Level verlassen">✕</button><div class="mitte"><span id="name">${t.level[i]}</span><small id="info"></small></div><button class="rund" id="nochmal" aria-label="Neu starten">↻</button><button class="rund" id="hElmo" aria-label="Elmo hilft"><img src="bilder/figuren/elmo.webp" alt=""><em></em></button><button class="rund" id="hAva" aria-label="Ava hilft"><img src="bilder/figuren/ava.webp" alt=""><em></em></button></div><div id="tipp" role="status"></div><div id="buehne"></div>`;
    const ID = { elmo: '#hElmo', ava: '#hAva' }, knopf = () => { for (const n in ID) { $(ID[n] + ' em').textContent = save[n]; $(ID[n]).disabled = !save[n]; } }; knopf();
    const verbraucht = noch((n) => { save[n]--; hilfen++; sichern(); knopf(); T.gut(); });
    const api = { T, ruhig, ort: id === 'heim' ? 'insel' : id, saat: 1 + Math.floor(Math.random() * 1e6), lebt: () => meins === lauf, name: (n) => TX.figur[n], tipp: noch(tipp), verbraucht, scharf: noch((n) => { for (const k in ID) $(ID[k]).classList.toggle('scharf', k === n); }),
      info: noch((h, name) => { $('#info').innerHTML = h; if (name) $('#name').textContent = name; }), sieg: noch((s) => setTimeout(noch(() => sieg(Math.max(1, s - (hilfen > 0 ? 1 : 0) - (L.art === 'stau' && versuche > 1 ? 1 : 0)))), 600)), verloren: noch((x, rettbar = true) => setTimeout(noch(() => verloren(x, rettbar)), 500)), wolf: noch(() => { save.punkte += 20; sichern(); tipp('Wolfgang entdeckt! „Ich bin gar nicht da!“ Das gibt 20 Reisepunkte extra.', 3200); }) };
    for (const n in ID) $(ID[n]).onclick = () => { if (save[n] > 0 && spiel && spiel[n]()) verbraucht(n); };
    $('#raus').onclick = () => ziel(id); $('#nochmal').onclick = () => { versuche++; level(id, i); };
    spiel = SP[L.art]($('#buehne'), L, api);
    const eis = L.kisten && L.kisten.join('').includes('e'), ha = eis ? 'eis' : L.wind ? 'wind' : L.art, h = { eis: 'Neu: gefrorene Steine! Schieben kann man sie nicht. Bring zwei gleiche daneben in eine Reihe, dann tauen sie auf.', wind: 'Achtung, Strömung! Sie hebt und senkt das Flugzeug von allein. Steuere ruhig dagegen.', match: 'Wische Steine zusammen. Vier in einer Reihe werden ein Papierflieger, fünf ein Globus. Tippe sie an!', stau: 'Tippe ein Flugzeug an. Es rollt in Pfeilrichtung los und nimmt Pandas mit gleichem Hut mit.', flug: 'Leg den Finger auf den Himmel und zieh hoch oder runter. Sammle Bambus und weiche den Gewittern aus.', suche: 'Wische das Bild zur Seite und tippe alle Pandas an. Irgendwo steckt auch Wolfgang.' }[ha];
    if (h && !save.gesehen['h' + ha]) { save.gesehen['h' + ha] = 1; sichern(); rede([['bambus', h]]); }
  }
  function sieg(n) {
    const { id, i } = jetzt, o = ort(id), t = TX.orte[id], s = save.sterne[id] = st(id).slice(), erst = s[i] === undefined, alt = s[i] || 0, plus = erst ? PUNKTE.sieg + (n - 1) * PUNKTE.stern : PUNKTE.nochmal + Math.max(0, n - alt) * PUNKTE.stern;
    s[i] = Math.max(alt, n); save.punkte += plus; versuche = 0; const durch = erst && s.length === o.level.length; if (durch) { save.elmo++; save.ava++; } if (durch && id === 'wolken') save.ende = true; sichern(); T.sieg(); konfetti();
    const weiter = () => { if (durch) return rede(t.ende, () => id === 'wolken' ? finale() : id === 'antarktis' ? finale2() : id === 'mond' ? finale3() : t.post ? postkarte(id) : karte()); if (i + 1 < o.level.length) level(id, i + 1); else ziel(id); };
    fenster(`<h2>${['Geschafft!', 'Prima geflogen!', 'Pandastark!'][n - 1]}</h2>${sterne(n)}<p><b>+${plus} Reisepunkte</b><br>${TX.spass[(i + n) % TX.spass.length]}</p><button class="knopf" data-a="0">Weiter</button><div class="reihe"><button class="leise" data-a="1">Zum Reiseziel</button></div>`, [weiter, durch ? weiter : () => ziel(id)]);
  }
  function verloren(x, rettbar) {
    T.verloren(); versuche++; const { id, i } = jetzt, e = rettbar && save.elmo > 0;
    fenster(`<img class="figur" src="${B('wolf')}" alt="Wolfgang"><h2>„Muahaha!“</h2><p>${x}</p><button class="knopf" data-a="0">Noch einmal</button><div class="reihe">${e ? `<button class="leise" data-a="1">Elmo rettet dich (${save.elmo})</button>` : ''}<button class="leise" data-a="2">Zum Reiseziel</button></div>`, [() => level(id, i), () => { if (spiel && spiel.retten()) { save.elmo--; hilfen++; sichern(); $('#hElmo em').textContent = save.elmo; $('#hElmo').disabled = !save.elmo; T.gut(); } else level(id, i); }, () => ziel(id)]);
  }
  function postkarte(id) { const t = TX.orte[id]; konfetti(); setTimeout(T.stempel, 700); fenster(`<h2>Stempel erobert!</h2><div class="post"><img src="${B(t.post)}" alt="Postkarte"><span>${t.postText}</span><div class="stempel">${t.stempel}</div></div><p>Elmo und Ava helfen dir je einmal mehr.</p><button class="knopf" data-a="0">Weiterreisen</button>`, [karte]); }
  function finale() { konfetti(); setTimeout(konfetti, 1500); T.sieg(); const t = TX.orte.wolken; grund('wolken'); fenster(`<h2>Gewonnen!</h2><div class="post"><img src="${B('sieg')}" alt="Alle zusammen im Flugzeug"><span>${t.postText}</span></div><p>Drei Stempel, vier Postkarten und ein Wolf mit Fensterplatz. Liebe Pandolivia, du hast alle sicher um die Welt gebracht!</p><p>Und jetzt will Wolfgang noch mehr fliegen: <b>Fünf neue Reiseziele</b> warten auf der Karte!</p><button class="knopf" data-a="0">Zur Weltkarte</button>`, [karte]); }

  function finale2() { konfetti(); setTimeout(konfetti, 1200); setTimeout(konfetti, 2600); T.sieg(); const t = TX.orte.antarktis; grund('antarktis'); fenster(`<h2>Überraschung!</h2><div class="post"><img src="${B('post_antarktis')}" alt="Schneefest mit allen unter dem Polarlicht"><span>${t.postText}</span><div class="stempel">${t.stempel}</div></div><p>Zehn Orte, fünf Mutsterne und eine Eisblumenkrone. Liebe Pandolivia, du bist jetzt offiziell <b>Weltreisende</b>!</p><p>Oh, da liegen noch zwei Bordkarten: <b>Tiefsee</b> und <b>Mond</b>. Die sind nur für Profis.</p><button class="knopf" data-a="0">Zur Weltkarte</button>`, [karte]); }

  save = Object.assign(leer(), lies(KEY) || {}); titel();
  function finale3() { konfetti(); setTimeout(konfetti, 1200); setTimeout(konfetti, 2600); T.sieg(); const t = TX.orte.mond; grund('mond'); fenster(`<h2>Bis zum Mond und zurück!</h2><div class="post"><img src="${B('post_mond')}" alt="Alle zusammen auf dem Mond"><span>${t.postText}</span><div class="stempel">${t.stempel}</div></div><p>Zwölf Orte, siebenundsechzig Level und eine Suppe in der Schwerelosigkeit. Liebe Pandolivia, weiter kommt man nicht. <b>Kapitänin der Panda-Air</b> bist jetzt du!</p><button class="knopf" data-a="0">Zur Weltkarte</button>`, [karte]); }
  window.WELT = { finale3, stand: () => save, level: (id, i) => { versuche = 0; level(id, i); }, karte, ziel, titel, film, pass, finale, finale2, postkarte, get spiel() { return spiel; } };
})();
