/* ============================================================
   klang.js – sanfte Klick-Töne und Funkeln für die Startseite.
   Alle Töne werden mit der Web Audio API erzeugt (keine Dateien).
   Schalter 🔔/🔕 oben; Einstellung in localStorage „olivia_klang_aus“.
   ============================================================ */
window.KLANG = (() => {
  'use strict';
  const SCHLUESSEL = 'olivia_klang_aus';
  const leise = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  let ctx = null;
  const aus = () => { try { return localStorage.getItem(SCHLUESSEL) === '1'; } catch (e) { return false; } };

  function audio() {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  /* Ein weicher Ton mit kurzem Anschlag und Ausklingen; optional gleitende Tonhöhe. */
  function ton(f, start, dauer, typ, laut, gleit) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + start, o = a.createOscillator(), g = a.createGain();
    o.type = typ || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (gleit) o.frequency.exponentialRampToValueAtTime(gleit, t + dauer * 0.8);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut || 0.1, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dauer + 0.03);
  }
  const TOENE = {
    plopp() { ton(420, 0, 0.13, 'sine', 0.16, 900); ton(1250, 0.03, 0.08, 'sine', 0.03); },     // Bonbon-Knopf
    tipp() { ton(740, 0, 0.07, 'triangle', 0.07, 1100); },                                   // kleine Knöpfe
    auf() { ton(523, 0, 0.14, 'sine', 0.09); ton(784, 0.07, 0.2, 'sine', 0.09); },             // Fenster auf
    zu() { ton(784, 0, 0.1, 'sine', 0.07); ton(523, 0.06, 0.16, 'sine', 0.07); },              // Fenster zu
    funkel() { [1319, 1568, 2093].forEach((f, i) => ton(f, i * 0.05, 0.22, 'sine', 0.045)); }, // Foto
    wisch() { ton(260, 0, 0.32, 'sine', 0.07, 1300); ton(520, 0.05, 0.3, 'triangle', 0.025, 2000); }, // Hintergrund
    tick() { ton(2100, 0, 0.022, 'square', 0.018); },                                        // Rad
    tada() { [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.09, 0.4, 'triangle', 0.09)); ton(1568, 0.38, 0.6, 'sine', 0.05); },
    an() { ton(660, 0, 0.1, 'sine', 0.1); ton(990, 0.08, 0.16, 'sine', 0.1); },
  };
  function spiel(name) { if (aus() || !TOENE[name]) return; try { TOENE[name](); } catch (e) {} }

  /* Funkeln: ein paar Herzen/Sterne fliegen vom Finger weg */
  const FUNKEN = ['💗', '✨', '⭐', '🍬', '💖'];
  function funkeln(x, y, anzahl) {
    if (leise()) return;
    for (let i = 0; i < (anzahl || 7); i++) {
      const s = document.createElement('span'), w = Math.random() * Math.PI * 2, r = 34 + Math.random() * 30;
      s.className = 'funke'; s.textContent = FUNKEN[i % FUNKEN.length];
      s.style.setProperty('--x0', (x - 8) + 'px'); s.style.setProperty('--y0', (y - 10) + 'px');
      s.style.setProperty('--x1', (x - 8 + Math.cos(w) * r) + 'px'); s.style.setProperty('--y1', (y - 10 + Math.sin(w) * r - 14) + 'px');
      s.style.setProperty('--r', (Math.random() * 120 - 60) + 'deg');
      s.style.animationDelay = (Math.random() * 0.06) + 's';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  }

  /* Welcher Klang zu welchem Element gehört */
  function zuordnen(e) {
    const el = e.target.closest('button,a,[data-foto]'); if (!el) return;
    if (el.id === 'btnKlang' || el.id === 'drehen') return;          // eigene Behandlung
    if (el.matches('[data-zu],#lbZu,.zu')) return spiel('zu');
    if (el.matches('[data-dlg],[data-unlock]')) { spiel('auf'); return funkeln(e.clientX, e.clientY, 6); }
    if (el.matches('[data-foto]')) return spiel('funkel');
    if (el.id === 'btnBg') return spiel('wisch');
    if (el.matches('.btn,.zuspiel,a.game')) { spiel('plopp'); return funkeln(e.clientX, e.clientY); }
    if (el.matches('.top nav a,.ic,.modi button,.themen button,.day,.wc,.mehr,.lb .ctl button,.album button')) return spiel('tipp');
  }

  function schalterZeichnen(b) { const a = aus(); b.textContent = a ? '🔕' : '🔔'; b.classList.toggle('leise', a); b.title = a ? 'Töne an' : 'Töne aus'; }
  function einrichten() {
    document.addEventListener('click', zuordnen, true);   // click statt pointerdown: kein Ton beim Scrollen
    const b = document.getElementById('btnKlang');
    if (b) {
      schalterZeichnen(b);
      b.onclick = () => { try { localStorage.setItem(SCHLUESSEL, aus() ? '0' : '1'); } catch (e) {} schalterZeichnen(b); spiel('an'); };
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', einrichten); else einrichten();

  /* Ideen-Rad: bei jedem Segment, das unter dem Zeiger vorbeizieht, ein leises Tick */
  function radTicks(svg, segmente, dauerMs) {
    if (aus()) return;
    const start = performance.now(); let letztes = null;
    (function schritt(jetzt) {
      const m = new DOMMatrixReadOnly(getComputedStyle(svg).transform === 'none' ? undefined : getComputedStyle(svg).transform);
      const winkel = (Math.atan2(m.b, m.a) * 180 / Math.PI + 360) % 360;
      const seg = Math.floor(winkel / (360 / segmente));
      if (letztes !== null && seg !== letztes) spiel('tick');
      letztes = seg;
      if (jetzt - start < dauerMs) requestAnimationFrame(schritt);
    })(start);
  }

  return { spiel, funkeln, radTicks, aus };
})();
