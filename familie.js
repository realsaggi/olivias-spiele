// Gemeinsame Figuren und Familienfotos für beide Spiele.
// Ohne Foto erscheint die gezeichnete Trickfigur aus bilder/figuren/, fehlt auch die, das Emoji.
// Fotos: lokal über fotos.js (window.FOTOS, wird NICHT hochgeladen),
// online nur verschlüsselt über fotos.enc.js (window.FOTOS_ENC) + Familien-Passwort.
window.FAM = (() => {
  const CH = {
    olivia:   { n: 'Olivia',               t: 'Panda-Prinzessin',      e: '👸🏼', bg: '#ffd1e6', b: '🐼' },
    martin:   { n: 'Ritter Martin',         t: 'der Edle',              e: '🧔🏻', bg: '#d6e4ff', b: '🛡️' },
    stefania: { n: 'Königsmutter Stefania', t: 'Olivias Mama',          e: '👵🏼', bg: '#fff1c2', b: '👑' },
    ava:      { n: 'Königskind Ava',        t: 'die Mutige',            e: '👧🏼', bg: '#e3ffd9', b: '🥋' },
    wolfgang: { n: 'Der Wütende Wolfgang',  t: 'Zauberwolf',            e: '🐺', bg: '#d9d0f0', b: '⚡' },
    bambus:   { n: 'Meister Bambus',        t: 'Panda-Weiser',          e: '🐼', bg: '#e8f7e1', b: '🎋' },
    elmo:     { n: 'Elmo',                  t: 'bester Hund der Welt',  e: '🐶', bg: '#ffe6cc', b: '🦴' },
    jan:      { n: 'Opa Jan',               t: 'Olivias Papa',          e: '👨🏼‍🦳', bg: '#e0f4ff', b: '🧰' },
    klee:     { n: 'Herr Klee',             t: 'Nachbar von nebenan',   e: '👴🏻', bg: '#eeeeee', b: '📏' },
    mieze:    { n: 'Mieze',                 t: 'Besuchskatze',          e: '🐱', bg: '#fff0e0', b: '🧶' },
    manfred:  { n: 'Manfred',               t: 'Nachbar',               e: '👴🏼', bg: '#e6f3e0', b: '🌭' },
    uschi:    { n: 'Uschi',                 t: 'Nachbarin',             e: '👵🏻', bg: '#fde7f0', b: '🍰' },
    steffen:  { n: 'Steffen',               t: 'Nachbar von gegenüber', e: '👨🏻', bg: '#e3ecff', b: '🚜' },
    katharina:{ n: 'Katharina',             t: 'Freundin',              e: '👩🏼', bg: '#fff0d9', b: '☕' },
    markus:   { n: 'Markus',                t: 'Katharinas Mann',       e: '👨🏽', bg: '#e8e3ff', b: '🔨' },
    elisabeth:{ n: 'Elisabeth',             t: 'große Freundin von Ava', e: '👧🏻', bg: '#ffe3f3', b: '🦄' },
    anna:     { n: 'Anna',                  t: 'kleine Freundin von Ava', e: '👧🏼', bg: '#e3fff0', b: '🐞' },
    maike:    { n: 'Maike',                 t: 'Olivias beste Freundin', e: '👩🏻‍🦰', bg: '#ffe6dc', b: '💃' },
    larissa:  { n: 'Larissa',               t: 'Freundin',              e: '👱🏻‍♀️', bg: '#f0e6ff', b: '🎀' },
  };
  CH.oma = { ...CH.stefania, n: 'Oma Stefania', t: 'Olivias Mama' };
  CH.ritter = CH.martin;

  let fotos = {};
  const FIGUREN = new URL('bilder/figuren/', (document.currentScript && document.currentScript.src) || location.href).href;

  function face(id, size = 64, cls = '') {
    const c = CH[id] || CH.bambus;
    const key = id === 'oma' ? 'stefania' : id === 'ritter' ? 'martin' : id;
    const f = fotos[key];
    const inner = f
      ? `<img src="${f}" alt="${c.n}" style="width:100%;height:100%;object-fit:cover;object-position:50% 32%;border-radius:50%">`
      : `<span style="display:none;font-size:${Math.round(size * 0.62)}px;line-height:1">${c.e}</span><img src="${FIGUREN}${CH[key] ? key : 'bambus'}.webp" alt="${c.n}" onerror="this.previousSibling.style.display='';this.remove()" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
    const bw = size < 34 ? 2 : 3;
    const badge = c.b && !/nobadge/.test(cls) ? `<i style="position:absolute;right:-6px;bottom:-4px;font-style:normal;font-size:${Math.round(size * 0.34)}px">${c.b}</i>` : '';
    return `<div class="fam-face ${cls}" title="${c.n}" style="position:relative;width:${size}px;height:${size}px;border-radius:50%;background:${c.bg};display:inline-flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.25);border:${bw}px solid #fff;flex:none">${inner}${badge}</div>`;
  }

  const b64 = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));

  async function entschluesseln(enc, pw) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64(enc.salt), iterations: enc.iter, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(enc.iv) }, key, b64(enc.data));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  async function decrypt(pw) {
    const enc = window.FOTOS_ENC;
    if (!enc || !window.crypto || !crypto.subtle) return false;
    try {
      fotos = await entschluesseln(enc, pw);
      try { localStorage.setItem('fam_pw', pw); } catch (e) {}
    } catch (e) { return false; }
    // Termine & Vereinbarung liegen in einer eigenen kleinen Datei (privat.enc.js), gleiches Passwort
    if (window.PRIVAT_ENC) { try { fotos.privat = await entschluesseln(window.PRIVAT_ENC, pw); } catch (e) {} }
    return true;
  }

  async function init() {
    if (window.FOTOS) { fotos = window.FOTOS; return true; }
    let pw = null;
    try { pw = localStorage.getItem('fam_pw'); } catch (e) {}
    if (pw && window.FOTOS_ENC) return decrypt(pw);
    return false;
  }

  // Kleiner Dialog zum Freischalten der Fotos
  function askPassword(onDone) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;background:rgba(30,10,40,.6);display:flex;align-items:center;justify-content:center;z-index:9999;font-family:inherit';
    d.innerHTML = `<div style="background:#fff;border-radius:22px;padding:22px;max-width:320px;width:86%;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.3)">
      <div style="font-size:42px">📷🔐</div>
      <h3 style="margin:6px 0 4px">Familienfotos freischalten</h3>
      <p style="margin:0 0 12px;font-size:14px;color:#555">Mit dem Familien-Passwort erscheinen echte Gesichter statt Trickfiguren.</p>
      <input type="password" placeholder="Passwort" style="width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:2px solid #ddd;font-size:16px">
      <p class="fam-err" style="color:#c0245c;font-size:13px;min-height:18px;margin:6px 0"></p>
      <div style="display:flex;gap:8px"><button class="fam-x" style="flex:1;padding:11px;border-radius:12px;border:0;background:#eee;font-size:15px">Später</button>
      <button class="fam-ok" style="flex:1;padding:11px;border-radius:12px;border:0;background:#e0457b;color:#fff;font-weight:bold;font-size:15px">Los</button></div></div>`;
    document.body.appendChild(d);
    const inp = d.querySelector('input');
    inp.focus();
    const go = async () => {
      if (await decrypt(inp.value.trim())) { d.remove(); onDone && onDone(true); }
      else d.querySelector('.fam-err').textContent = 'Hmm, das Passwort stimmt nicht.';
    };
    d.querySelector('.fam-ok').onclick = go;
    inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    d.querySelector('.fam-x').onclick = () => { d.remove(); onDone && onDone(false); };
  }

  // Beim ersten Öffnen einmal pro Sitzung nach dem Passwort fragen
  function autoAsk(onDone) {
    if (!window.FOTOS_ENC || window.FOTOS || Object.keys(fotos).length) return;
    try { if (sessionStorage.getItem('fam_asked')) return; sessionStorage.setItem('fam_asked', '1'); } catch (e) {}
    askPassword(onDone);
  }

  return {
    CH, face, init, decrypt, askPassword, autoAsk,
    hasEnc: () => !!window.FOTOS_ENC && !window.FOTOS,
    has: () => Object.keys(fotos).length > 0,
    album: () => fotos.album || [],
    winter: () => fotos.winter || [],
    weihnacht: () => fotos.weihnacht || [],
    privat: () => fotos.privat || window.PRIVAT || null,
  };
})();
