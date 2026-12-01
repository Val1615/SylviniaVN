/* Mode Histoire · Final du Tome I · transitions ponctuelles et ambiances persistantes.
   Calques distincts du HUD et du texte. Les effets ne dépendent pas uniquement de fduel.
   Noms : memory, vision, locationShift, povShift, transformation, battleEnter, battleExit,
   phaseShift, portalCrossing, emotionalShock, blizzard, battlefield, arcaneSurge, deathFade. */
(() => {
  'use strict';
  const HOST_ID = 'svFinaleFx';
  const STYLE_ID = 'svFinaleFxStyle';
  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hidden = () => document.hidden || (document.getElementById('game') && document.getElementById('game').classList.contains('hidden'));

  const CSS = `
#${HOST_ID}{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden}
#${HOST_ID} canvas, #${HOST_ID} .svFxLayer{position:absolute;inset:0;width:100%;height:100%}
#${HOST_ID} .svFxFlash{position:absolute;inset:0;opacity:0;background:#3a0000}
#${HOST_ID} .svFxFlash.on{animation:svFlash .7s ease-out both}
#${HOST_ID} .svFxWave{position:absolute;left:50%;top:48%;width:12%;aspect-ratio:1;border-radius:50%;border:2px solid rgba(255,60,40,.55);opacity:0;transform:translate(-50%,-50%) scale(.2)}
#${HOST_ID} .svFxWave.on{animation:svWave .9s ease-out both}
#${HOST_ID} .svFxVignette{position:absolute;inset:0;opacity:0;transition:opacity .7s ease;background:radial-gradient(ellipse at 50% 46%,transparent 42%,rgba(0,0,0,.45) 100%)}
#${HOST_ID}.memory .svFxVignette,#${HOST_ID}.vision .svFxVignette{opacity:1}
#${HOST_ID}.memory .svFxTint{position:absolute;inset:0;background:rgba(30,50,80,.12);mix-blend-mode:soft-light;filter:saturate(.8)}
#${HOST_ID}.memory .svFxGrain,#${HOST_ID}.vision .svFxGrain{position:absolute;inset:-8%;opacity:.18;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='.55'/%3E%3C/svg%3E");animation:svGrain 1.6s steps(2) infinite}
#${HOST_ID}.source .svFxTint{position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,80,140,.14),rgba(10,20,50,.18));mix-blend-mode:soft-light}
#${HOST_ID}.source .svFxVignette{opacity:1}
#${HOST_ID} .svFxCarton{position:absolute;left:50%;top:18%;transform:translate(-50%,-12px);opacity:0;padding:8px 16px;border:1px solid rgba(233,201,133,.35);border-radius:999px;background:rgba(6,10,20,.55);color:#f3e6c8;letter-spacing:.16em;text-transform:uppercase;font-size:11px;font-weight:800}
#${HOST_ID} .svFxCarton.on{animation:svCarton 1.8s ease both}
#${HOST_ID} .svFxCrack{position:absolute;inset:0;opacity:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450' preserveAspectRatio='none'%3E%3Cpath d='M420 0 L390 80 L430 140 L360 220 L400 300 L340 450' fill='none' stroke='%23e8dcc8' stroke-width='1.4' stroke-opacity='.7'/%3E%3Cpath d='M390 80 L320 70 M430 140 L510 160 L560 150 M360 220 L300 260' fill='none' stroke='%23e8dcc8' stroke-width='.9' stroke-opacity='.55'/%3E%3C/svg%3E") center/100% 100% no-repeat}
#${HOST_ID}.intrusion .svFxCrack,#${HOST_ID}.domination .svFxCrack{opacity:.85}
#${HOST_ID}.domination{filter:saturate(.7)}
#${HOST_ID}.arcane .svFxTint{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 70%,rgba(140,210,255,.18),transparent 60%)}
@keyframes svFlash{0%{opacity:.85}100%{opacity:0}}
@keyframes svWave{0%{opacity:.9;transform:translate(-50%,-50%) scale(.2)}100%{opacity:0;transform:translate(-50%,-50%) scale(7)}}
@keyframes svCarton{0%{opacity:0;transform:translate(-50%,-12px)}18%{opacity:1;transform:translate(-50%,0)}75%{opacity:1}100%{opacity:0}}
@keyframes svGrain{0%{transform:translate(0,0)}100%{transform:translate(-2%,1%)}}
@media (prefers-reduced-motion:reduce){
  #${HOST_ID} .svFxFlash.on,#${HOST_ID} .svFxWave.on{animation:none;opacity:0}
  #${HOST_ID} .svFxGrain{animation:none}
  #${HOST_ID} .svFxCarton.on{animation:none;opacity:1}
}`;

  const ensureStyle = () => {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement('style'); st.id = STYLE_ID; st.textContent = CSS; document.head.append(st);
  };
  const stage = () => document.getElementById('stage') || document.getElementById('bA-host');
  const host = () => {
    ensureStyle();
    let h = document.getElementById(HOST_ID);
    if (h && h.isConnected) return h;
    h = document.createElement('div'); h.id = HOST_ID; h.setAttribute('aria-hidden', 'true');
    const stg = stage();
    if (stg) stg.appendChild(h);
    else document.body.appendChild(h);
    h.innerHTML = `<div class="svFxTint"></div><div class="svFxVignette"></div><div class="svFxGrain"></div><div class="svFxCrack"></div><div class="svFxFlash"></div><div class="svFxWave"></div><div class="svFxCarton"></div><canvas class="svFxParts"></canvas>`;
    return h;
  };

  let ambiance = '', transTimer = 0, partRaf = 0, particles = [], partLast = 0;
  const canvas = () => host().querySelector('canvas');

  const dpr = () => Math.min(1.5, window.devicePixelRatio || 1);
  const resizeCanvas = (c) => {
    const r = c.getBoundingClientRect(); const d = dpr();
    const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return { w, h, d };
  };

  const stopParts = () => { if (partRaf) cancelAnimationFrame(partRaf); partRaf = 0; particles = []; const c = canvas(); if (c) { const x = c.getContext('2d'); if (x) x.clearRect(0, 0, c.width, c.height); } };

  const spawn = (kind, n) => {
    const c = canvas(); if (!c) return;
    const { w, h } = resizeCanvas(c);
    for (let i = 0; i < n; i++) {
      if (kind === 'blizzard') particles.push({ k: 'snow', x: Math.random() * w, y: Math.random() * h, vx: 40 + Math.random() * 90, vy: 50 + Math.random() * 110, r: 0.6 + Math.random() * 1.6, a: 0.25 + Math.random() * 0.45 });
      else if (kind === 'battlefield') particles.push({ k: 'ash', x: Math.random() * w, y: Math.random() * h, vx: -10 + Math.random() * 20, vy: 12 + Math.random() * 28, r: 0.5 + Math.random() * 1.4, a: 0.2 + Math.random() * 0.35 });
      else if (kind === 'arcaneSurge') particles.push({ k: 'spark', x: w * (0.3 + Math.random() * 0.4), y: h * (0.55 + Math.random() * 0.35), vx: -12 + Math.random() * 24, vy: -30 - Math.random() * 40, r: 0.7 + Math.random() * 1.5, a: 0.4 + Math.random() * 0.4 });
    }
  };

  const loopParts = (now) => {
    if (hidden() || !ambiance) { partRaf = 0; return; }
    const c = canvas(); if (!c) { partRaf = 0; return; }
    const { w, h, d } = resizeCanvas(c);
    const ctx = c.getContext('2d'); if (!ctx) { partRaf = 0; return; }
    const dt = Math.min(0.05, (now - (partLast || now)) / 1000); partLast = now;
    ctx.clearRect(0, 0, w, h);
    const cap = reduced() ? 24 : (w * h > 1.4e6 ? 70 : 110);
    if (particles.length > cap) particles.splice(0, particles.length - cap);
    for (const p of particles) {
      p.x += p.vx * dt * d; p.y += p.vy * dt * d;
      if (p.y > h + 4) { p.y = -4; p.x = Math.random() * w; }
      if (p.x > w + 4) p.x = -4;
      if (p.x < -4) p.x = w + 4;
      ctx.beginPath(); ctx.fillStyle = p.k === 'spark' ? `rgba(180,230,255,${p.a})` : `rgba(230,236,245,${p.a})`;
      ctx.arc(p.x, p.y, p.r * d, 0, Math.PI * 2); ctx.fill();
    }
    if (ambiance === 'blizzard' && particles.filter((p) => p.k === 'snow').length < cap) spawn('blizzard', 2);
    if (ambiance === 'battlefield' && particles.filter((p) => p.k === 'ash').length < cap * 0.6) spawn('battlefield', 1);
    partRaf = requestAnimationFrame(loopParts);
  };

  const setAmbiance = (name) => {
    const h = host();
    ['memory', 'vision', 'source', 'intrusion', 'domination', 'arcane'].forEach((c) => h.classList.remove(c));
    if (!name || name === 'off') { ambiance = ''; stopParts(); return; }
    ambiance = name;
    if (name === 'memory' || name === 'vision' || name === 'source') h.classList.add(name === 'source' ? 'source' : name === 'vision' ? 'vision' : 'memory');
    if (name === 'intrusion' || name === 'domination') h.classList.add(name);
    if (name === 'arcaneSurge') h.classList.add('arcane');
    if (name === 'blizzard' || name === 'battlefield' || name === 'arcaneSurge') {
      stopParts(); spawn(name === 'arcaneSurge' ? 'arcaneSurge' : name, reduced() ? 18 : 50);
      partLast = 0; if (!partRaf) partRaf = requestAnimationFrame(loopParts);
    } else if (name !== 'intrusion' && name !== 'domination' && name !== 'memory' && name !== 'vision' && name !== 'source') {
      stopParts();
    }
  };

  const rumble = () => {
    try {
      const ac = window.AudioContext && new (window.AudioContext || window.webkitAudioContext)();
      if (!ac) return;
      const o = ac.createOscillator(); const g = ac.createGain();
      o.type = 'sine'; o.frequency.value = 42; g.gain.setValueAtTime(0.08, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.7);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.72);
      setTimeout(() => ac.close(), 900);
    } catch (_e) { /* autoplay */ }
  };

  const play = (name, opts = {}) => {
    const h = host();
    if (name === 'portalCrossing') {
      if (!reduced()) {
        const fl = h.querySelector('.svFxFlash'), wv = h.querySelector('.svFxWave');
        if (fl) { fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); }
        if (wv) { wv.classList.remove('on'); void wv.offsetWidth; wv.classList.add('on'); }
      }
      rumble();
    } else if (name === 'locationShift' || name === 'povShift') {
      const c = h.querySelector('.svFxCarton');
      if (c) { c.textContent = opts.label || 'Pendant ce temps…'; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }
    } else if (name === 'phaseShift' || name === 'emotionalShock' || name === 'battleEnter' || name === 'battleExit' || name === 'deathFade' || name === 'transformation') {
      if (!reduced()) {
        const fl = h.querySelector('.svFxFlash');
        if (fl) {
          fl.style.background = name === 'transformation' || name === 'emotionalShock' ? 'rgba(200,230,255,.45)' : 'rgba(0,0,0,.55)';
          fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on');
        }
      }
    } else if (name === 'memory' || name === 'vision' || name === 'blizzard' || name === 'battlefield' || name === 'arcaneSurge') {
      setAmbiance(name);
    }
  };

  const clear = () => { setAmbiance(''); const h = document.getElementById(HOST_ID); if (h) { h.querySelectorAll('.on').forEach((n) => n.classList.remove('on')); } };

  // ───── Musique : silence, respiration, pas de relance ─────
  const musicEl = () => document.getElementById('music');
  const sliderVol = () => { const v = parseFloat((document.getElementById('volume') || {}).value); return isFinite(v) ? v : 0.65; };
  let fadeTimer = 0, wantVol = 1;
  const fadeTo = (target, ms) => {
    const m = musicEl(); if (!m) return;
    clearInterval(fadeTimer);
    const from = m.volume, steps = Math.max(4, Math.round((ms || 600) / 50));
    let i = 0;
    fadeTimer = setInterval(() => {
      i += 1; const k = Math.min(1, i / steps);
      try { m.volume = Math.max(0, Math.min(1, from + (target - from) * k)); } catch (_e) {}
      if (k >= 1) { clearInterval(fadeTimer); if (target <= 0.02 && wantVol === 0) { try { m.pause(); } catch (_e) {} } }
    }, 50);
  };

  const wrapMusic = () => {
    if (typeof playMusic !== 'function' || playMusic.__finaleAtmos) return;
    const prev = playMusic;
    playMusic = window.playMusic = function (key) {
      const sc = (typeof S !== 'undefined' && typeof state !== 'undefined' && S[state.scene]) || {};
      const mode = sc.mfade || (key === 'music_silence' ? 'out' : 'full');
      if (key === 'music_silence' || mode === 'out') {
        wantVol = 0; fadeTo(0, 900);
        const m = musicEl(); if (m) m.dataset.currentKey = 'music_silence';
        return;
      }
      const target = mode === 'breath' ? sliderVol() * 0.38 : sliderVol();
      wantVol = target;
      const m = musicEl();
      const same = m && (m.dataset.currentKey === key) && !m.paused;
      if (same) { fadeTo(target, 700); return; }
      const r = prev.apply(this, arguments);
      fadeTo(target, mode === 'breath' ? 800 : 350);
      return r;
    };
    playMusic.__finaleAtmos = true;
  };

  // ───── Décision d’effet selon la scène ─────
  const memoryIds = /^(c18_souvenirs_2|c18_souvenirs_3)$/;
  const sourceIds = /^(c18_source|c18_source_\d+|c18_nebuleuse(?:_\d+)?)$/;
  const battleIds = /^(c17_assaut|c17_hylee_figee|c17_saidin|c17_bouclier|c17_choc|c17_tempete|c17_duo|c17_joute|c17_fuyards|c17_cri_alamma)/;
  const blizzardIds = /^(c18_gardien|c18_bh_|c18_sceau|c18_medig|c18_choix_hylee|c18_reponse_hylee|c18_souvenir_lien|c18_choix_arcane|c18_arcane_brule|c18_conduit|c18_dragon|c18_valurn_renvoi)/;
  let lastId = '', hyleeForme = false;

  const applyScene = () => {
    wrapMusic();
    const id = typeof state !== 'undefined' && state.scene;
    const sc = typeof S !== 'undefined' && id && S[id];
    if (!id || !sc) { if (!id) clear(); return; }
    const entering = lastId !== id;
    lastId = id;

    // Hylee : une seule bascule physique, pas de retransformation à chaque page.
    const wantsFinale = !!(sc.chars && sc.chars.some((c) => Array.isArray(c) && String(c[1] || '').startsWith('hylee_finale_')));
    if (wantsFinale) {
      if (!hyleeForme && entering && /^c18_remerii_tombe/.test(id)) play('transformation');
      hyleeForme = true;
      if (typeof state.flags === 'object') state.flags.hyleeFinaleForme = true;
    }

    if (sc.ftrans) play(sc.ftrans, { label: sc.ftransLabel });
    else if (entering && id === 'c18_ouverture_faille') play('portalCrossing');
    else if (entering && id === 'c18_pacte_valurn') play('povShift', { label: 'Pendant ce temps…' });
    else if (entering && id === 'c18_a_genoux') play('phaseShift');
    else if (entering && id === 'c17_naiah_revelee') play('phaseShift');
    else if (entering && /^c18_faille/.test(id)) play('locationShift', { label: 'Une faille dans l’espace' });
    else if (entering && /^c18_algratal$/.test(id)) play('locationShift', { label: 'Al’Gratal' });
    else if (entering && /^c18_reflet/.test(id)) play('emotionalShock');
    else if (entering && /^c18_conduit/.test(id)) play('arcaneSurge');

    let amb = sc.fatmos || '';
    if (!amb) {
      if (memoryIds.test(id)) amb = 'memory';
      else if (sourceIds.test(id)) amb = 'source';
      else if (blizzardIds.test(id) && !sourceIds.test(id)) amb = 'blizzard';
      else if (battleIds.test(id) || /^c17_moisson|^c17_vortex|^c17_releves|^c17_lutte/.test(id)) amb = 'battlefield';
      else if (/^c18_conduit/.test(id)) amb = 'arcaneSurge';
      else amb = '';
    }
    if (amb === 'source') { host().classList.add('source', 'memory'); setAmbiance('source'); }
    else setAmbiance(amb || '');

    // Adieux : atténuer la bataille (respiration musicale déjà posée via mfade).
    if (/^c17_je_reviendrai|^c17_choix_adieu|^c17_adieu_/.test(id)) setAmbiance('');
  };

  wrapMusic();
  const prev = typeof render === 'function' ? render : null;
  if (prev) {
    render = window.render = function () {
      const r = prev.apply(this, arguments);
      try { applyScene(); } catch (e) { console.warn('[finale-atmos]', e); }
      return r;
    };
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ambiance && !partRaf) partRaf = requestAnimationFrame(loopParts); });

  window.SylviniaFinaleAtmos = { play, setAmbiance, clear, apply: applyScene };
})();
