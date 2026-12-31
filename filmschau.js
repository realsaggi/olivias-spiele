// Filmecke: 3D-Trickfilme in einem eigenen Fenster. Das echte Foto darunter erscheint nur nach dem Freischalten (FAM).
window.FILMSCHAU = (() => {
  const FILME = {
    besserung: { t: 'Gute Besserung, Ava!', u: 'Ein Panda, eine Tasse Tee', foto: () => null },
    ava: { t: 'Ava und die Feuerwehr', u: 'Zwei Einsätze, eine Heldin', foto: () => FAM.weihnacht().find((f) => /Feuerwehr/.test(f.text)) },
    welt: { t: 'Olivias Weltreise', u: 'Mit Ava und Panda bis ans Polarlicht', foto: () => FAM.album().find((f) => /am Meer/.test(f.text)) },
  };
  const ordner = new URL('bilder/filme/', document.currentScript.src).href, V = '?v=2';
  const stil = document.createElement('style');
  stil.textContent = `.fs{position:fixed;inset:0;z-index:9000;background:#120a22f2;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:12px;padding:calc(12px + env(safe-area-inset-top)) 14px calc(20px + env(safe-area-inset-bottom));color:#fff;font:600 17px/1.4 Nunito,system-ui,sans-serif}
.fs header{all:unset;display:flex;width:min(100%,460px);align-items:center;gap:10px}.fs h2{flex:1;margin:0;font-size:21px;color:#fff;text-align:left}
.fs button{min-height:46px;min-width:46px;padding:0 16px;border:0;border-radius:23px;background:#fff;color:#4b1f63;font:700 16px Nunito,system-ui,sans-serif;cursor:pointer}
.fs video{display:block;width:min(100%,460px,calc((100dvh - 110px)*.75));aspect-ratio:3/4;flex:none;border-radius:20px;background:#000;box-shadow:0 14px 40px #0009}
.fs figure{margin:6px 0 0;width:min(100%,400px);background:#fffaf0;color:#4b1f63;padding:10px 10px 12px;border-radius:8px;text-align:center;flex:none;box-sizing:border-box}.fs figure img{display:block;width:100%;border-radius:4px;margin-bottom:8px}
.fk{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.fk button:first-child:nth-last-child(odd){grid-column:1/-1;aspect-ratio:4/3}@media(min-width:620px){.fk{grid-template-columns:repeat(3,1fr)}.fk button:first-child:nth-last-child(odd){grid-column:auto;aspect-ratio:3/4}}.fk button{all:unset;box-sizing:border-box;cursor:pointer;position:relative;border-radius:18px;overflow:hidden;aspect-ratio:3/4;background:#2a1640;display:block}.fk button:focus-visible{outline:3px solid #e0457b;outline-offset:3px}
.fk img{width:100%;height:100%;object-fit:cover;display:block}.fk i{position:absolute;left:50%;top:31%;translate:-50% -50%;width:54px;height:54px;border-radius:50%;background:#fffffff0;display:grid;place-items:center}.fk i::before{content:"";border:solid transparent;border-width:11px 0 11px 18px;border-left-color:#e0457b;margin-left:5px}
.fk span{position:absolute;inset:auto 0 0;padding:44px 12px 12px;color:#fff;background:linear-gradient(#0000,#1a0b2be6);font:600 14px/1.3 Nunito,system-ui,sans-serif}.fk b{display:block;font:600 18px/1.15 Fredoka,Nunito,sans-serif}`;
  document.head.appendChild(stil);
  const esc = (t) => String(t).replace(/[&<>"]/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[z]);
  function zeig(id) {
    const f = FILME[id]; if (!f || document.querySelector('.fs')) return;
    const vorher = document.activeElement, laut = [...document.querySelectorAll('audio')].filter((a) => !a.paused); laut.forEach((a) => a.pause());
    const d = document.createElement('div'); d.className = 'fs'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', f.t);
    d.innerHTML = `<header><h2>${f.t}</h2><button>Schließen</button></header><video src="${ordner}${id}.mp4${V}" poster="${ordner}${id}.webp${V}" controls playsinline autoplay></video>`;
    let foto = null; try { foto = window.FAM && f.foto(); } catch (e) {}
    if (foto) d.insertAdjacentHTML('beforeend', `<figure><img src="${foto.src}" alt="">${esc(foto.text)}</figure>`);
    const zu = () => { d.remove(); removeEventListener('keydown', taste, true); laut.forEach((a) => a.play().catch(() => {})); if (vorher) vorher.focus(); };
    const taste = (e) => { if (e.key === 'Escape') { e.stopPropagation(); zu(); } };
    d.querySelector('button').onclick = zu; addEventListener('keydown', taste, true); document.body.appendChild(d); d.querySelector('button').focus();
    d.querySelector('video').play().catch(() => {});
  }
  const karten = (ids) => `<div class="fk">${ids.map((i) => `<button data-film="${i}" aria-label="Film ansehen: ${FILME[i].t}"><img src="${ordner}${i}.webp${V}" alt="" loading="lazy"><i></i><span><b>${FILME[i].t}</b>${FILME[i].u}</span></button>`).join('')}</div>`;
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-film]'); if (b) zeig(b.dataset.film); });
  return { zeig, karten };
})();
