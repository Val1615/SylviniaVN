/* Sylvinia Performance Monitor (v0.449, Projet Fluidité · étape A).
   Outil de diagnostic du mode développeur : FPS, temps de frame, frames longues, coût des modules instrumentés,
   canvas, particules, téléchargements, images gardées décodées, vidéos, scène, mode graphique, export JSON/texte.
   Rien ne tourne tant que le panneau est fermé (hors une pastille DEV vérifiée toutes les 1,5 s).
   Les métriques que le navigateur n’expose pas sont marquées « indisponible » ou « estimé ». */
(() => {
  'use strict';
  const P = window.SylviniaPerf; if (!P || window.SylviniaPerfMonitor) return;
  const POSKEY = 'sylvinia_perf_pos';
  const val = (n) => { try { return (0, eval)(n); } catch (_e) { return undefined; } };
  const ST = () => val('typeof state!=="undefined"?state:null') || {};
  const ver = () => { const b = document.querySelector('.menuUpdateBubble'); const m = b && /v0\.\d+/.exec(b.textContent || ''); return (window.SylviniaGameVersion) || (m && m[0]) || 'v0.449'; };
  const shadow = () => (window.BibliothequeAstrale && BibliothequeAstrale.racine) || null;
  const all = (sel) => { const out = Array.from(document.querySelectorAll(sel)); const r = shadow(); if (r) out.push(...r.querySelectorAll(sel)); return out; };

  /* ---------- Échantillonnage des frames (seulement panneau ouvert) ---------- */
  const N = 360; const FR = new Float32Array(N); let fi = 0, fn = 0, lastF = 0, raf = 0, longTotal = 0, framesTotal = 0;
  const sample = (t) => {
    raf = requestAnimationFrame(sample);
    if (lastF) { const d = t - lastF; FR[fi] = d; fi = (fi + 1) % N; if (fn < N) fn++; framesTotal++; if (d > 50) longTotal++; }
    lastF = t;
  };
  const frameStats = () => {
    if (!fn) return null;
    const a = Array.from(FR.subarray(0, fn)).sort((x, y) => x - y); const sum = a.reduce((s, x) => s + x, 0);
    const q = (p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
    return { n: fn, fps: Math.round(1000 / (sum / fn) * 10) / 10, mean: +(sum / fn).toFixed(2), p50: +q(.5).toFixed(2), p95: +q(.95).toFixed(2), p99: +q(.99).toFixed(2), max: +a[a.length - 1].toFixed(1), long50: a.filter((x) => x > 50).length };
  };
  // Tâches longues (Chrome) : API standard quand elle existe, sinon « indisponible ».
  let lt = { n: 0, ms: 0, ok: false }, loaf = { n: 0, ms: 0, ok: false }, poLT = null, poLoaf = null;
  const startPO = () => {
    try { if (PerformanceObserver.supportedEntryTypes.includes('longtask')) { poLT = new PerformanceObserver((l) => l.getEntries().forEach((e) => { lt.n++; lt.ms += e.duration; })); poLT.observe({ type: 'longtask', buffered: false }); lt.ok = true; } } catch (_e) {}
    try { if (PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')) { poLoaf = new PerformanceObserver((l) => l.getEntries().forEach((e) => { loaf.n++; loaf.ms += e.duration; })); poLoaf.observe({ type: 'long-animation-frame', buffered: false }); loaf.ok = true; } } catch (_e) {}
  };
  const stopPO = () => { try { poLT && poLT.disconnect(); poLoaf && poLoaf.disconnect(); } catch (_e) {} poLT = poLoaf = null; };

  /* ---------- Temps de rendu du moteur historique (enveloppe posée à l’ouverture seulement) ---------- */
  const wrapRender = () => {
    const r = val('typeof render==="function"?render:null'); if (!r || r.__perfWrap) return;
    const w = function () { if (!P.on) return r.apply(this, arguments); const t0 = performance.now(); try { return r.apply(this, arguments); } finally { P.add('moteur.render', performance.now() - t0); } };
    Object.keys(r).forEach((k) => { try { w[k] = r[k]; } catch (_e) {} });
    w.__perfWrap = true;
    window.__perfW = w; try { (0, eval)('render = window.__perfW'); } catch (_e) {} try { window.render = w; } catch (_e) {} delete window.__perfW;
  };

  /* ---------- Collecte ---------- */
  let lastSnapT = 0; const modWin = {};
  const modules = () => {
    const nowT = performance.now(); const dt = lastSnapT ? (nowT - lastSnapT) / 1000 : 0; lastSnapT = nowT;
    const out = {};
    P.modules.forEach((m, k) => {
      const w = modWin[k] || (modWin[k] = { n: 0, ms: 0 });
      if (dt > 0) { w.n = m.winN / dt; w.ms = m.win / dt; }
      out[k] = { appelsParS: +w.n.toFixed(1), msParS: +w.ms.toFixed(2), moyMs: m.n ? +(m.total / m.n).toFixed(3) : 0, maxMs: +m.max.toFixed(2), total: m.n };
      m.win = 0; m.winN = 0;
    });
    return out;
  };
  const media = () => {
    const vids = all('video'); const auds = Array.from(document.querySelectorAll('audio'));
    const playing = (m) => !m.paused && !m.ended && m.readyState > 2;
    return { videos: vids.length, videosActives: vids.filter(playing).length, videosActivesInvisibles: vids.filter((v) => playing(v) && !v.getClientRects().length).length, audios: auds.length, audiosActifs: auds.filter(playing).length };
  };
  const canvases = () => { const c = all('canvas'); return { total: c.length, actifs: c.filter((x) => x.width > 1 && x.height > 1 && x.getClientRects().length).length, pixelsMo: +(c.reduce((s, x) => s + x.width * x.height * 4, 0) / 1048576).toFixed(1) }; };
  const downloads = () => {
    const pre = window.SylviniaChapterPreload;
    if (!pre || !pre.stats) return { etat: 'indisponible' };
    const s = pre.stats(); const info = pre.heldInfo ? pre.heldInfo() : [];
    const bytes = info.reduce((t, x) => t + x.w * x.h * 4, 0);
    return { enCours: s.inflight, enFile: s.queued, chargementActif: !!(pre.active && pre.active()), echecs: s.failed, imagesGardees: s.held, poidsDecodeEstimeMo: +(bytes / 1048576).toFixed(1), note: 'préchargeur du Mode Histoire seulement ; les autres requêtes du navigateur ne sont pas visibles', limites: pre.limits ? pre.limits() : null };
  };
  const graph = () => {
    const reg = (window.BibliothequeAstrale && BibliothequeAstrale.reg) || {};
    return { interface: document.body.classList.contains('ui-biblio') ? 'Bibliothèque astrale' : 'Classique', effetsDuels: P.pref.get('sylvinia_fd_fx') === 'doux' ? 'doux' : 'intenses',
      reductionSysteme: P.media('(prefers-reduced-motion: reduce)'), animationsReduitesBiblio: !!reg.reduit, profil: 'non défini (profils prévus à l’étape E)', coupes: P.mutedList() };
  };
  const memory = () => { const m = performance.memory; return m ? { tasJsMo: +(m.usedJSHeapSize / 1048576).toFixed(1), tasJsLimiteMo: +(m.jsHeapSizeLimit / 1048576).toFixed(0), note: 'Chrome uniquement, approximatif' } : { etat: 'indisponible dans ce navigateur' }; };
  let domN = 0, domT = 0;
  const domNodes = () => { const t = performance.now(); if (t - domT > 3000) { domT = t; domN = document.getElementsByTagName('*').length + ((shadow() && shadow().querySelectorAll('*').length) || 0); } return domN; };
  const sceneInfo = () => { const s = ST(); const pre = window.SylviniaChapterPreload; let ch = ''; try { ch = pre && pre.chapterKey ? pre.chapterKey(s.scene) : ''; } catch (_e) {}
    const S = val('typeof S!=="undefined"?S:null'); const sc = S && S[s.scene];
    return { scene: s.scene || '', titre: sc ? [sc.title, sc.sub].filter(Boolean).join(' · ') : '', chapitre: ch || 'inconnu', duel: sc && sc.fduel ? sc.fduel : null, qte: !!(sc && sc.fqte) }; };

  let anomalies = [];
  const detect = (f, mods, md) => {
    const a = [];
    if (f && f.n > 60 && f.fps < 45) a.push(`FPS bas : ${f.fps}`);
    if (f && f.long50 > 5) a.push(`${f.long50} frames > 50 ms sur la fenêtre`);
    const mj = mods['adapter.majJeu']; if (mj && mj.appelsParS > 8) a.push(`Synchronisation Bibliothèque fréquente : ${mj.appelsParS}/s`);
    const q = mods['duels.qte']; if (q && q.moyMs > 2) a.push(`Tick QTE coûteux : ${q.moyMs} ms`);
    const tA = P.tasks.get('atmos.parts'), tD = P.tasks.get('duels.fx');
    if (tA && tA.active && tD && tD.active && (P.gauges.get('particules.atmos') || 0) && (P.gauges.get('particules.duels') || 0)) a.push('Deux systèmes de particules actifs en même temps (ambiance + duel)');
    if (md.videosActivesInvisibles) a.push(`${md.videosActivesInvisibles} vidéo(s) lue(s) hors écran`);
    anomalies = a; return a;
  };
  const snapshot = () => {
    const t0 = performance.now();
    const f = frameStats(); const mods = modules(); const md = media();
    const snap = {
      outil: 'Sylvinia Performance Monitor', version: ver(), date: new Date().toISOString(),
      navigateur: navigator.userAgent, appareil: { coeurs: navigator.hardwareConcurrency || 'indisponible', memoireGo: navigator.deviceMemory || 'indisponible', dpr: window.devicePixelRatio, ecran: `${screen.width}x${screen.height}`, fenetre: `${innerWidth}x${innerHeight}`, tactile: P.media('(pointer: coarse)'), orientation: (screen.orientation && screen.orientation.type) || 'indisponible' },
      scene: sceneInfo(), graphique: graph(),
      frames: f || { etat: 'pas encore de mesure' }, framesLonguesDepuisOuverture: longTotal, framesDepuisOuverture: framesTotal,
      tachesLongues: lt.ok ? { n: lt.n, ms: Math.round(lt.ms) } : { etat: 'indisponible' }, framesAnimationLongues: loaf.ok ? { n: loaf.n, ms: Math.round(loaf.ms) } : { etat: 'indisponible' },
      modules: mods, particules: { duels: P.gauges.get('particules.duels') || 0, ambiance: P.gauges.get('particules.atmos') || 0 },
      boucles: Object.fromEntries(Array.from(P.tasks.entries()).map(([k, t]) => [k, !!t.active])),
      canvas: canvases(), medias: md, telechargements: downloads(), memoire: memory(), noeudsDom: domNodes(),
    };
    snap.anomalies = detect(f, mods, md);
    snap.coutMoniteurMs = +(performance.now() - t0).toFixed(2);
    return snap;
  };

  /* ---------- Panneau ---------- */
  const CSS = `#svPerf{position:fixed;z-index:2147483600;top:8px;left:8px;width:min(300px,86vw);max-height:min(78vh,560px);overflow:auto;background:rgba(10,12,22,.86);color:#e9e2c8;border:1px solid rgba(216,189,120,.45);border-radius:8px;font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;box-shadow:0 4px 18px rgba(0,0,0,.45);touch-action:none;-webkit-user-select:none;user-select:none}
#svPerf header{display:flex;align-items:center;gap:6px;padding:6px 8px;cursor:move;background:rgba(216,189,120,.12);border-bottom:1px solid rgba(216,189,120,.25)}
#svPerf header b{flex:1;font:600 11px/1 Georgia,serif;letter-spacing:.04em;color:#f3e4b5}
#svPerf button{background:rgba(216,189,120,.1);border:1px solid rgba(216,189,120,.45);color:#f3e4b5;border-radius:5px;font:11px/1 ui-monospace,monospace;padding:5px 7px;min-height:26px;cursor:pointer}
#svPerf button.on{background:rgba(255,120,120,.25);border-color:#ff9a9a}
#svPerf .b{padding:6px 8px}#svPerf .r{display:flex;justify-content:space-between;gap:8px}#svPerf .r span:last-child{color:#fff;text-align:right}
#svPerf .h{margin-top:5px;color:#d8bd78;font-weight:600}#svPerf .w{color:#ffb0a0}#svPerf .row{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
#svPerf.mini .b{display:none}#svPerf.mini{width:auto}
#svPerfPill{position:fixed;z-index:2147483500;left:8px;bottom:8px;padding:6px 10px;border-radius:999px;border:1px solid rgba(216,189,120,.55);background:rgba(11,13,24,.8);color:#f3e4b5;font:600 11px/1 ui-monospace,monospace;cursor:pointer;opacity:.8}`;
  let el = null, body = null, timer = 0, mini = false;
  const row = (k, v, warn) => `<div class="r${warn ? ' w' : ''}"><span>${k}</span><span>${v}</span></div>`;
  const draw = () => {
    if (!el || document.hidden) return;
    const t0 = performance.now();
    const s = snapshot(); lastSnap = s;
    if (mini) { el.querySelector('header b').textContent = s.frames.fps ? `⏱ ${s.frames.fps} FPS · p95 ${s.frames.p95} ms` : '⏱ Perf'; return; }
    el.querySelector('header b').textContent = 'Sylvinia Performance Monitor';
    const f = s.frames; let h = '';
    h += row('Scène', `${s.scene.scene || '—'}${s.scene.duel ? ' · ' + s.scene.duel : ''}${s.scene.qte ? ' · QTE' : ''}`) + row('Chapitre', s.scene.chapitre);
    h += `<div class="h">Images (fenêtre ${f.n || 0} frames)</div>`;
    if (f.n) h += row('FPS estimés', f.fps, f.fps < 45) + row('Frame moy. / médiane', `${f.mean} / ${f.p50} ms`) + row('p95 / p99 / max', `${f.p95} / ${f.p99} / ${f.max} ms`, f.p95 > 34) + row('Frames > 50 ms', `${f.long50} (total ${s.framesLonguesDepuisOuverture})`, f.long50 > 5);
    h += row('Tâches longues', s.tachesLongues.etat || `${s.tachesLongues.n} · ${s.tachesLongues.ms} ms`);
    h += '<div class="h">Modules (ms/s · appels/s · max)</div>';
    const names = { 'moteur.render': 'Rendu moteur historique', 'adapter.majJeu': 'Synchro Bibliothèque', 'atmos.parts': 'Effets d’ambiance', 'duels.fx': 'Effets des duels', 'duels.qte': 'Tick QTE' };
    Object.keys(names).forEach((k) => { const m = s.modules[k]; h += row(names[k], m ? `${m.msParS} · ${m.appelsParS} · ${m.maxMs}` : 'pas d’appel'); });
    h += '<div class="h">Ressources</div>';
    h += row('Canvas actifs / total', `${s.canvas.actifs} / ${s.canvas.total} (${s.canvas.pixelsMo} Mo px)`) + row('Particules duel / ambiance', `${s.particules.duels} / ${s.particules.ambiance}`);
    h += row('Vidéos actives / total', `${s.medias.videosActives} / ${s.medias.videos}`, s.medias.videosActivesInvisibles) + row('Audios actifs', s.medias.audiosActifs);
    const d = s.telechargements; h += d.etat ? row('Téléchargements', d.etat) : row('Téléchargements en cours / file', `${d.enCours} / ${d.enFile}`) + row('Images gardées décodées', `${d.imagesGardees} · ≈${d.poidsDecodeEstimeMo} Mo (estimé)`);
    h += row('Mémoire JS', s.memoire.etat || `${s.memoire.tasJsMo} Mo (approx.)`) + row('Nœuds DOM', s.noeudsDom);
    h += row('Mode graphique', `${s.graphique.interface} · effets ${s.graphique.effetsDuels}${s.graphique.reductionSysteme || s.graphique.animationsReduitesBiblio ? ' · réduit' : ''}`);
    h += row('Coût du moniteur', `${(performance.now() - t0).toFixed(2)} ms / rafraîchissement`);
    if (s.anomalies.length) h += '<div class="h w">Anomalies</div>' + s.anomalies.map((a) => `<div class="w">• ${a}</div>`).join('');
    h += '<div class="h">Isoler une famille d’effets (temporaire)</div><div class="row">' +
      [['duels', 'Particules duels'], ['atmos', 'Particules ambiance'], ['css', 'Animations CSS']].map(([k, l]) => `<button data-perf-mute="${k}" class="${P.muted(k) ? 'on' : ''}">${P.muted(k) ? '✕ ' : ''}${l}</button>`).join('') + '</div>';
    h += '<div class="row"><button data-perf="json">Exporter JSON</button><button data-perf="txt">Copier texte</button><button data-perf="reset">Remettre à zéro</button></div>';
    body.innerHTML = h;
  };
  let lastSnap = null;
  const cssMute = (on) => {
    const id = 'svPerfCssMute'; const rules = '*,*::before,*::after{animation-play-state:paused!important}';
    [document.head, shadow()].forEach((root) => { if (!root) return; let st = root.querySelector ? root.querySelector('#' + id) : null;
      if (on && !st) { st = document.createElement('style'); st.id = id; st.textContent = rules; root.appendChild(st); } else if (!on && st) st.remove(); });
  };
  const text = (s) => {
    const L = [`${s.outil} · ${s.version} · ${s.date}`, `Navigateur : ${s.navigateur}`, `Appareil : ${JSON.stringify(s.appareil)}`, `Scène : ${s.scene.scene} (${s.scene.chapitre}) ${s.scene.titre}`,
      `Graphique : ${JSON.stringify(s.graphique)}`, `Frames : ${JSON.stringify(s.frames)}`, `Tâches longues : ${JSON.stringify(s.tachesLongues)}`];
    Object.entries(s.modules).forEach(([k, m]) => L.push(`Module ${k} : ${m.msParS} ms/s, ${m.appelsParS} appels/s, moy ${m.moyMs} ms, max ${m.maxMs} ms`));
    L.push(`Canvas : ${JSON.stringify(s.canvas)}`, `Particules : ${JSON.stringify(s.particules)}`, `Médias : ${JSON.stringify(s.medias)}`, `Téléchargements : ${JSON.stringify(s.telechargements)}`, `Mémoire : ${JSON.stringify(s.memoire)}`, `Anomalies : ${s.anomalies.join(' | ') || 'aucune'}`);
    return L.join('\n');
  };
  const exportJson = () => {
    const s = snapshot(); const blob = new Blob([JSON.stringify(s, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `sylvinia-perf-${s.version}-${(s.scene.scene || 'menu')}-${Date.now()}.json`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return s;
  };
  const savePos = () => { try { P.pref.set(POSKEY, JSON.stringify({ x: el.offsetLeft, y: el.offsetTop, mini })); } catch (_e) {} };
  const open = () => {
    if (el) return;
    if (!document.getElementById('svPerfCss')) { const st = document.createElement('style'); st.id = 'svPerfCss'; st.textContent = CSS; document.head.appendChild(st); }
    el = document.createElement('div'); el.id = 'svPerf'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Sylvinia Performance Monitor');
    el.innerHTML = '<header><b>Sylvinia Performance Monitor</b><button data-perf="mini" title="Replier">▁</button><button data-perf="close" title="Fermer">✕</button></header><div class="b"></div>';
    body = el.querySelector('.b'); document.body.appendChild(el);
    try { const p = JSON.parse(P.pref.get(POSKEY) || 'null'); if (p) { el.style.left = Math.max(0, Math.min(innerWidth - 60, p.x)) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - 30, p.y)) + 'px'; mini = !!p.mini; el.classList.toggle('mini', mini); } } catch (_e) {}
    // déplacement (souris et doigt)
    const hd = el.querySelector('header'); let drag = null;
    hd.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = { x: e.clientX - el.offsetLeft, y: e.clientY - el.offsetTop }; try { hd.setPointerCapture(e.pointerId); } catch (_e) {} });
    hd.addEventListener('pointermove', (e) => { if (!drag) return; el.style.left = Math.max(0, Math.min(innerWidth - 60, e.clientX - drag.x)) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - 30, e.clientY - drag.y)) + 'px'; });
    hd.addEventListener('pointerup', () => { if (drag) { drag = null; savePos(); } });
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const b = e.target.closest('button'); if (!b) return;
      const m = b.dataset.perfMute; if (m) { const on = !P.muted(m); P.mute(m, on); if (m === 'css') cssMute(on); draw(); return; }
      const a = b.dataset.perf;
      if (a === 'close') close();
      else if (a === 'mini') { mini = !mini; el.classList.toggle('mini', mini); savePos(); draw(); }
      else if (a === 'json') exportJson();
      else if (a === 'txt') { const t = text(snapshot()); try { navigator.clipboard.writeText(t); b.textContent = 'Copié ✓'; } catch (_e) { b.textContent = 'Copie impossible'; } }
      else if (a === 'reset') { P.resetStats(); fn = 0; fi = 0; longTotal = 0; framesTotal = 0; lt = { n: 0, ms: 0, ok: lt.ok }; loaf = { n: 0, ms: 0, ok: loaf.ok }; draw(); }
    });
    ['pointerdown', 'touchstart', 'mousedown'].forEach((t) => el.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    P.on = true; wrapRender(); startPO(); lastF = 0; raf = requestAnimationFrame(sample);
    timer = setInterval(draw, 333); setTimeout(draw, 50);
    P.task('perf.monitor', { pause: () => { cancelAnimationFrame(raf); raf = 0; lastF = 0; }, resume: () => { if (el && !raf) { lastF = 0; raf = requestAnimationFrame(sample); } } }).active = true;
    pill();
  };
  const close = () => {
    if (!el) return;
    clearInterval(timer); timer = 0; cancelAnimationFrame(raf); raf = 0; stopPO();
    ['duels', 'atmos', 'css'].forEach((k) => { if (P.muted(k)) P.mute(k, false); }); cssMute(false);
    P.on = false; P.resetStats(); el.remove(); el = body = null; fn = 0; fi = 0; P.setActive('perf.monitor', false); pill();
  };
  /* Pastille DEV : visible en mode développeur, dans les deux interfaces. */
  let pillEl = null;
  const pill = () => {
    const on = !!ST().devMode && !el;
    if (on && !pillEl) { pillEl = document.createElement('button'); pillEl.id = 'svPerfPill'; pillEl.type = 'button'; pillEl.textContent = '⏱ Perf'; pillEl.title = 'Sylvinia Performance Monitor (DEV)';
      pillEl.addEventListener('click', (e) => { e.stopPropagation(); open(); });
      if (!document.getElementById('svPerfCss')) { const st = document.createElement('style'); st.id = 'svPerfCss'; st.textContent = CSS; document.head.appendChild(st); }
      document.body.appendChild(pillEl); }
    if (pillEl) pillEl.hidden = !on;
  };
  setInterval(() => { if (!document.hidden) pill(); }, 1500);
  window.SylviniaPerfMonitor = { open, close, toggle: () => (el ? close() : open()), isOpen: () => !!el, snapshot, text: () => text(snapshot()), exportJson };
  try { if (/[?&]perf=1\b/.test(location.search)) setTimeout(open, 800); } catch (_e) {}
})();
