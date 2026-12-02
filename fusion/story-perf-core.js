/* Sylvinia · Projet Fluidité (v0.449, étape A) · noyau partagé de performance.
   - Réglages en cache (matchMedia, préférences locales) : lus une fois, rafraîchis sur changement réel.
   - Dimensions en cache (ResizeObserver regroupé + resize/orientation/pliage du Fold).
   - Cycle de vie des boucles (arrière-plan, garde de scène pour les tâches différées).
   - Instrumentation ultra légère : rien n’est mesuré tant que le moniteur n’est pas ouvert (SylviniaPerf.on === false).
   Aucun asset, aucune règle de jeu, aucune durée de QTE n’est modifié ici. */
(() => {
  'use strict';
  if (window.SylviniaPerf) return;
  const now = () => performance.now();

  /* ---------- Requêtes média en cache ---------- */
  const MQ = new Map();
  const media = (q) => {
    let e = MQ.get(q);
    if (!e) {
      e = { mql: null, matches: false };
      try { e.mql = window.matchMedia(q); e.matches = !!e.mql.matches; const on = (ev) => { e.matches = !!ev.matches; emit('settings:changed', { media: q }); };
        if (e.mql.addEventListener) e.mql.addEventListener('change', on); else if (e.mql.addListener) e.mql.addListener(on); } catch (_e) {}
      MQ.set(q, e);
    }
    return e.matches;
  };

  /* ---------- Préférences locales en cache (lecture unique, écriture immédiate) ---------- */
  const PREF = new Map();
  const pref = {
    get(k, d) {
      if (!PREF.has(k)) { let v = null; try { v = localStorage.getItem(k); } catch (_e) {} PREF.set(k, v); }
      const v = PREF.get(k); return v === null || v === undefined ? (d === undefined ? null : d) : v;
    },
    set(k, v) { PREF.set(k, v === null ? null : String(v)); try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, String(v)); } catch (_e) {} emit('settings:changed', { key: k }); },
    forget(k) { if (k) PREF.delete(k); else PREF.clear(); },
  };
  // Un autre onglet (ou un outil) modifie le stockage : on invalide la clé concernée.
  window.addEventListener('storage', (e) => { if (e.key) PREF.delete(e.key); else PREF.clear(); emit('settings:changed', { key: e.key }); });

  /* ---------- Dimensions en cache ---------- */
  // { cw, ch : clientWidth/Height ; bw, bh : boîte affichée (getBoundingClientRect) ; vis : rendu visible }
  const SIZES = new WeakMap(); const WATCHED = new Set(); let ro = null, sizeEpoch = 0;
  const measureEl = (el) => { const r = el.getBoundingClientRect(); return { cw: el.clientWidth, ch: el.clientHeight, bw: r.width, bh: r.height, vis: el.getClientRects().length > 0 }; };
  const flushSizes = () => { sizeEpoch++; WATCHED.forEach((el) => { if (!el.isConnected) { WATCHED.delete(el); SIZES.delete(el); try { ro && ro.unobserve(el); } catch (_e) {} } else SIZES.set(el, measureEl(el)); }); };
  let flushT = 0;
  const scheduleFlush = () => { if (flushT) return; flushT = requestAnimationFrame(() => { flushT = 0; flushSizes(); }); };
  try { ro = new ResizeObserver(scheduleFlush); } catch (_e) { ro = null; }
  window.addEventListener('resize', scheduleFlush, { passive: true });
  window.addEventListener('orientationchange', scheduleFlush, { passive: true });
  try { screen.orientation && screen.orientation.addEventListener('change', scheduleFlush); } catch (_e) {}
  try { window.visualViewport && window.visualViewport.addEventListener('resize', scheduleFlush, { passive: true }); } catch (_e) {}
  const size = (el) => {
    if (!el) return null;
    let s = SIZES.get(el);
    if (!s || !ro) { s = measureEl(el); SIZES.set(el, s); if (ro && !WATCHED.has(el)) { WATCHED.add(el); try { ro.observe(el); } catch (_e) {} } }
    return s;
  };
  const invalidateSize = (el) => { if (el) SIZES.delete(el); else scheduleFlush(); };

  /* ---------- Cycle de vie ---------- */
  // Jeton de scène : une tâche différée créée pour une scène ne touche pas la suivante.
  // v0.452 : lecteur compilé une seule fois (portée globale) au lieu d’un eval à chaque appel
  let lireScene = null;
  const sceneNow = () => { try { if (!lireScene) lireScene = new Function('return typeof state!=="undefined"&&state?state.scene:""'); return lireScene() || ''; } catch (_e) { return ''; } };
  const later = (ms, fn) => { const sc = sceneNow(); return setTimeout(() => { if (sceneNow() === sc) fn(); }, ms); };
  const TASKS = new Map(); // nom -> { resume, pause, active }
  const task = (name, h) => { const t = Object.assign({ active: false }, h); TASKS.set(name, t); return t; };
  const setActive = (name, on) => { const t = TASKS.get(name); if (t) t.active = !!on; else TASKS.set(name, { active: !!on }); };
  document.addEventListener('visibilitychange', () => {
    const hid = document.hidden;
    TASKS.forEach((t) => { try { if (hid) t.pause && t.pause(); else t.resume && t.resume(); } catch (_e) {} });
    emit(hid ? 'app:hidden' : 'app:visible', {});
  });

  /* ---------- Événements internes (léger) ---------- */
  const L = new Map();
  const onEv = (n, f) => { if (!L.has(n)) L.set(n, new Set()); L.get(n).add(f); return () => L.get(n).delete(f); };
  function emit(n, d) { const s = L.get(n); if (s) s.forEach((f) => { try { f(d); } catch (_e) {} }); }

  /* ---------- Instrumentation ---------- */
  const MOD = new Map();    // module -> { n, total, max, win:[...] }
  const GAUGE = new Map();  // jauge -> valeur
  const MUTED = new Set();  // familles d’effets coupées temporairement par le moniteur
  const P = {
    on: false,
    now,
    media, pref, size, invalidateSize, sizeEpoch: () => sizeEpoch,
    later, sceneNow, task, setActive, tasks: TASKS,
    onEv, emit,
    add(mod, ms) { if (!P.on) return; let m = MOD.get(mod); if (!m) { m = { n: 0, total: 0, max: 0, win: 0, winN: 0 }; MOD.set(mod, m); } m.n++; m.total += ms; m.win += ms; m.winN++; if (ms > m.max) m.max = ms; },
    time(mod, fn, self, args) { if (!P.on) return fn.apply(self, args); const t0 = now(); try { return fn.apply(self, args); } finally { P.add(mod, now() - t0); } },
    gauge(k, v) { GAUGE.set(k, v); },
    count(k, d) { if (!P.on) return; GAUGE.set(k, (GAUGE.get(k) || 0) + (d || 1)); },
    modules: MOD, gauges: GAUGE,
    muted: (fam) => MUTED.has(fam),
    mute(fam, on) { if (on) MUTED.add(fam); else MUTED.delete(fam); emit('perf:mute', { fam, on: !!on }); },
    mutedList: () => Array.from(MUTED),
    resetStats() { MOD.clear(); ['adapter.majJeu.n', 'moteur.render.n'].forEach((k) => GAUGE.delete(k)); },
  };
  window.SylviniaPerf = P;

  /* ---------- v0.453 (étape E) · bus d'événements internes ----------
     Branché sur l'existant sans le remplacer : les modules continuent de s'appeler comme avant, ils annoncent en plus
     ce qui se passe. Aucun coût quand personne n'écoute (une recherche dans une Map).
     scene:enter / scene:exit / scene:rendered, ui:ready / ui:changed, duel:start / duel:update / duel:end,
     qte:start / qte:tick / qte:end, settings:changed, cinematic:start / cinematic:end, perf:profile. */
  const EVENTS = ['scene:enter', 'scene:exit', 'scene:rendered', 'ui:ready', 'ui:changed', 'duel:start', 'duel:update', 'duel:end',
    'qte:start', 'qte:tick', 'qte:end', 'settings:changed', 'cinematic:start', 'cinematic:end', 'perf:profile', 'app:hidden', 'app:visible'];
  const HIST = [];
  const busEmit = (n, d) => { if (P.on) { HIST.push({ n, t: Math.round(now()) }); if (HIST.length > 60) HIST.shift(); P.count('bus.' + n); } emit(n, d); };
  window.SylviniaBus = {
    on: onEv,
    off: (n, f) => { const s = L.get(n); if (s) s.delete(f); },
    once: (n, f) => { const off = onEv(n, (d) => { off(); f(d); }); return off; },
    emit: busEmit,
    events: () => EVENTS.slice(),
    listeners: (n) => (L.get(n) ? L.get(n).size : 0),
    history: () => HIST.slice(),
  };

  /* ---------- v0.453 (étape E) · passe de mise en page de l'interface classique ----------
     Une dizaine de correctifs historiques recalculent la mise en page de l'écran classique (réserve de scène, colonnes,
     boîte de dialogue, HUD des valeurs) après chaque rendu, chacun avec ses propres minuteurs (3 à 5 par rendu et par
     correctif). Ils passent désormais par ce planificateur : mêmes fonctions, mêmes délais, mais
     - une demande déjà en attente au même moment n'est pas doublée (plusieurs rendus rapprochés = une passe) ;
     - les correctifs dus à la même échéance tournent dans une seule passe, dans leur ordre d'installation ;
     - tant que la Bibliothèque astrale recouvre l'interface classique (qui est alors en display:none), rien n'est
       calculé ; tout est recalculé dès qu'elle redevient visible (QTE du moteur, bascule en Classique). */
  const CL = (() => {
    const ORDER = new Map(); let seq = 0;            // fonction -> rang d'installation
    const due = new Map();                           // fonction -> échéances en attente (ms, horloge performance)
    const dirty = new Set(); let raf = 0, timer = 0, timerAt = 0;
    const stats = { demandes: 0, executions: 0, fusionnees: 0, differees: 0 };
    const hidden = () => { const b = document.body; return !!(b && b.classList.contains('ui-biblio') && !b.classList.contains('ba-passe')); };
    const rank = (f) => { if (!ORDER.has(f)) ORDER.set(f, ++seq); return ORDER.get(f); };
    const runList = (list) => {
      if (hidden()) { list.forEach((f) => dirty.add(f)); stats.differees += list.length; return; }
      list.sort((a, b) => rank(a) - rank(b));
      for (const f of list) { stats.executions++; try { f(); } catch (e) { try { console.warn('[SylviniaClassicLayout]', e); } catch (_e) {} } }
    };
    const arm = () => {
      let next = Infinity; due.forEach((arr) => arr.forEach((t) => { if (t < next) next = t; }));
      if (next === Infinity) { if (timer) { clearTimeout(timer); timer = 0; } return; }
      if (timer && timerAt <= next) return;
      if (timer) clearTimeout(timer);
      timerAt = next; timer = setTimeout(fire, Math.max(0, next - now()));
    };
    const fire = () => {
      timer = 0; const t = now() + 2, list = [];
      due.forEach((arr, f) => { const rest = arr.filter((x) => x > t); if (rest.length !== arr.length) list.push(f); if (rest.length) due.set(f, rest); else due.delete(f); });
      if (list.length) runList(list);
      arm();
    };
    const frameList = new Set();
    const onFrame = () => { raf = 0; const list = Array.from(frameList); frameList.clear(); runList(list); };
    /* plan(fn, [0 = image suivante, puis délais en ms]) */
    const plan = (f, delays) => {
      if (typeof f !== 'function') return;
      rank(f); stats.demandes++;
      const t0 = now(); let arr = due.get(f) || [];
      (delays || [0]).forEach((d) => {
        if (!d) { if (frameList.has(f)) stats.fusionnees++; frameList.add(f); if (!raf) raf = requestAnimationFrame(onFrame); return; }
        const at = t0 + d;
        // même correctif déjà attendu à moins de 12 ms près : une seule exécution
        if (arr.some((x) => Math.abs(x - at) < 12)) { stats.fusionnees++; return; }
        arr.push(at);
      });
      if (arr.length) due.set(f, arr);
      arm();
    };
    // l'interface classique redevient visible : on rattrape tout ce qui a été différé, avec les mêmes délais qu'après un rendu
    let wasHidden = null;
    const watch = () => {
      const b = document.body; if (!b) return setTimeout(watch, 50);
      wasHidden = hidden();
      new MutationObserver(() => { const h = hidden(); if (h === wasHidden) return; wasHidden = h;
        if (!h && dirty.size) { const list = Array.from(dirty); dirty.clear(); list.forEach((f) => plan(f, [0, 60, 240])); } })
        .observe(b, { attributes: true, attributeFilter: ['class'] });
    };
    watch();
    return { plan, hidden, stats: () => Object.assign({ enAttente: due.size + frameList.size, differesEnAttente: dirty.size, correctifs: ORDER.size }, stats) };
  })();
  window.SylviniaClassicLayout = CL;
})();
