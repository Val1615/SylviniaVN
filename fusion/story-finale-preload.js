/* Mode Histoire · Final du Tome I : écran de chargement à l’entrée des Chapitres XVII, XVIII et de l’Épilogue.
   Il précharge (et décode) le début du chapitre : fonds, sprites et première musique, pour une lecture fluide, avec une durée plafonnée.
   Le reste du chapitre est ensuite récupéré en arrière-plan, à basse priorité, quelques scènes en avance sur le joueur.
   Aucun fichier n’est modifié ; l’écran est contournable (bouton « Passer » ou Échap) et n’interfère pas avec l’audio.
   Désactivation : ?nopreload=1 dans l’adresse, ou localStorage « sylvinia_nopreload » = 1. */
(() => {
  'use strict';
  if (window.SylviniaFinalePreload) return;

  const CH = /^c(17|18|19)_/;
  const CAP_MS = 10000;        // l’écran ne bloque jamais plus longtemps
  const ITEM_MS = 12000;       // temporisation d’un fichier du lot critique
  const CRIT_SCENES = 8;       // scènes dont les fichiers sont attendus
  const LOOKAHEAD = 12;        // scènes préchargées en avance ensuite
  const done = {};
  const SEEN = new Set();      // fichiers déjà lancés
  const KEEP = [];             // images décodées gardées en mémoire (lot critique seulement)
  const stats = { shown: 0, items: 0, loaded: 0, failed: 0, ms: 0, capped: 0, skipped: 0, background: 0 };
  let lastChap = '', lastScene = '', overlay = null, active = false, bgBusy = 0;
  const Q = [];

  const params = (() => { try { return new URLSearchParams(location.search); } catch (_e) { return new URLSearchParams(''); } })();
  const disabled = () => { if (params.has('nopreload')) return true; try { return localStorage.getItem('sylvinia_nopreload') === '1'; } catch (_e) { return false; } };
  const conn = () => navigator.connection || {};
  const lite = () => { const c = conn(); return !!c.saveData || c.type === 'cellular' || /^(slow-2g|2g|3g)$/.test(c.effectiveType || ''); };
  const reduced = () => {
    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (_e) {}
    try { return !!(window.BibliothequeAstrale && BibliothequeAstrale.reg && BibliothequeAstrale.reg.reduit); } catch (_e) { return false; }
  };
  const urlOf = (k) => { try { return (typeof A !== 'undefined' && A[k]) || ''; } catch (_e) { return ''; } };
  const kindOf = (u) => (/\.(mp3|ogg|wav|m4a|aac)(\?|$)/i.test(u) ? 'audio' : 'img');

  /* ── Ordre de lecture probable : parcours en largeur depuis la scène courante, puis le reste du chapitre ── */
  const nextsOf = (s) => {
    const o = [];
    try { if (typeof s.next === 'string') o.push(s.next); } catch (_e) {}
    try { (s.choices || []).forEach((c) => { if (c && typeof c.next === 'string') o.push(c.next); }); } catch (_e) {}
    return o;
  };
  const order = (start, cap, whole) => {
    const out = [], seen = new Set(), q = [start];
    while (q.length && out.length < cap) {
      const id = q.shift();
      if (seen.has(id) || !S[id] || !CH.test(id)) continue;
      seen.add(id); out.push(id); nextsOf(S[id]).forEach((n) => q.push(n));
    }
    if (whole) {
      const pref = start.slice(0, 4);
      Object.keys(S).forEach((id) => { if (id.startsWith(pref) && !seen.has(id)) { seen.add(id); out.push(id); } });
    }
    return out;
  };
  const assetsOf = (ids) => {
    const out = [], have = new Set();
    const add = (k) => { const u = k && urlOf(k); if (u && !u.startsWith('data:') && !have.has(u)) { have.add(u); out.push({ url: u, kind: kindOf(u) }); } };
    ids.forEach((id) => { const s = S[id]; if (!s) return; add(s.bg); try { (s.chars || []).forEach((c) => add(c && c[1])); } catch (_e) {} add(s.music); });
    return out;
  };

  /* ── Récupération (progression octet par octet quand le serveur donne la taille) ── */
  const fetchOne = (a, onProg, ms) => {
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ms && ac ? setTimeout(() => ac.abort(), ms) : 0;
    return fetch(a.url, { cache: 'force-cache', signal: ac ? ac.signal : undefined, priority: ms ? 'high' : 'low' })
      .then(async (r) => {
        if (!r.ok) throw new Error('http ' + r.status);
        const total = +r.headers.get('content-length') || 0; let got = 0;
        if (r.body && r.body.getReader) {
          const rd = r.body.getReader();
          for (;;) { const x = await rd.read(); if (x.done) break; got += x.value.length; if (onProg) onProg(got, total); }
        } else { const b = await r.arrayBuffer(); got = b.byteLength; if (onProg) onProg(got, got); }
        return got;
      })
      .finally(() => clearTimeout(timer));
  };
  const viaImage = (a) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('img')); im.src = a.url; });
  const decode = async (a) => {
    try {
      const im = new Image(); im.decoding = 'async'; im.src = a.url;
      if (im.decode) await im.decode(); else await new Promise((r) => { im.onload = r; im.onerror = r; });
      KEEP.push(im); if (KEEP.length > 28) KEEP.shift();
    } catch (_e) {}
  };

  /* ── Arrière-plan : file à basse priorité, 2 requêtes en parallèle ── */
  const pump = () => {
    while (bgBusy < 2 && Q.length) {
      const a = Q.shift(); if (SEEN.has(a.url)) continue;
      SEEN.add(a.url); bgBusy++;
      fetchOne(a, null, 0).then(() => { stats.background++; }, () => {}).finally(() => { bgBusy--; setTimeout(pump, 30); });
    }
  };
  const bump = (list, front) => {
    const fresh = list.filter((a) => !SEEN.has(a.url));
    if (!fresh.length) return;
    const urls = new Set(fresh.map((a) => a.url));
    for (let i = Q.length - 1; i >= 0; i--) if (urls.has(Q[i].url)) Q.splice(i, 1);
    if (front) Q.unshift(...fresh); else Q.push(...fresh);
    pump();
  };

  /* ── Écran ── */
  const CSS = `
#svLoad{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:clamp(10px,2.4vh,22px);padding:24px;box-sizing:border-box;color:#f3e4b5;text-align:center;font-family:"Cormorant Garamond","Cormorant",Georgia,serif;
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
#svLoad .svlBar{position:relative;width:min(340px,70vw);height:3px;background:rgba(216,189,120,.2);border-radius:2px;overflow:hidden;margin-top:6px}
#svLoad .svlBar i{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#8a6a2e,#ffd98a);box-shadow:0 0 10px rgba(255,217,138,.7)}
#svLoad .svlNum{font:500 12px/1 "Inter",system-ui,sans-serif;letter-spacing:.12em;color:#a89c78}
#svLoad button{position:absolute;right:max(16px,3vw);bottom:max(14px,3vh);background:none;border:1px solid rgba(216,189,120,.35);color:#d8bd78;font:600 11px/1 "Cinzel","Cormorant Garamond",serif;letter-spacing:.22em;text-transform:uppercase;padding:9px 14px;border-radius:2px;cursor:pointer;opacity:.7}
#svLoad button:hover,#svLoad button:focus-visible{opacity:1;border-color:#ffd98a;outline:none}
@keyframes svLoadIn{to{opacity:1}}
@keyframes svLoadOut{from{opacity:1}to{opacity:0}}
@keyframes svlPage{0%,12%{transform:rotateY(0)}50%{transform:rotateY(-168deg)}88%,100%{transform:rotateY(-168deg);opacity:.15}}
#svLoad.red{animation:svLoadIn .01s ease .3s forwards}
#svLoad.red.out{animation:svLoadOut .3s ease forwards}
#svLoad.red .svlBook i:nth-child(3){animation:none}
@media (prefers-reduced-motion:reduce){#svLoad .svlBook i:nth-child(3){animation:none}}`;
  const ensureCss = () => {
    if (document.getElementById('svLoadCss')) return;
    const st = document.createElement('style'); st.id = 'svLoadCss'; st.textContent = CSS; document.head.append(st);
  };
  const labelOf = (id) => {
    let l = '';
    try { l = typeof getSceneChapterLabel === 'function' ? String(getSceneChapterLabel(id) || '') : ''; } catch (_e) {}
    const parts = l.split(' · ');
    const kick = parts[0] || (id.startsWith('c19') ? 'Épilogue' : 'Le Final du Tome I');
    const sub = parts.slice(1).join(' · ');
    return { kick, sub };
  };
  const mount = (id) => {
    ensureCss();
    const { kick, sub } = labelOf(id);
    const el = document.createElement('div');
    el.id = 'svLoad'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    if (reduced()) el.classList.add('red');
    el.innerHTML = `<div class="svlStars"></div><div class="svlBook" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
<div class="svlKick"></div><div class="svlTitle">Le Final du Tome I</div><div class="svlSub">Le Chroniqueur Vagabond prépare les pages…</div>
<div class="svlBar"><i></i></div><div class="svlNum">0 %</div><button type="button">Passer</button>`;
    el.querySelector('.svlKick').textContent = kick;
    if (sub) el.querySelector('.svlTitle').textContent = sub.length < 46 ? sub : 'Le Final du Tome I';
    document.body.appendChild(el);
    return el;
  };
  const setProgress = (p, a, b) => {
    if (!overlay) return;
    const bar = overlay.querySelector('.svlBar i'), num = overlay.querySelector('.svlNum');
    if (bar) bar.style.transform = 'scaleX(' + Math.max(0.02, Math.min(1, p)).toFixed(3) + ')';
    if (num) num.textContent = Math.round(p * 100) + ' %' + (b ? '  ·  ' + a + ' / ' + b + ' pages' : '');
  };
  const unmount = () => {
    const el = overlay; overlay = null; if (!el) return;
    document.removeEventListener('keydown', onKey, true);
    el.classList.add('out'); setTimeout(() => el.remove(), 560);
  };
  let skipFn = null;
  const onKey = (ev) => { if (ev.key === 'Escape' && skipFn) { ev.stopPropagation(); skipFn(); } };

  /* ── Entrée dans un chapitre du final ── */
  const run = (id) => {
    if (active) return;
    active = true;
    const t0 = Date.now();
    const ids = order(id, 400, true);
    const all = assetsOf(ids);
    let crit = assetsOf(ids.slice(0, CRIT_SCENES));
    const firstAudio = crit.find((a) => a.kind === 'audio');
    crit = crit.filter((a) => a.kind !== 'audio' || a === firstAudio);
    const todo = crit.filter((a) => !SEEN.has(a.url));
    stats.items = crit.length;
    const prog = new Map(); let finished = 0, ended = false;
    const total = (a) => prog.get(a.url) || { got: 0, total: 0, done: false };
    const weight = (a) => (total(a).total || (a.kind === 'audio' ? 6e6 : 2e6));
    const overall = () => {
      let w = 0, g = 0;
      crit.forEach((a) => { const p = total(a), wt = weight(a); w += wt; g += p.done ? wt : Math.min(wt, p.got); });
      return w ? g / w : 1;
    };
    let shownAt = 0;
    const finish = (why) => {
      if (ended) return; ended = true; skipFn = null;
      stats.ms = Date.now() - t0; if (why === 'cap') stats.capped++; if (why === 'skip') stats.skipped++;
      if (overlay) {
        setProgress(1, crit.length, crit.length);
        const wait = Math.max(0, 700 - (Date.now() - shownAt));
        setTimeout(() => { unmount(); active = false; }, wait);
      } else active = false;
      /* la suite du chapitre, sans bloquer : tout le reste sauf sur connexion lente ou économie de données */
      const rest = lite() ? all.filter((a) => assetsOf(ids.slice(0, LOOKAHEAD)).some((b) => b.url === a.url)) : all;
      bump(rest, false);
    };
    skipFn = () => finish('skip');
    /* l’écran n’apparaît que si le chargement dure : sinon (fichiers déjà en cache) il reste invisible */
    const showT = setTimeout(() => {
      if (ended) return;
      overlay = mount(id); shownAt = Date.now(); stats.shown++;
      overlay.querySelector('button').addEventListener('click', (ev) => { ev.stopPropagation(); finish('skip'); });
      document.addEventListener('keydown', onKey, true);
      setProgress(overall(), finished, crit.length);
    }, 320);
    const capT = setTimeout(() => finish('cap'), CAP_MS);
    const settle = () => { if (ended) return; setProgress(overall(), finished, crit.length); if (finished >= crit.length) { clearTimeout(capT); clearTimeout(showT); finish('done'); } };
    if (!todo.length) { clearTimeout(showT); clearTimeout(capT); finish('done'); return; }
    crit.forEach((a) => {
      const already = SEEN.has(a.url); SEEN.add(a.url);
      const end = (ok) => { prog.set(a.url, { ...total(a), done: true }); finished++; if (ok) stats.loaded++; else stats.failed++; settle(); };
      if (already) { end(true); return; }
      fetchOne(a, (got, tot) => { prog.set(a.url, { got, total: tot, done: false }); if (overlay) setProgress(overall(), finished, crit.length); }, ITEM_MS)
        .catch(() => (a.kind === 'img' ? viaImage(a) : Promise.reject(new Error('audio'))))
        .then(() => (a.kind === 'img' && !ended ? decode(a) : null))
        .then(() => end(true), () => end(false));
    });
  };

  /* ── Crochet : à chaque rendu (y compris à la reprise d’une sauvegarde) ── */
  const onScene = () => {
    let id = ''; try { id = state && state.scene; } catch (_e) {}
    if (!id || typeof S === 'undefined' || !S[id]) return;
    const m = CH.exec(id);
    const chap = m ? 'c' + m[1] : '';
    if (!chap) { lastChap = ''; return; }
    if (disabled()) { lastChap = chap; return; }
    const entering = chap !== lastChap; lastChap = chap;
    if (entering && !done[chap]) { done[chap] = true; run(id); return; }
    if (id !== lastScene) {
      lastScene = id;
      try { bump(assetsOf(order(id, LOOKAHEAD, false)), true); } catch (_e) {}
    }
  };
  const hook = () => {
    if (typeof render !== 'function' || render.__finalePreload) return;
    const prev = render;
    const wrapped = function () {
      const r = prev.apply(this, arguments);
      try { onScene(); } catch (e) { console.warn('[finale-preload]', e); }
      return r;
    };
    wrapped.__finalePreload = true;
    // Conserve la marque du crochet d’atmosphère si elle est déjà posée.
    Object.keys(prev).forEach((k) => { try { wrapped[k] = prev[k]; } catch (_e) {} });
    wrapped.__finalePreload = true;
    render = window.render = wrapped;
  };
  hook(); setTimeout(hook, 0); setTimeout(hook, 120);

  window.SylviniaFinalePreload = {
    stats: () => ({ ...stats, queued: Q.length, kept: KEEP.length }),
    active: () => active,
    skip: () => { if (skipFn) skipFn(); },
    reset: () => { Object.keys(done).forEach((k) => delete done[k]); lastChap = ''; },
    order, assetsOf,
  };
})();
