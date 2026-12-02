/* Coupe la musique de fond dès qu’une vidéo avec du son démarre,
   et la reprend (ou laisse la piste de la scène suivante prendre le relais)
   à la fin, si on la passe, ou si elle échoue. Les vidéos muettes ne touchent à rien. */
(() => {
  'use strict';

  const FADE_OUT = 400;
  const FADE_IN = 550;
  const musicEl = () => document.getElementById('music');
  const sliderVolume = () => {
    const el = document.getElementById('volume');
    const v = el ? parseFloat(el.value || '0.65') : 0.65;
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.65;
  };
  const musicWanted = () => !(typeof state !== 'undefined' && state && state.musicOn === false);

  let held = false;
  let refs = 0;
  let token = 0;
  let fadeT = 0;
  let saved = { key: '', time: 0, src: '' };
  let wantedKey = '';
  let videos = new Set();

  const stopFade = () => { if (fadeT) { clearInterval(fadeT); fadeT = 0; } };

  const fadeTo = (target, ms, then) => {
    const m = musicEl();
    stopFade();
    if (!m) { then && then(); return; }
    const from = m.volume;
    const t0 = Date.now();
    const dur = Math.max(80, ms || 400);
    fadeT = setInterval(() => {
      const p = Math.min(1, (Date.now() - t0) / dur);
      try { m.volume = from + (target - from) * p; } catch (_e) { /* volume bloqué */ }
      if (p >= 1) {
        stopFade();
        try { m.volume = target; } catch (_e) { /* volume bloqué */ }
        then && then();
      }
    }, 40);
  };

  const snapshot = () => {
    const m = musicEl();
    saved = {
      key: (m && m.dataset.currentKey) || '',
      time: (m && !Number.isNaN(m.currentTime)) ? m.currentTime : 0,
      src: (m && (m.dataset.currentSrc || m.currentSrc)) || '',
    };
    wantedKey = '';
  };

  const hold = () => {
    refs += 1;
    if (held) return;
    held = true;
    const mine = ++token;
    snapshot();
    const m = musicEl();
    if (!m || m.paused) return;
    fadeTo(0, FADE_OUT, () => {
      if (mine !== token || !held) return;
      try { m.pause(); } catch (_e) { /* déjà en pause */ }
    });
  };

  const resumeNow = () => {
    const m = musicEl();
    if (!m || !musicWanted()) {
      if (m) try { m.volume = sliderVolume(); } catch (_e) { /* volume bloqué */ }
      return;
    }
    const st = (typeof state !== 'undefined') ? state : null;
    const sc = st && typeof S !== 'undefined' && S[st.scene];
    const nextKey = wantedKey || (sc && sc.music) || saved.key || '';
    try { m.volume = 0; } catch (_e) { /* volume bloqué */ }
    const same = nextKey && m.dataset.currentKey === nextKey;
    if (same && saved.time > 0.05) {
      try { m.currentTime = saved.time; } catch (_e) { /* currentTime indisponible */ }
    }
    if (nextKey && typeof playMusic === 'function') {
      const prevHeld = held;
      held = false;
      try { playMusic(nextKey); } finally { held = prevHeld; }
    } else if (m.src) {
      m.play().catch(() => {});
    }
    if (same && saved.time > 0.05) {
      try { m.currentTime = saved.time; } catch (_e) { /* currentTime indisponible */ }
    }
    fadeTo(sliderVolume(), FADE_IN);
  };

  const release = () => {
    refs = Math.max(0, refs - 1);
    if (refs > 0) return;
    if (!held) return;
    token += 1;
    held = false;
    stopFade();
    resumeNow();
    wantedKey = '';
  };

  const forceRelease = () => {
    refs = 0;
    if (!held) {
      const m = musicEl();
      if (m && m.volume < 0.05 && musicWanted()) try { m.volume = sliderVolume(); } catch (_e) { /* volume bloqué */ }
      return;
    }
    token += 1;
    held = false;
    stopFade();
    resumeNow();
    wantedKey = '';
  };

  /* Bloque playMusic pendant la retenue, en mémorisant la clé demandée (relais de la scène suivante). */
  const intercept = (key) => {
    if (!held) return false;
    if (key) wantedKey = key;
    const m = musicEl();
    if (m && !m.paused) {
      try { m.pause(); m.volume = 0; } catch (_e) { /* déjà en pause */ }
    }
    return true;
  };

  const sounding = (v) => v && !v.muted && v.volume > 0.001 && !v.hasAttribute('muted');

  const watch = (v) => {
    if (!v || v._svHoldBound) return;
    v._svHoldBound = true;
    const enter = () => { if (!sounding(v) || videos.has(v)) return; videos.add(v); hold(); };
    const leave = () => {
      if (!videos.has(v)) return;
      /* Un seek peut déclencher pause : on attend un instant avant de relâcher. */
      setTimeout(() => {
        if (!videos.has(v)) return;
        if (!v.paused && !v.ended && sounding(v)) return;
        videos.delete(v);
        release();
      }, 80);
    };
    v.addEventListener('play', enter);
    v.addEventListener('playing', enter);
    v.addEventListener('ended', leave);
    v.addEventListener('pause', leave);
    v.addEventListener('error', leave);
    v.addEventListener('emptied', leave);
  };

  const scan = (root) => {
    (root || document).querySelectorAll && (root || document).querySelectorAll('video').forEach(watch);
  };

  const onPlay = (ev) => {
    const t = ev.target;
    if (t && t.tagName === 'VIDEO') watch(t);
    if (t && t.id === 'music' && held) {
      try { t.pause(); t.volume = 0; } catch (_e) { /* déjà en pause */ }
    }
  };

  document.addEventListener('play', onPlay, true);
  document.addEventListener('playing', onPlay, true);

  const hookPlayMusic = () => {
    if (typeof playMusic !== 'function' || playMusic.__svHold) return;
    const prev = playMusic;
    playMusic = window.playMusic = function (key) {
      if (intercept(key)) return undefined;
      return prev.apply(this, arguments);
    };
    playMusic.__svHold = true;
  };
  hookPlayMusic();
  setTimeout(hookPlayMusic, 0);
  setTimeout(hookPlayMusic, 500);

  const obs = new MutationObserver((muts) => {
    muts.forEach((m) => m.addedNodes && m.addedNodes.forEach((n) => {
      if (n.nodeType !== 1) return;
      if (n.tagName === 'VIDEO') watch(n);
      else if (n.querySelectorAll) n.querySelectorAll('video').forEach(watch);
    }));
  });
  try { obs.observe(document.documentElement, { childList: true, subtree: true }); } catch (_e) { /* ignore */ }
  scan(document);

  window.SylviniaMusicHold = {
    hold, release, forceRelease, intercept,
    active: () => held,
    stats: () => ({ held, refs, saved, wantedKey }),
  };
})();
