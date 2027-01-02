/* Mode Histoire — correctifs ciblés du playtest du 1er janvier. Aucun changement de difficulté. */
(() => {
  'use strict';
  const flagLabels = {
    c14GroupRetreatPlan: 'Préparer les voies de repli avec Draven',
    c14GroupPreparedWithRemerii: 'Se préparer avec Remerii',
    c14GroupRested: 'Se reposer avant l’offensive',
    c12iAnchoredInMemory: 'S’ancrer dans le souvenir',
    c13iTruthPrepared: 'Préparer la vérité lors du dialogue précédent',
    rem_c9_read_naiah: 'Lire la peur derrière le rire de Naïah',
  };
  const names = { audace:'Audace', sangfroid:'Sang-froid', lucidite:'Lucidité', resonance:'Résonance', lien:'Lien Remerii', pacteNaiah:'Pacte Naïah' };
  // Use the effective requirements attached to the engine choice, not a parsed narrative note.
  window.sylviniaChoiceRequirements = function(ch, cadran=false) {
    if (!ch) return '';
    const intro = !cadran && typeof isIntroScene==='function' && isIntroScene();
    const src = intro ? state.introStats||{} : state.stats||{};
    const introLabels = typeof introStatNames==='object' ? introStatNames : {};
    const show = req => Object.entries(req||{}).map(([k,v])=>`${names[k]||introLabels[k]||k} ${Number(src[k])||0}/${v}`).join(' + ');
    const groups = [];
    if (ch.requires && Object.keys(ch.requires).length) groups.push(show(ch.requires));
    // The Cadran actually implements requiresAny; ordinary choices are guarded by their requires / flags.
    if (cadran && Array.isArray(ch.requiresAny) && ch.requiresAny.length) groups.push(ch.requiresAny.map(r=>'('+show(r)+')').join(' OU '));
    if (!cadran && ch.requiresFlags) Object.entries(ch.requiresFlags).forEach(([k,v],i)=> {
      groups.push(`${flagLabels[k]||`Condition narrative ${i+1}`} : ${(state.flags||{})[k]===v?'remplie':'non remplie'}`);
    });
    if (!cadran && Array.isArray(ch.requiresAnyFlags) && ch.requiresAnyFlags.length) {
      groups.push(ch.requiresAnyFlags.map((k,i)=>`${flagLabels[k]||`Souvenir antérieur ${i+1}`} : ${(state.flags||{})[k]===true?'rempli':'non rempli'}`).join(' OU '));
    }
    return groups.length?(state.devMode?'DEV · Conditions ignorées : ':'Requis : ')+groups.join(' · '):'';
  };
  if(typeof choiceNote==='function'){
    const previousNote=choiceNote;
    window.choiceNote=choiceNote=function(ch){
      const req=window.sylviniaChoiceRequirements(ch,false);
      if(!req)return previousNote.apply(this,arguments);
      const narrative=String(ch?.note||'').split(' · ').filter(part=>!/^\s*(?:Audace|Lucidité|Sang-froid|Résonance|Lien Remerii)\s+\d+\s*$/i.test(part)).join(' · ');
      return [req,narrative].filter(Boolean).join(' · ');
    };
  }
  const choiceName = {hylee:'d’Hylee',iriana:'d’Iriana',valurn:'de Valurn',draven:'de Draven',lineva:'de Lineva',remerii:'de Remerii',naiah:'de Naïah',amanea:'d’Amanea',tia:'de Tia',allenna:'d’Allenna',saidin:'de Saidin'};
  window.sylviniaChoiceHeader = function(id=state.scene){
    const sc=S[id]||{};
    const key=String(id||'');
    // Explicit POV takes priority. Shared/group or ambiguous scenes stay neutral.
    let pov=String(sc.pov||'').toLowerCase();
    if(!pov){
      if(/^c4v_|^c7_/.test(key))pov='valurn';
      else if(/^c4d_/.test(key))pov='draven';
      else if(/^c1[123]i_/.test(key))pov='iriana';
      else if(/^(?:intro_|p\d|s\d|c[2356]_)/.test(key))pov='hylee';
    }
    return choiceName[pov]?`Le choix ${choiceName[pov]}`:'Le choix';
  };

  // C7: manual menu/Signets pause only, shared by classic and astral navigation.
  // Preserve the deadline for the same actual step; never replenish time on a rerender.
  const pauseReasons=new Set();
  const timerKey=d=>`${d.phase}:${d.step}:${d.qte?`${d.qte.round??0}:${d.qte.index??0}`:'choice'}`;
  const activeC7=()=>String(state.scene||'').startsWith('c7_duel')&&state.c7Naiah&&!state.c7Naiah.waiting;
  function stopInterval(){ if(window.__c7NaiahTimerInterval){clearInterval(window.__c7NaiahTimerInterval);window.__c7NaiahTimerInterval=null;} }
  function pause(reason='overlay'){
    // Do not retain stale C7 pause reasons from navigation elsewhere.
    if(!activeC7())return;
    pauseReasons.add(reason);
    const d=state.c7Naiah,key=timerKey(d);
    if(d.timerKey===key&&d.pausedTimerKey!==key&&Number.isFinite(d.deadline)&&d.deadline>0){
      d.pausedTimerRemaining=Math.max(0,d.deadline-Date.now());
      d.pausedTimerKey=key; d.deadline=0;
      if(typeof save==='function')save();
    }
    stopInterval();
  }
  function start(){
    if(!activeC7()) return;
    const d=state.c7Naiah,key=timerKey(d);
    if(d.timerKey!==key){
      d.timerKey=key; d.deadlineDuration=c7TimerDuration(); d.deadline=0;
      delete d.pausedTimerRemaining;delete d.pausedTimerKey;
    }
    stopInterval();
    if(pauseReasons.size){
      if(d.pausedTimerKey!==key){
        d.pausedTimerRemaining=d.deadline>0?Math.max(0,d.deadline-Date.now()):d.deadlineDuration;
        d.pausedTimerKey=key;d.deadline=0;
      }
      return;
    }
    if(d.pausedTimerKey===key&&Number.isFinite(d.pausedTimerRemaining)){
      d.deadline=Date.now()+d.pausedTimerRemaining;
      delete d.pausedTimerKey;delete d.pausedTimerRemaining;
    }else if(!d.deadline){d.deadline=Date.now()+d.deadlineDuration;}
    updateC7NaiahTimerDisplay();
    if(activeC7()&&!pauseReasons.size&&state.c7Naiah===d&&timerKey(d)===key)window.__c7NaiahTimerInterval=setInterval(updateC7NaiahTimerDisplay,120);
  }
  function resume(reason='overlay'){
    const wasPaused=pauseReasons.delete(reason);
    if(activeC7()&&!pauseReasons.size&&(wasPaused||!window.__c7NaiahTimerInterval)){start();}
    else if(!String(state.scene||'').startsWith('c7_duel'))pauseReasons.clear();
  }
  window.sylviniaPauseC7Timer=pause; window.sylviniaResumeC7Timer=resume;
  if(typeof startC7NaiahTimer==='function') window.startC7NaiahTimer=startC7NaiahTimer=start;
  const previousSetScreen=setScreen;
  window.setScreen=setScreen=function(name){
    if(name!=='game')pause('screen');
    const result=previousSetScreen.apply(this,arguments);
    if(name==='game')resume('screen');
    return result;
  };
  const previousGo=go;
  window.go=go=function(next,opts){
    if(!String(next||'').startsWith('c7_duel')){
      // Menus are paused by setScreen instead of treating them as a completed duel.
      if(next!=='menu')pauseReasons.clear();
    }
    return previousGo.apply(this,arguments);
  };

  // Keep the chapter ID/route stable, but render its human-readable suffix (e.g. XI-I).
  const pretty=value=>typeof value==='string'?value.replace(/(Chapitre\s+[IVXL]+)_([IG])\b/g,'$1-$2').replace(/^(Chapitre\s+[IVXL]+)\s*·\s*\1\b/,'$1'):value;
  if(typeof getSceneChapterLabel==='function'){
    const previous=getSceneChapterLabel;
    window.getSceneChapterLabel=getSceneChapterLabel=function(id){return pretty(previous.apply(this,arguments));};
  }
  Object.values(S).forEach(sc=>{if(sc){sc.title=pretty(sc.title);sc.sub=pretty(sc.sub);}});
  // Avoid out-of-range /30 or /15 implying value loss: the gauges keep their existing scale.
  // Scoped Cadran composition: never change the other battles.
  const style=document.createElement('style'); style.id='sv-playtest-cadran';
  style.textContent=`#stage.c5SageLayout .chars.trioChars .char.center{max-width:31%!important;max-height:70%!important} #stage.c5SageLayout .chars.trioChars .char.left,#stage.c5SageLayout .chars.trioChars .char.right{max-width:31%!important;max-height:76%!important}`;
  document.head.appendChild(style);
  const previousRender=render;
  window.render=render=function(){
    if(state.scene!=='c5_sage_start')document.getElementById('stage')?.classList.remove('c5SageLayout');
    return previousRender.apply(this,arguments);
  };
})();
