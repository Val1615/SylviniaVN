/* Mode Histoire · écran de chargement de chapitre (tous les chapitres, y compris à la reprise d'une sauvegarde).
   Par défaut il charge le chapitre EN ENTIER (fonds, images clés, sprites, musiques) avec une progression réelle
   (fichiers et Mo). « Commencer tout de suite » lance la lecture ; la suite se charge alors en arrière-plan.
   Réseau mobile ou économie de données : rien n'est imposé, une petite proposition apparaît.
   v0.450 (Projet Fluidité, étape B) : une seule file à 4 niveaux de priorité (P1 scène courante, P2 scènes imminentes
   sur le chemin suivi, P3 reste atteignable du chapitre, P4 branches non prises et scènes passées), concurrence
   adaptative (écran de chargement 3 à 4, lecture 2 dont 1 seule pour P3/P4, suspension des non-essentiels pendant
   QTE, combats critiques, cinématique, générique et transitions de combat), jetons de session au changement de chapitre,
   progression par compteurs incrémentaux affichée 8 fois par seconde, nouvelle tentative des fichiers annulés ou en
   échec, cache d'images décodées borné en poids estimé (largeur × hauteur × 4) avec un LRU pondéré par la priorité.
   Mémoire : au changement de chapitre, les images décodées du chapitre précédent sont relâchées, SAUF celles que le
   nouveau chapitre réutilise (elles ne sont ni relâchées ni rechargées, et comptent comme déjà chargées).
   Aucun fichier n'est modifié ; l'audio n'est jamais touché. Désactivation : ?nopreload=1 ou localStorage sylvinia_nopreload=1. */
(() => {
  'use strict';
  if (window.SylviniaChapterPreload) return;

  const STALL_MS = 15000;      // un fichier sans aucun octet reçu pendant 15 s est abandonné
  const FILE_MAX_MS = 90000;   // durée maximale d'un fichier
  const NOPROGRESS_MS = 25000; // plus aucun octet reçu nulle part : l'écran se lève
  const CAP_MS = 180000;       // durée maximale de l'écran
  const LOOKAHEAD = 12;        // scènes « imminentes » (P2) sur le chemin suivi
  const HOLD_SCENES = 8;       // scènes dont les images sont gardées décodées (courante + 7 suivantes)
  const DECODE_MAX = 2;        // décodages simultanés (1 pendant une suspension)
  const RESUME_MS = 1500;      // après « Commencer tout de suite » : P3/P4 reprennent après ce délai
  const RETRY_MS = 30000;      // un fichier en échec peut être retenté une fois après ce délai
  const PAINT_MS = 125;        // rafraîchissement de la progression : 8 fois par seconde
  const AVG_BYTES = 2.6e6;     // repli
  /* poids moyens mesurés par extension (png ≈ 1,6 Mo, mp3 ≈ 4,5 Mo, webp ≈ 0,34 Mo, jpg ≈ 0,2 Mo) : sert à l'estimation avant réception */
  const guess = (u) => { const m = /\.(png|mp3|webp|jpe?g|ogg|wav|m4a)(\?|$)/i.exec(u); const e = m ? m[1].toLowerCase() : ''; return e === 'png' ? 1.6e6 : e === 'mp3' ? 4.5e6 : e === 'webp' ? 0.34e6 : /jpe?g/.test(e) ? 0.21e6 : AVG_BYTES; };

  const LOADED = new Map();    // url -> octets, fichiers entièrement récupérés dans cette session (cache HTTP)
  const FAILED = new Map();    // url -> { n: échecs, at: date du dernier }
  const INFLIGHT = new Map();  // url -> { ac, prio, why } : téléchargements en cours (un seul par url)
  const PROG = new Map();      // url -> octets déjà reçus d'un fichier en cours
  const Q = new Map();         // url -> { url, kind, prio, seq } : file unique, sans doublon
  const HELD = new Map();      // url -> { im, w, h, bytes, prio, used } : images gardées décodées
  const NOFIT = new Map();     // url -> priorité au moment où l'image a été évincée faute de place
  const SIZE = new Map();      // url -> taille connue
  const stats = { shown: 0, loaded: 0, failed: 0, skipped: 0, capped: 0, changes: 0, released: 0, last: null, ms: 0, aborted: 0, retried: 0, peak: 0, decoded: 0, evicted: 0 };
  let lastKey = '', lastScene = '', overlay = null, ask = null, askT = 0, run = null, session = 0;
  let mode = 'play', lowAfter = 0, pumpT = 0, lastByteAt = Date.now(), useSeq = 0;
  let CUR = new Map(), HOLD = new Set();   // priorités de la scène courante, images à garder décodées

  const params = (() => { try { return new URLSearchParams(location.search); } catch (_e) { return new URLSearchParams(''); } })();
  const disabled = () => { if (params.has('nopreload')) return true; try { return localStorage.getItem('sylvinia_nopreload') === '1'; } catch (_e) { return false; } };
  const conn = () => navigator.connection || {};
  const lite = () => { const c = conn(); return !!c.saveData || c.type === 'cellular' || /^(slow-2g|2g|3g)$/.test(c.effectiveType || ''); };
  const reduced = () => {
    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (_e) {}
    try { return !!(window.BibliothequeAstrale && BibliothequeAstrale.reg && BibliothequeAstrale.reg.reduit); } catch (_e) { return false; }
  };
  const urlOf = (k) => { try { if (!k) return ''; return (typeof A !== 'undefined' && A[k]) || (typeof CODEX_IMAGES !== 'undefined' && CODEX_IMAGES[k] && CODEX_IMAGES[k].src) || ''; } catch (_e) { return ''; } };
  const kindOf = (u) => (/\.(mp3|ogg|wav|m4a|aac)(\?|$)/i.test(u) ? 'audio' : /\.(mp4|webm)(\?|$)/i.test(u) ? 'video' : 'img');
  const mo = (b) => (b / 1e6 >= 10 ? Math.round(b / 1e6) : Math.round(b / 1e5) / 10);

  /* ── Chapitres ── */
  const SKIP = new Set(['duel', 'ending']);
  const chapterKey = (id) => {
    if (!id || SKIP.has(id)) return '';
    if (/^c10g_/.test(id)) return 'Chapitre X-G';   // l'étiquette du moteur retombe sur « Chapitre I » pour ces scènes
    let l = ''; try { l = typeof getSceneChapterLabel === 'function' ? String(getSceneChapterLabel(id) || '') : ''; } catch (_e) {}
    return l.split(' · ')[0] || '';
  };
  let CH = null, chCount = 0;
  const chapters = () => {
    if (typeof S === 'undefined') return {};
    const n = Object.keys(S).length;
    if (CH && n === chCount) return CH;
    CH = {}; chCount = n;
    Object.keys(S).forEach((id) => { const k = chapterKey(id); if (k) (CH[k] = CH[k] || []).push(id); });
    return CH;
  };
  const labelOf = (id, key) => {
    let l = ''; try { l = typeof getSceneChapterLabel === 'function' ? String(getSceneChapterLabel(id) || '') : ''; } catch (_e) {}
    const parts = l.split(' · ');
    let kick = (key || parts[0] || 'Chapitre').replace(/[-_]G$/, ' · Groupe').replace(/[-_]I$/, ' · Iriana');
    let title = parts.slice(1).join(' · ');
    if (key === 'Chapitre X-G') title = 'Les Geôles de la Cité Noire';
    return { kick, title: title || 'Le Mode Histoire' };
  };

  /* ── Fichiers d'un chapitre ── */
  const nextsOf = (s) => {
    const o = [];
    try { if (typeof s.next === 'string') o.push(s.next); } catch (_e) {}
    try { (s.choices || []).forEach((c) => { if (c && typeof c.next === 'string') o.push(c.next); }); } catch (_e) {}
    return o;
  };
  const assetsOf = (ids) => {
    const out = [], have = new Set();
    const add = (u) => { if (u && !String(u).startsWith('data:') && !have.has(u)) { have.add(u); const k = kindOf(u); if (k !== 'video') out.push({ url: u, kind: k }); } };
    ids.forEach((id) => {
      const s = S[id]; if (!s) return;
      add(urlOf(s.bg));
      if (typeof s.keyImage === 'string') add(urlOf(s.keyImage));
      (Array.isArray(s.bgCycle) ? s.bgCycle : []).forEach((k) => add(urlOf(k)));
      (Array.isArray(s.keySlides) ? s.keySlides : []).forEach((x) => add(urlOf(x && x.bg)));
      try {
        (s.chars || []).forEach((c) => {
          if (!c) return;
          if (c[0] === 'hylee' && typeof resolveHyleeSprite === 'function') { try { add(urlOf(resolveHyleeSprite(c[1]))); } catch (_e) {} }
          add(urlOf(c[1]));
        });
      } catch (_e) {}
      add(urlOf(s.music));
    });
    return out;
  };
  const CHAP_ASSETS = {};
  const chapterAssets = (key) => (CHAP_ASSETS[key] = CHAP_ASSETS[key] || assetsOf(chapters()[key] || []));

  /* ── Contexte : appareil, suspension ── */
  const mq = (q) => { try { const P = window.SylviniaPerf; if (P && P.media) return !!P.media(q); return !!(window.matchMedia && window.matchMedia(q).matches); } catch (_e) { return false; } };
  const devMem = () => { try { return +navigator.deviceMemory || 0; } catch (_e) { return 0; } };
  const small = () => mq('(pointer: coarse)') || (devMem() && devMem() <= 4) || lite();
  /* v0.453 (étape E) : le profil de performances (SylviniaFX) peut seulement abaisser ces limites ; « Cinématique » = valeurs d'origine */
  const profil = () => { try { const F = window.SylviniaFX; return (F && F.limites && F.limites()) || {}; } catch (_e) { return {}; } };
  const conc = () => { const c = { load: small() ? 3 : 4, play: 2, low: 1 }, p = profil().conc;
    if (p) { c.load = Math.min(c.load, p.load); c.play = Math.min(c.play, p.play); c.low = Math.min(c.low, p.low); } return c; };
  const budget = () => { const mo = ((devMem() && devMem() <= 4) || !!conn().saveData ? 96 : 128), p = profil().cacheMo; return Math.min(mo, p || mo) * 1048576; };
  /* moments où rien de non essentiel ne doit partir : QTE, combat critique, cinématique, générique, transition de combat */
  const busy = () => {
    try { const D = window.SylviniaFinaleDuels; if (D && D.qteActive && D.qteActive()) return 'qte'; } catch (_e) {}
    try { const C = window.SylviniaFinaleCinema; if (C && C.playing && C.playing()) return 'cinematique'; } catch (_e) {}
    try { const G = window.SylviniaGenerique; if (G && G.active) return 'generique'; } catch (_e) {}
    try {
      const b = document.body;
      if (b && b.classList.contains('ba-passe')) return 'qte';
      if (document.querySelector('#combatTransition.active')) return 'transition';
      const c = document.querySelector("#stage [class*='QteLayer']:not(.hidden)");
      if (c && c.childElementCount) return 'qte';
    } catch (_e) {}
    return '';
  };
  const isFailed = (u) => { const f = FAILED.get(u); return !!f && (f.n >= 2 || Date.now() - f.at < RETRY_MS); };

  /* ── Récupération ── */
  const fetchOne = (j) => {
    const ac = new AbortController(); const rec = { ac, prio: j.prio, why: '', job: j };
    INFLIGHT.set(j.url, rec); stats.peak = Math.max(stats.peak, INFLIGHT.size);
    let stallT = 0, maxT = 0;
    const arm = () => { clearTimeout(stallT); stallT = setTimeout(() => { rec.why = rec.why || 'stall'; ac.abort(); }, STALL_MS); };
    arm(); maxT = setTimeout(() => { rec.why = rec.why || 'max'; ac.abort(); }, FILE_MAX_MS);
    let got = 0; PROG.set(j.url, 0);
    const pr = j.prio <= 2 ? 'high' : j.prio >= 4 ? 'low' : 'auto';
    return fetch(j.url, { cache: 'force-cache', signal: ac.signal, priority: pr })
      .then(async (r) => {
        if (!r.ok) throw new Error('http ' + r.status);
        const total = +r.headers.get('content-length') || 0; if (total) SIZE.set(j.url, total);
        if (r.body && r.body.getReader) {
          const rd = r.body.getReader();
          for (;;) { const x = await rd.read(); if (x.done) break; got += x.value.length; PROG.set(j.url, got); lastByteAt = Date.now(); arm(); }
        } else { const b = await r.arrayBuffer(); got = b.byteLength; lastByteAt = Date.now(); }
        LOADED.set(j.url, got); SIZE.set(j.url, got);
        return got;
      })
      .finally(() => { clearTimeout(stallT); clearTimeout(maxT); INFLIGHT.delete(j.url); PROG.delete(j.url); });
  };
  /* annulation volontaire (changement de chapitre, baisse de concurrence) : jamais comptée comme un échec */
  const cancel = (u, requeue) => { const r = INFLIGHT.get(u); if (!r) return; r.why = 'cancel'; r.requeue = requeue || 0; try { r.ac.abort(); } catch (_e) {} };

  /* ── File unique à priorités (P1 à P4) ── */
  const enqueue = (url, kind, prio, seq) => {
    if (!url || LOADED.has(url) || isFailed(url)) return;
    const f = INFLIGHT.get(url); if (f) { f.prio = Math.min(f.prio, prio); return; }   // déjà en route : pas de doublon
    const j = Q.get(url); if (j) { j.prio = prio; j.seq = seq; } else Q.set(url, { url, kind, prio, seq });
  };
  const allowed = () => {
    if (mode === 'load') return { n: conc().load, max: 4, low: 99, why: '' };
    const why = busy();
    if (why) return { n: 1, max: 1, low: 0, why };                        // suspension : la scène courante seulement
    const c = conc();
    return { n: c.play, max: Date.now() < lowAfter ? 2 : 4, low: c.low, why: '' };
  };
  const pick = (max) => { let b = null; Q.forEach((j) => { if (j.prio <= max && (!b || j.prio < b.prio || (j.prio === b.prio && j.seq < b.seq))) b = j; }); return b; };
  const lowActive = () => { let n = 0; INFLIGHT.forEach((r) => { if (r.prio >= 3) n++; }); return n; };
  const pump = () => {
    clearTimeout(pumpT); pumpT = 0;
    const lim = allowed();
    while (INFLIGHT.size < lim.n) {
      let j = pick(lim.max);
      if (j && j.prio >= 3 && lowActive() >= lim.low) j = pick(2);
      if (!j) break;
      Q.delete(j.url);
      if (LOADED.has(j.url) || INFLIGHT.has(j.url) || isFailed(j.url)) continue;
      start(j);
    }
    if (Q.size) pumpT = setTimeout(pump, lim.why || Date.now() < lowAfter ? 400 : 1000);   // reprise après une suspension
  };
  const start = (j) => {
    if (FAILED.has(j.url)) stats.retried++;
    const p = fetchOne(j); const rec = INFLIGHT.get(j.url);
    p.then((n) => {
      stats.loaded++; FAILED.delete(j.url); settle(j.url, true, n);
      if (j.kind === 'img' && HOLD.has(j.url)) queueDecode(j.url);
    }, () => {
      if (rec && rec.why === 'cancel') { stats.aborted++; if (rec.requeue) enqueue(j.url, j.kind, rec.requeue, j.seq); return; }
      const f = FAILED.get(j.url); FAILED.set(j.url, { n: (f ? f.n : 0) + 1, at: Date.now() }); stats.failed++; settle(j.url, false, 0);
    }).finally(() => { setTimeout(pump, 0); });
  };
  /* « Commencer tout de suite » : la concurrence baisse tout de suite ; les P3/P4 en trop sont annulés puis remis en file */
  const demote = () => {
    const lim = conc().play; const low = [];
    INFLIGHT.forEach((r, u) => { if (r.prio >= 3) low.push([u, r]); });
    let extra = INFLIGHT.size - lim;
    low.sort((a, b) => b[1].prio - a[1].prio || (b[1].job.seq - a[1].job.seq));
    for (const [u, r] of low) { if (extra <= 0) break; cancel(u, r.prio); extra--; }
  };

  /* ── Images décodées : budget en poids estimé, LRU pondéré par la priorité narrative ── */
  const DECQ = []; let decActive = 0;
  const heldBytes = () => { let t = 0; HELD.forEach((h) => { t += h.bytes; }); return t; };
  const dropHeld = (u) => { const h = HELD.get(u); if (h) { try { h.im.onload = h.im.onerror = null; h.im.src = ''; } catch (_e) {} HELD.delete(u); } };
  const fit = () => {
    const B = budget(); let tot = heldBytes(); if (tot <= B) return;
    const c = Array.from(HELD.entries()).filter(([, h]) => h.prio > 1).sort((a, b) => (b[1].prio - a[1].prio) || (a[1].used - b[1].used));
    for (const [u, h] of c) { if (tot <= B) break; tot -= h.bytes; dropHeld(u); NOFIT.set(u, h.prio); stats.evicted++; }
  };
  const queueDecode = (u) => {
    if (HELD.has(u) || DECQ.includes(u)) return;
    const p = CUR.has(u) ? CUR.get(u) : 9;
    if (NOFIT.has(u)) { if (NOFIT.get(u) <= p) return; NOFIT.delete(u); }
    DECQ.push(u); decodePump();
  };
  const decodePump = () => {
    const max = busy() ? 1 : DECODE_MAX;
    while (decActive < max && DECQ.length) {
      const u = DECQ.shift(); if (HELD.has(u) || !HOLD.has(u)) continue;
      const tok = session; decActive++;
      const im = new Image(); im.decoding = 'async'; im.src = u;
      (im.decode ? im.decode() : new Promise((ok, ko) => { im.onload = ok; im.onerror = ko; }))
        .then(() => {
          if (tok !== session && !HOLD.has(u)) { try { im.src = ''; } catch (_e) {} return; }   // ancienne session : on ne garde rien
          const w = im.naturalWidth || 0, h = im.naturalHeight || 0;
          HELD.set(u, { im, w, h, bytes: w * h * 4, prio: CUR.has(u) ? CUR.get(u) : 5, used: ++useSeq }); stats.decoded++;
          fit();
        }, () => {})
        .finally(() => { decActive--; decodePump(); });
    }
  };

  /* ── Priorités depuis la scène courante (chemin réellement suivi : suites directes d'abord, puis choix) ── */
  const SC_ASSETS = new Map();
  const sceneAssets = (sid) => { let a = SC_ASSETS.get(sid); if (!a) { a = assetsOf([sid]); SC_ASSETS.set(sid, a); } return a; };
  const prioritize = (id, key) => {
    const ids = chapters()[key] || [id]; const inCh = new Set(ids);
    const dist = new Map([[id, 0]]); const q = [id];
    while (q.length) { const x = q.shift(); const s = S[x]; if (!s) continue; nextsOf(s).forEach((n) => { if (inCh.has(n) && !dist.has(n)) { dist.set(n, 1); q.push(n); } }); }
    const P = new Map(), seq = new Map(), kind = new Map(), hold = new Set();
    let i = 0;
    dist.forEach((_d, sid) => {
      const p = i === 0 ? 1 : i <= LOOKAHEAD ? 2 : 3;
      sceneAssets(sid).forEach((a) => {
        if (P.has(a.url)) return;
        P.set(a.url, p === 2 ? 2 + i / 1000 : p); seq.set(a.url, i); kind.set(a.url, a.kind);
        if (a.kind === 'img' && i < HOLD_SCENES) hold.add(a.url);
      });
      i++;
    });
    ids.forEach((sid) => { if (!dist.has(sid)) sceneAssets(sid).forEach((a) => { if (!P.has(a.url)) { P.set(a.url, 4); seq.set(a.url, 1e4 + i++); kind.set(a.url, a.kind); } }); });
    return { P, seq, kind, hold };
  };
  /* applique les priorités : file, téléchargements en cours, images gardées */
  const apply = (pr, wantAll) => {
    CUR = pr.P; HOLD = pr.hold;
    pr.P.forEach((p, u) => {
      const lvl = Math.floor(p);
      if (wantAll || lvl <= 2 || Q.has(u)) enqueue(u, pr.kind.get(u), lvl, pr.seq.get(u));
    });
    HELD.forEach((h, u) => { h.prio = pr.P.has(u) ? pr.P.get(u) : 5; if (h.prio === 1) h.used = ++useSeq; });
    pr.hold.forEach((u) => { if (LOADED.has(u)) queueDecode(u); });
    fit();
  };

  /* ── Libération au changement de chapitre : seule la différence est relâchée ── */
  const releaseFor = (nextAssets, fromKey, toKey) => {
    const nextSet = new Set(nextAssets.map((a) => a.url));
    let freed = 0, keptDecoded = 0;
    Array.from(HELD.keys()).forEach((u) => { if (nextSet.has(u)) keptDecoded++; else { dropHeld(u); freed++; } });
    NOFIT.clear(); DECQ.length = 0;
    Q.forEach((_j, u) => { if (!nextSet.has(u)) Q.delete(u); });
    INFLIGHT.forEach((_r, u) => { if (!nextSet.has(u)) cancel(u, 0); });       // annulé, pas en échec : retenté s'il resert
    const shared = nextAssets.filter((a) => LOADED.has(a.url)).length;
    const sharedBytes = nextAssets.reduce((s, a) => s + (LOADED.get(a.url) || 0), 0);
    stats.changes++; stats.released += freed;
    stats.last = { from: fromKey, to: toKey, filesNext: nextAssets.length, reusedLoaded: shared, reusedMo: mo(sharedBytes), decodedKept: keptDecoded, decodedFreed: freed };
    return stats.last;
  };

  /* ── Écran ── */
  const CSS = `
#svLoad{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:clamp(8px,2vh,18px);padding:24px;box-sizing:border-box;color:#f3e4b5;text-align:center;font-family:"Cormorant Garamond","Cormorant",Georgia,serif;
  background:radial-gradient(ellipse at 50% 42%,#1a1b2e 0,#0b0d18 58%,#05060c 100%);opacity:0;animation:svLoadIn .45s ease .3s forwards;user-select:none}
#svLoad.out{animation:svLoadOut .5s ease forwards;pointer-events:none}
#svLoad .svlStars{position:absolute;inset:0;overflow:hidden;pointer-events:none;opacity:.55;background-image:radial-gradient(1px 1px at 12% 22%,#fff8 50%,transparent 51%),radial-gradient(1px 1px at 78% 18%,#fff6 50%,transparent 51%),radial-gradient(1.4px 1.4px at 34% 74%,#ffe9b088 50%,transparent 51%),radial-gradient(1px 1px at 88% 66%,#fff7 50%,transparent 51%),radial-gradient(1px 1px at 58% 38%,#fff5 50%,transparent 51%),radial-gradient(1.2px 1.2px at 22% 52%,#ffe9b066 50%,transparent 51%)}
#svLoad .svlBook{position:relative;width:96px;height:64px;perspective:420px;margin-bottom:4px}
#svLoad .svlBook i{position:absolute;top:0;width:46px;height:62px;border:1px solid rgba(216,189,120,.75);background:linear-gradient(135deg,rgba(255,217,138,.16),rgba(18,20,36,.9));box-shadow:0 0 18px rgba(255,217,138,.18)}
#svLoad .svlBook i:nth-child(1){left:2px;border-radius:3px 0 0 3px;transform-origin:100% 50%}
#svLoad .svlBook i:nth-child(2){right:2px;border-radius:0 3px 3px 0;transform-origin:0 50%}
#svLoad .svlBook i:nth-child(3){right:2px;border-radius:0 3px 3px 0;transform-origin:0 50%;background:linear-gradient(135deg,rgba(255,217,138,.3),rgba(26,27,46,.92));animation:svlPage 2.2s ease-in-out infinite}
#svLoad .svlBook b{position:absolute;left:50%;top:-2px;bottom:-2px;width:2px;margin-left:-1px;background:linear-gradient(#0000,#d8bd78,#0000)}
#svLoad .svlKick{font:600 12px/1 "Cinzel","Cormorant Garamond",serif;letter-spacing:.34em;text-transform:uppercase;color:#d8bd78}
#svLoad .svlTitle{font:700 clamp(22px,4.2vh,34px)/1.1 "Cinzel Decorative","Cinzel","Cormorant Garamond",serif;color:#f3e4b5;text-shadow:0 2px 0 #0009,0 0 22px rgba(255,210,130,.28);max-width:90vw}
#svLoad .svlSub{font-style:italic;font-size:clamp(14px,2.4vh,18px);color:#c9bfa0;opacity:.9}
#svLoad .svlBar{position:relative;width:min(380px,74vw);height:3px;background:rgba(216,189,120,.2);border-radius:2px;overflow:hidden;margin-top:6px}
#svLoad .svlBar i{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#8a6a2e,#ffd98a);box-shadow:0 0 10px rgba(255,217,138,.7)}
#svLoad .svlNum{font:500 12px/1.3 "Inter",system-ui,sans-serif;letter-spacing:.1em;color:#b4a883}
#svLoad .svlShared{font:500 11px/1.3 "Inter",system-ui,sans-serif;letter-spacing:.08em;color:#8f9a8a;min-height:14px}
#svLoad .svlGo{margin-top:clamp(6px,1.6vh,16px);background:rgba(216,189,120,.08);border:1px solid rgba(216,189,120,.55);color:#f3e4b5;font:600 12px/1 "Cinzel","Cormorant Garamond",serif;letter-spacing:.2em;text-transform:uppercase;padding:12px 18px;border-radius:2px;cursor:pointer}
#svLoad .svlGo:hover,#svLoad .svlGo:focus-visible{border-color:#ffd98a;background:rgba(255,217,138,.16);outline:none}
#svLoad .svlNote{font-style:italic;font-size:clamp(12px,2vh,15px);color:#9d9378;max-width:min(430px,86vw);line-height:1.3}
#svAsk{position:fixed;left:50%;bottom:max(14px,3vh);transform:translateX(-50%);z-index:2147482999;max-width:min(520px,92vw);box-sizing:border-box;padding:12px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;border:1px solid rgba(216,189,120,.45);background:rgba(11,13,24,.92);color:#f3e4b5;font:500 13px/1.3 "Cormorant Garamond",Georgia,serif;border-radius:3px;box-shadow:0 6px 24px #0008;animation:svLoadIn .35s ease forwards;opacity:0}
#svAsk button{background:none;border:1px solid rgba(216,189,120,.5);color:#f3e4b5;font:600 11px/1 "Cinzel","Cormorant Garamond",serif;letter-spacing:.14em;text-transform:uppercase;padding:9px 12px;border-radius:2px;cursor:pointer}
#svAsk button.sec{opacity:.7}
@keyframes svLoadIn{to{opacity:1}}
@keyframes svLoadOut{from{opacity:1}to{opacity:0}}
@keyframes svlPage{0%,12%{transform:rotateY(0)}50%{transform:rotateY(-168deg)}88%,100%{transform:rotateY(-168deg);opacity:.15}}
#svLoad.red{animation:svLoadIn .01s ease .3s forwards}#svLoad.red.out{animation:svLoadOut .3s ease forwards}#svLoad.red .svlBook i:nth-child(3){animation:none}
@media (prefers-reduced-motion:reduce){#svLoad .svlBook i:nth-child(3){animation:none}}`;
  const ensureCss = () => { if (document.getElementById('svLoadCss')) return; const st = document.createElement('style'); st.id = 'svLoadCss'; st.textContent = CSS; document.head.append(st); };
  const mount = (id, key, nShared) => {
    ensureCss();
    const { kick, title } = labelOf(id, key);
    const el = document.createElement('div');
    el.id = 'svLoad'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    if (reduced()) el.classList.add('red');
    el.innerHTML = `<div class="svlStars"></div><div class="svlBook" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
<div class="svlKick"></div><div class="svlTitle"></div><div class="svlSub">Le Chroniqueur Vagabond prépare les pages…</div>
<div class="svlBar"><i></i></div><div class="svlNum"></div><div class="svlShared"></div>
<button type="button" class="svlGo">Commencer tout de suite</button>
<div class="svlNote">La suite du chapitre se charge pendant la lecture : de petits temps de chargement sont possibles.</div>`;
    el.querySelector('.svlKick').textContent = kick; el.querySelector('.svlTitle').textContent = title;
    if (nShared) el.querySelector('.svlShared').textContent = nShared + ' fichier' + (nShared > 1 ? 's' : '') + ' déjà prêt' + (nShared > 1 ? 's' : '') + ' (déjà en cache)';
    document.body.appendChild(el);
    return el;
  };
  const unmount = () => {
    const el = overlay; overlay = null; if (!el) return;
    document.removeEventListener('keydown', onKey, true);
    el.classList.add('out'); setTimeout(() => el.remove(), 560);
  };
  /* retrait différé d'UN écran précis : ne touche jamais l'écran d'une session plus récente */
  const unmountEl = (el, wait) => setTimeout(() => { if (overlay === el) unmount(); }, wait);
  const onKey = (ev) => { if (ev.key === 'Escape' && run && run.skip) { ev.stopPropagation(); run.skip(); } };
  const unmountAsk = () => { clearTimeout(askT); askT = 0; if (ask) { ask.remove(); ask = null; } };

  /* ── Progression : compteurs incrémentaux, affichage borné à 8 rafraîchissements par seconde ── */
  const settle = (u, ok, n) => {
    const R = run; if (!R || R.token !== session || !R.urls.has(u) || R.seen.has(u)) return;
    R.seen.add(u);
    const g = R.g.get(u) || 0;
    if (ok) { R.ok++; R.bytes += n; R.est += n - g; } else { R.ko++; R.est -= g; }
    if (R.ok + R.ko >= R.total) R.finish('done');
  };
  const paint = (R) => {
    if (!overlay || !R.el || overlay !== R.el) return;
    let live = 0; PROG.forEach((n, u) => { if (R.urls.has(u) && !R.seen.has(u)) live += n; });
    const d = R.ok + R.ko, done = R.bytes + live, est = Math.max(R.est, done, 1);
    // Same scope as confirmation: bytes still to acquire, not bytes already present in cache.
    const frac = R.total ? Math.min(1, d / R.total) : 1;
    const volume=mo(done) + ' / ' + (d<R.total?'≈ ':'') + mo(est) + ' Mo à charger';
    const final= d>=R.total ? (R.ko?'Terminé avec '+R.ko+' échec(s)':'Chargement terminé') : Math.floor(frac*100)+' % des fichiers traités';
    const t=R.ok+' / '+R.total+' fichiers prêts'+(R.ko?'  ·  '+R.ko+' en échec':'')+'  ·  '+volume+'  ·  '+final;
    const s = 'scaleX(' + Math.max(0.02, frac).toFixed(3) + ')';
    if (t !== R.lastT) { R.lastT = t; if (R.num) R.num.textContent = t; }
    if (s !== R.lastS) { R.lastS = s; if (R.bar) R.bar.style.transform = s; }
  };

  /* ── Entrée dans un chapitre : une session, ses minuteurs, ses compteurs ── */
  const startRun = (id, key, all, shared) => {
    const R = { token: session, key, t0: Date.now(), urls: new Set(all.map((a) => a.url)), seen: new Set(), total: all.length, ok: 0, ko: 0, bytes: 0, est: 0, g: new Map(), ended: false, el: null, timers: [] };
    all.forEach((a) => {
      if (LOADED.has(a.url)) { R.seen.add(a.url); R.ok++; /* Les octets déjà en cache sont hors volume de ce chargement. */ }
      else if (isFailed(a.url)) { R.seen.add(a.url); R.ko++; }
      else { const g = SIZE.get(a.url) || guess(a.url); R.g.set(a.url, g); R.est += g; }
    });
    const dispose = () => { R.ended = true; R.timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); R.timers.length = 0; };
    R.dispose = dispose;
    R.finish = (why) => {
      if (R.ended) return; dispose();
      stats.ms = Date.now() - R.t0; if (why === 'cap') stats.capped++; if (why === 'skip') stats.skipped++;
      if (run === R) run = null;
      if (R.token !== session) return;                // session périmée : aucun effet sur la nouvelle
      mode = 'play';
      if (why !== 'done') { lowAfter = Date.now() + RESUME_MS; demote(); }
      if (lite()) Q.forEach((j, u) => { if (j.prio >= 3) Q.delete(u); });   // réseau mobile : seulement les prochaines scènes
      if (R.el) { if (why === 'done') paint(R); const linger=why==='done'&&R.ko?2000:600; unmountEl(R.el, Math.max(0, linger - (Date.now() - (R.shownAt || 0)))); }
      pump();
    };
    R.skip = () => R.finish('skip');
    run = R; mode = 'load'; lastByteAt = Date.now();
    R.timers.push(setTimeout(() => {
      if (R.ended || R.token !== session) return;
      unmount();
      const el = overlay = mount(id, key, shared); R.el = el; R.shownAt = Date.now(); stats.shown++;
      R.bar = el.querySelector('.svlBar i'); R.num = el.querySelector('.svlNum');
      el.querySelector('.svlGo').addEventListener('click', (ev) => { ev.stopPropagation(); R.finish('skip'); });
      document.addEventListener('keydown', onKey, true);
      paint(R);
      R.timers.push(setInterval(() => paint(R), PAINT_MS));
    }, 320));
    R.timers.push(setTimeout(() => R.finish('cap'), CAP_MS));
    R.timers.push(setInterval(() => { if (!R.ended && Date.now() - lastByteAt > NOPROGRESS_MS && R.ok + R.ko < R.total) R.finish('stall'); }, 2000));
    if (R.ok + R.ko >= R.total) { R.finish('done'); return; }
    pump();
  };

  const askUser = (id, key, all, pr) => {
    ensureCss(); unmountAsk();
    const tok = session;
    const rest = all.filter((a) => !LOADED.has(a.url) && !isFailed(a.url));
    const est = rest.reduce((n, a) => n + (SIZE.get(a.url)||guess(a.url)), 0);
    const el = document.createElement('div'); el.id = 'svAsk'; el.setAttribute('role', 'dialog');
    el.innerHTML = `<span>Connexion mobile ou économie de données : le chapitre n'est pas téléchargé d'office.</span>
<button type="button" class="go">Charger les fichiers restants (≈ ${mo(est)} Mo)</button><button type="button" class="sec">Non merci</button>`;
    document.body.appendChild(el); ask = el;
    el.querySelector('.go').addEventListener('click', (ev) => {
      ev.stopPropagation(); unmountAsk(); if (tok !== session) return;
      wantAll = true; apply(pr, true); const cached=all.filter(a=>LOADED.has(a.url)).length; if(cached===all.length){if(typeof toast==='function')toast('Chapitre prêt','Tous les fichiers sont déjà disponibles.');return;} startRun(id, key, all, cached);
    });
    el.querySelector('.sec').addEventListener('click', (ev) => { ev.stopPropagation(); unmountAsk(); });
    askT = setTimeout(() => { if (ask === el) unmountAsk(); }, 12000);
    /* en attendant la réponse : la scène courante et les scènes imminentes seulement (P1, P2) */
    apply(pr, false); pump();
  };

  let wantAll = true;
  const enter = (id, key) => {
    const all0 = chapterAssets(key);
    const info = releaseFor(all0, prevKey || '', key);
    const pr = prioritize(id, key);
    /* ordre de chargement : P1 (scène courante) d'abord, puis P2, P3, P4 */
    const all = all0.slice().sort((a, b) => (pr.P.get(a.url) || 9) - (pr.P.get(b.url) || 9) || (pr.seq.get(a.url) || 0) - (pr.seq.get(b.url) || 0));
    const rest = all.filter((a) => !LOADED.has(a.url) && !isFailed(a.url));
    mode = 'play'; lowAfter = 0; wantAll = !lite();
    if (!rest.length) { stats.last = { ...info, instant: true }; apply(pr, wantAll); return; }
    if (!wantAll) { askUser(id, key, all, pr); return; }
    apply(pr, true);
    startRun(id, key, all, all.length - rest.length);
  };

  /* ── Crochet : à chaque rendu (y compris à la reprise d'une sauvegarde) ── */
  let prevKey = '';
  const onScene = () => {
    let id = ''; try { id = state && state.scene; } catch (_e) {}
    if (!id || typeof S === 'undefined' || !S[id]) return;
    const key = chapterKey(id);
    if (!key) return;                                 // scène transitoire (duel, fin) : on reste dans le chapitre courant
    if (key !== lastKey) {
      prevKey = lastKey; lastKey = key; lastScene = id;
      if (disabled()) return;
      /* nouvelle session : les minuteurs, l'écran et les rappels de l'ancienne sont neutralisés */
      session++;
      if (run) { const R = run; run = null; R.dispose(); }
      unmount(); unmountAsk();
      try { enter(id, key); } catch (e) { console.warn('[chapter-preload]', e); }
      return;
    }
    if (id !== lastScene) {
      lastScene = id;
      if (disabled()) return;
      try { apply(prioritize(id, key), wantAll); pump(); } catch (_e) {}
    }
  };
  const hook = () => {
    if (typeof render !== 'function' || render.__chapterPreload) return;
    const prev = render;
    const wrapped = function () {
      const r = prev.apply(this, arguments);
      try { onScene(); } catch (e) { console.warn('[chapter-preload]', e); }
      return r;
    };
    Object.keys(prev).forEach((k) => { try { wrapped[k] = prev[k]; } catch (_e) {} });
    wrapped.__chapterPreload = true;
    render = window.render = wrapped;
  };
  hook(); setTimeout(hook, 0); setTimeout(hook, 120);

  const api = {
    stats: () => ({ ...stats, loadedFiles: LOADED.size, held: HELD.size, heldMo: +(heldBytes() / 1048576).toFixed(1), queued: Q.size, inflight: INFLIGHT.size, kept: HELD.size, failedFiles: FAILED.size, mode, suspended: busy(), session }),
    active: () => !!run,
    skip: () => { if (run && run.skip) run.skip(); },
    reset: () => { lastKey = ''; lastScene = ''; },
    chapterKey, chapters, chapterAssets, held: () => Array.from(HELD.keys()),
    /* lecture seule pour le moniteur de performances (dimensions et poids estimé des images gardées décodées) */
    heldInfo: () => Array.from(HELD.entries()).map(([u, h]) => ({ url: u, w: h.w, h: h.h, bytes: h.bytes, prio: Math.floor(h.prio) })),
    queueInfo: () => { const n = { 1: 0, 2: 0, 3: 0, 4: 0 }; Q.forEach((j) => { n[Math.min(4, Math.floor(j.prio))]++; }); return { enFile: n, enCours: Array.from(INFLIGHT.values()).map((r) => Math.floor(r.prio)) }; },
    limits: () => { const c = conc(); return { fgConc: c.load, bgConc: c.play, chargement: c.load, lecture: c.play, lectureP3P4: c.low, suspension: '1 (P1 seulement)', decodagesSimultanes: DECODE_MAX, budgetDecodeMo: Math.round(budget() / 1048576), scenesGardees: HOLD_SCENES, imminentes: LOOKAHEAD }; },
  };
  window.SylviniaChapterPreload = api;
  window.SylviniaFinalePreload = api; // ancien nom (compatibilité des tests)
})();
