/* Mode Histoire · écran de chargement de chapitre (tous les chapitres, y compris à la reprise d'une sauvegarde).
   Par défaut il charge le chapitre EN ENTIER (fonds, images clés, sprites, musiques) avec une progression réelle
   (fichiers et Mo). « Commencer tout de suite » lance la lecture ; la suite se charge alors en arrière-plan.
   Réseau mobile ou économie de données : rien n'est imposé, une petite proposition apparaît.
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
  const FG_CONC = 6, BG_CONC = 2;
  const CRIT_SCENES = 8;       // scènes dont les images sont décodées d'avance
  const LOOKAHEAD = 12;
  const KEEP_MAX = 16;         // images décodées gardées au plus
  const AVG_BYTES = 2.6e6;     // repli
  /* poids moyens mesurés par extension (png ≈ 1,6 Mo, mp3 ≈ 4,5 Mo, webp ≈ 0,34 Mo, jpg ≈ 0,2 Mo) : sert à l'estimation avant réception */
  const guess = (u) => { const m = /\.(png|mp3|webp|jpe?g|ogg|wav|m4a)(\?|$)/i.exec(u); const e = m ? m[1].toLowerCase() : ''; return e === 'png' ? 1.6e6 : e === 'mp3' ? 4.5e6 : e === 'webp' ? 0.34e6 : /jpe?g/.test(e) ? 0.21e6 : AVG_BYTES; };

  const LOADED = new Map();    // url -> octets, fichiers entièrement récupérés dans cette session (cache HTTP)
  const FAILED = new Set();
  const INFLIGHT = new Map();  // url -> AbortController
  const HELD = new Map();      // url -> Image décodée gardée en mémoire
  const SIZE = new Map();      // url -> taille connue
  const stats = { shown: 0, loaded: 0, failed: 0, skipped: 0, capped: 0, changes: 0, released: 0, last: null, ms: 0 };
  let lastKey = '', lastScene = '', overlay = null, ask = null, run = null, runSeq = 0, bgQueue = [], bgBusy = 0;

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
    let kick = (key || parts[0] || 'Chapitre').replace(/_G$/, ' · Groupe').replace(/_I$/, ' · Iriana');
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
  const order = (start, ids, cap) => {
    const set = new Set(ids), out = [], seen = new Set(), q = [start];
    while (q.length && out.length < cap) {
      const id = q.shift();
      if (seen.has(id) || !set.has(id)) continue;
      seen.add(id); out.push(id); nextsOf(S[id]).forEach((n) => q.push(n));
    }
    if (out.length < cap) ids.forEach((id) => { if (out.length < cap && !seen.has(id)) { seen.add(id); out.push(id); } });
    return out;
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

  /* ── Récupération ── */
  const fetchOne = (a, opts) => {
    const ac = new AbortController();
    INFLIGHT.set(a.url, ac);
    let stallT = 0, maxT = 0;
    const arm = () => { clearTimeout(stallT); stallT = setTimeout(() => ac.abort(), STALL_MS); };
    arm(); maxT = setTimeout(() => ac.abort(), FILE_MAX_MS);
    let got = 0;
    return fetch(a.url, { cache: 'force-cache', signal: ac.signal, priority: opts.high ? 'high' : 'low' })
      .then(async (r) => {
        if (!r.ok) throw new Error('http ' + r.status);
        const total = +r.headers.get('content-length') || 0; if (total) SIZE.set(a.url, total);
        if (r.body && r.body.getReader) {
          const rd = r.body.getReader();
          for (;;) { const x = await rd.read(); if (x.done) break; got += x.value.length; arm(); if (opts.onBytes) opts.onBytes(x.value.length); }
        } else { const b = await r.arrayBuffer(); got = b.byteLength; if (opts.onBytes) opts.onBytes(got); }
        LOADED.set(a.url, got); SIZE.set(a.url, got);
        return got;
      })
      .finally(() => { clearTimeout(stallT); clearTimeout(maxT); INFLIGHT.delete(a.url); });
  };
  const hold = async (a) => {
    if (HELD.has(a.url)) return;
    try {
      const im = new Image(); im.decoding = 'async'; im.src = a.url;
      if (im.decode) await im.decode(); else await new Promise((r) => { im.onload = r; im.onerror = r; });
      HELD.set(a.url, im);
      while (HELD.size > KEEP_MAX) { const u = HELD.keys().next().value; dropHeld(u); }
    } catch (_e) {}
  };
  const dropHeld = (u) => { const im = HELD.get(u); if (im) { try { im.onload = im.onerror = null; im.src = ''; } catch (_e) {} HELD.delete(u); } };

  /* ── Libération au changement de chapitre : seule la différence est relâchée ── */
  const releaseFor = (nextAssets, fromKey, toKey) => {
    const nextSet = new Set(nextAssets.map((a) => a.url));
    let freed = 0, keptDecoded = 0;
    Array.from(HELD.keys()).forEach((u) => { if (nextSet.has(u)) keptDecoded++; else { dropHeld(u); freed++; } });
    bgQueue = bgQueue.filter((a) => nextSet.has(a.url));
    INFLIGHT.forEach((ac, u) => { if (!nextSet.has(u)) { try { ac.abort(); } catch (_e) {} } });
    const shared = nextAssets.filter((a) => LOADED.has(a.url)).length;
    const sharedBytes = nextAssets.reduce((s, a) => s + (LOADED.get(a.url) || 0), 0);
    stats.changes++; stats.released += freed;
    stats.last = { from: fromKey, to: toKey, filesNext: nextAssets.length, reusedLoaded: shared, reusedMo: mo(sharedBytes), decodedKept: keptDecoded, decodedFreed: freed };
    return stats.last;
  };

  /* ── Arrière-plan : file à basse priorité ── */
  const pump = () => {
    while (bgBusy < BG_CONC && bgQueue.length) {
      const a = bgQueue.shift();
      if (LOADED.has(a.url) || FAILED.has(a.url) || INFLIGHT.has(a.url)) continue;
      bgBusy++;
      fetchOne(a, { high: false }).then(() => { stats.loaded++; }, (e) => { if (!(e && e.name === 'AbortError')) FAILED.add(a.url); }).finally(() => { bgBusy--; setTimeout(pump, 30); });
    }
  };
  const bump = (list, front) => {
    const fresh = list.filter((a) => !LOADED.has(a.url) && !FAILED.has(a.url) && !INFLIGHT.has(a.url));
    if (!fresh.length) return;
    const urls = new Set(fresh.map((a) => a.url));
    bgQueue = bgQueue.filter((a) => !urls.has(a.url));
    bgQueue = front ? fresh.concat(bgQueue) : bgQueue.concat(fresh);
    pump();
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
    if (nShared) el.querySelector('.svlShared').textContent = nShared + ' fichier' + (nShared > 1 ? 's' : '') + ' déjà prêt' + (nShared > 1 ? 's' : '') + ' (utilisé' + (nShared > 1 ? 's' : '') + ' au chapitre précédent)';
    document.body.appendChild(el);
    return el;
  };
  const unmount = () => {
    const el = overlay; overlay = null; if (!el) return;
    document.removeEventListener('keydown', onKey, true);
    el.classList.add('out'); setTimeout(() => el.remove(), 560);
  };
  const onKey = (ev) => { if (ev.key === 'Escape' && run && run.skip) { ev.stopPropagation(); run.skip(); } };
  const unmountAsk = () => { if (ask) { ask.remove(); ask = null; } };

  /* ── Entrée dans un chapitre ── */
  const startRun = (id, key, all, crit, shared) => {
    const me = ++runSeq; const t0 = Date.now();
    const total = all.length;
    let bytesIn = 0, lastByteAt = Date.now(), ended = false, showT = 0, capT = 0, watchT = 0, shownAt = 0;
    const queue = crit.concat(all.filter((a) => !crit.includes(a)));
    const todo = queue.filter((a) => !LOADED.has(a.url) && !FAILED.has(a.url));
    const doneCount = () => all.reduce((n, a) => n + (LOADED.has(a.url) || FAILED.has(a.url) ? 1 : 0), 0);
    const bytesNow = () => all.reduce((s, a) => s + (LOADED.get(a.url) || 0), 0);
    const estTotal = () => {
      let t = 0; all.forEach((a) => { t += SIZE.get(a.url) || LOADED.get(a.url) || guess(a.url); });
      return t;
    };
    const update = () => {
      if (!overlay) return;
      const d = doneCount(), done = bytesNow() + inflightBytes, est = Math.max(estTotal(), done, 1);
      const frac = Math.min(1, d >= total ? 1 : (done / est) * 0.98 + (d / total) * 0.02);
      const bar = overlay.querySelector('.svlBar i'), num = overlay.querySelector('.svlNum');
      if (bar) bar.style.transform = 'scaleX(' + Math.max(0.02, frac).toFixed(3) + ')';
      if (num) num.textContent = d + ' / ' + total + ' fichiers  ·  ' + mo(done) + ' / ≈ ' + mo(est) + ' Mo  ·  ' + Math.round(frac * 100) + ' %';
    };
    let inflightBytes = 0;
    const finish = (why) => {
      if (ended) return; ended = true;
      clearTimeout(showT); clearTimeout(capT); clearInterval(watchT);
      stats.ms = Date.now() - t0; if (why === 'cap') stats.capped++; if (why === 'skip') stats.skipped++;
      run = null;
      const rest = all.filter((a) => !LOADED.has(a.url) && !FAILED.has(a.url));
      if (overlay) {
        const wait = Math.max(0, 600 - (Date.now() - shownAt));
        if (why === 'done') { inflightBytes = 0; update(); }
        setTimeout(unmount, wait);
      }
      /* « Commencer tout de suite » : la suite continue en arrière-plan (tout, sauf réseau mobile : les prochaines scènes) */
      if (rest.length) bump(lite() ? assetsOf(order(id, chapters()[key] || [id], LOOKAHEAD)) : rest, false);
    };
    run = { skip: () => finish('skip'), key, me };
    showT = setTimeout(() => {
      if (ended) return;
      overlay = mount(id, key, shared); shownAt = Date.now(); stats.shown++;
      overlay.querySelector('.svlGo').addEventListener('click', (ev) => { ev.stopPropagation(); finish('skip'); });
      document.addEventListener('keydown', onKey, true);
      update();
    }, 320);
    capT = setTimeout(() => finish('cap'), CAP_MS);
    watchT = setInterval(() => { if (!ended && Date.now() - lastByteAt > NOPROGRESS_MS && doneCount() < total) finish('stall'); }, 2000);
    if (!todo.length) { finish('done'); return; }
    let idx = 0, active = 0;
    const next = () => {
      if (ended || me !== runSeq) return;
      while (active < FG_CONC && idx < todo.length) {
        const a = todo[idx++]; if (LOADED.has(a.url) || INFLIGHT.has(a.url)) continue;
        active++;
        let mine = 0;
        const isCrit = crit.includes(a) && a.kind === 'img';
        fetchOne(a, { high: true, onBytes: (n) => { mine += n; inflightBytes += n; lastByteAt = Date.now(); if (overlay) update(); } })
          .then(() => { stats.loaded++; return isCrit ? hold(a) : null; }, (e) => { if (!(e && e.name === 'AbortError' && me !== runSeq)) { FAILED.add(a.url); stats.failed++; } })
          .finally(() => {
            inflightBytes = Math.max(0, inflightBytes - mine); active--;
            if (ended || me !== runSeq) return;
            update();
            if (doneCount() >= total) finish('done'); else next();
          });
      }
      if (!active && idx >= todo.length && !ended) finish(doneCount() >= total ? 'done' : 'partial');
    };
    next();
  };

  const askUser = (id, key, all, crit) => {
    ensureCss(); unmountAsk();
    const rest = all.filter((a) => !LOADED.has(a.url) && !FAILED.has(a.url));
    const est = rest.reduce((n, a) => n + guess(a.url), 0);
    const el = document.createElement('div'); el.id = 'svAsk'; el.setAttribute('role', 'dialog');
    el.innerHTML = `<span>Connexion mobile ou économie de données : le chapitre n'est pas téléchargé d'office.</span>
<button type="button" class="go">Charger le chapitre (≈ ${mo(est)} Mo)</button><button type="button" class="sec">Non merci</button>`;
    document.body.appendChild(el); ask = el;
    const close = () => { clearTimeout(t); unmountAsk(); };
    el.querySelector('.go').addEventListener('click', (ev) => { ev.stopPropagation(); close(); startRun(id, key, all, crit, all.length - rest.length); });
    el.querySelector('.sec').addEventListener('click', (ev) => { ev.stopPropagation(); close(); bump(assetsOf(order(id, chapters()[key] || [id], LOOKAHEAD)), true); });
    const t = setTimeout(() => { if (ask === el) { unmountAsk(); bump(assetsOf(order(id, chapters()[key] || [id], LOOKAHEAD)), true); } }, 12000);
  };

  const enter = (id, key, first) => {
    const ids = chapters()[key] || [id];
    const all = chapterAssets(key);
    const fromKey = lastKey;
    const info = releaseFor(all, fromKey, key);
    const ordered = order(id, ids, ids.length);
    let crit = assetsOf(ordered.slice(0, CRIT_SCENES));
    const fa = crit.find((a) => a.kind === 'audio'); crit = crit.filter((a) => a.kind !== 'audio' || a === fa);
    /* mise en tête de l'ordre de chargement : les fichiers de la scène courante d'abord */
    const head = assetsOf(ordered);
    const rest = head.filter((a) => !LOADED.has(a.url) && !FAILED.has(a.url));
    if (!rest.length) { stats.last = { ...info, instant: true }; crit.filter((a) => a.kind === 'img').forEach((a) => { hold(a); }); return; }
    if (lite()) askUser(id, key, head, crit);
    else startRun(id, key, head, crit, head.length - rest.length);
  };

  /* ── Crochet : à chaque rendu (y compris à la reprise d'une sauvegarde) ── */
  const onScene = () => {
    let id = ''; try { id = state && state.scene; } catch (_e) {}
    if (!id || typeof S === 'undefined' || !S[id]) return;
    const key = chapterKey(id);
    if (!key) return;                                 // scène transitoire (duel, fin) : on reste dans le chapitre courant
    if (key !== lastKey) {
      const first = !lastKey; const prev = lastKey; lastKey = key; lastScene = id;
      if (disabled()) return;
      if (run) { run.skip = null; runSeq++; run = null; unmount(); }   // on a quitté le chapitre en cours de chargement
      unmountAsk();
      try { enter(id, key, first); } catch (e) { console.warn('[chapter-preload]', e); }
      return;
    }
    if (id !== lastScene) {
      lastScene = id;
      if (disabled()) return;
      try { bump(assetsOf(order(id, chapters()[key] || [id], LOOKAHEAD)), true); } catch (_e) {}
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
    stats: () => ({ ...stats, loadedFiles: LOADED.size, held: HELD.size, queued: bgQueue.length, inflight: INFLIGHT.size, kept: HELD.size }),
    active: () => !!run,
    skip: () => { if (run && run.skip) run.skip(); },
    reset: () => { lastKey = ''; lastScene = ''; },
    chapterKey, chapters, chapterAssets, held: () => Array.from(HELD.keys()),
    /* v0.449 : lecture seule pour le moniteur de performances (dimensions des images gardées décodées) */
    heldInfo: () => Array.from(HELD.entries()).map(([u, im]) => ({ url: u, w: im.naturalWidth || 0, h: im.naturalHeight || 0 })),
    limits: () => ({ fgConc: FG_CONC, bgConc: BG_CONC, keepMax: KEEP_MAX }),
  };
  window.SylviniaChapterPreload = api;
  window.SylviniaFinalePreload = api; // ancien nom (compatibilité des tests)
})();
