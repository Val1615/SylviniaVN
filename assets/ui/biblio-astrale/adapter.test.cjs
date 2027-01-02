/* Targeted tests for the adapter's display and navigation contracts.
 * Run: node assets/ui/biblio-astrale/adapter.test.cjs
 * These unit tests execute the production functions with minimal DOM doubles.
 * They do not substitute for visual testing of the actual index.html runtime.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const src = fs.readFileSync(path.join(__dirname, "adapter.js"), "utf8");
const css = fs.readFileSync(path.join(__dirname, "adapter.css"), "utf8");
const between = (from, to) => {
  const i = src.indexOf(from), j = src.indexOf(to, i + from.length);
  assert(i !== -1 && j !== -1, from);
  return src.slice(i, j);
};
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const box = {innerHTML:"",hidden:true};
const state = {scene:"c2_45",stats:{audace:2,lucidite:50,lien:43},c7Naiah:{pacte:18}};
const log = [], notes = [], timer = [];
let clicks = 0, resumes = 0;
const ctx = vm.createContext({
  esc, // actual esc semantics copied to test harness; all behavior under test is production code
  console, URLSearchParams, Math, Object, Array,
  ROM:["","I","II","III","IV"], VLAB:{audace:["audace","Audace","AU"],lucidite:["lucidite","Lucidité","LU"],pacteNaiah:["pacteNaiah","Pacte de Naïah","PN"]},
  J:{id:"c2_45",p:2,M:{combat:false,choix:[]},pages:["a","b","c"]},
  G:{journal:log,reg:{facile:true}}, PB:{dataset:{ecran:"jeu"},classList:{contains:()=>false}},
  window:{sylviniaPauseC7Timer:()=>timer.push("pause"),sylviniaResumeC7Timer:()=>timer.push("resume")},
  document:{body:{classList:{contains:()=>false}},getElementById:()=>null},
  H:"#/jeu", pilote:false, $:sel=>sel==="#couche"?{childElementCount:ctx.overlay||0}:box, $$:()=>[],
  ST:()=>state, S_:()=>({}), fn:n=>n==="resume"?()=>resumes++:n==="sylviniaChoiceHeader"?()=>"Le choix d’Iriana":null,
  actif:()=>true, son:()=>{}, sauver:()=>{}, toast:html=>notes.push(html),
  planifierMaj:()=>{}, syncCouches:()=>{}, setTimeout:()=>{}, aller:h=>{ctx.destination=h},
  afficherPage:()=>{}, moteurJeu:()=>{}, route:()=>{}, majJeu:()=>{}, allerSceneMoteur:()=>{},
  fermerCouche:()=>{}, ouvrirCouche:()=>{}, queueMicrotask:()=>{}
});
vm.runInContext([
  between("const brut =", "\nconst estIntime"),
  between("function effetPacteBouton(", "\nfunction lireMoteur"),
  between("function lienRetourLecture(", "\nfunction monter"),
  between("function reprendre(", "\nactions.nouvelle"),
  between("function synchroniserChronoC7(", "\nfunction aller"),
  between("function declencher(", "\nfunction avancer"),
  between("function montrerChoix(", '\nactions["retour-page"]')
].join("\n"),ctx);
const run = code => vm.runInContext(code,ctx);

// S12: exactly engine-provided conjunction/disjunction/narrative labels; no fabricated threshold.
const req = "Audace 16/25 (non atteint) ET Lucidité 43/10 · Requis narratif : choix préparatoire";
ctx.req=req;
assert.equal(run('conditionsBouton({dataset:{baRequirements:req}},["Requis : Lucidité 43/10"])'),req);
assert.equal(run('conditionsBouton({dataset:{}},["Requis : Audace 16/25","Requis : Lucidité 43/10"])'),"Requis : Audace 16/25 · Requis : Lucidité 43/10");
assert.equal(run('conditionsBouton({dataset:{}},["PN +2"])'),"");
assert.equal(run('effetPacteBouton({dataset:{baPacte:"+2"}},{pacteNaiah:1}).pacteNaiah'),2);
assert.equal(run('effetPacteBouton({dataset:{baPacte:"0"}},{pacteNaiah:1}).pacteNaiah'),0);
assert.equal(run('effetPacteBouton({dataset:{baPacte:"PN+2"}},{}).pacteNaiah'),undefined);
ctx.J.M.choix=[{label:"Choix stratégique : essai",verrou:true,req,eff:{},note:"PN +2"},{label:"Option",verrou:true,req:"<img src=x onerror=alert(1)>",eff:{}}];
run("montrerChoix()");
assert(box.innerHTML.includes(req));
assert(box.innerHTML.includes("aria-disabled"));
assert(box.innerHTML.includes("PN +2"));
assert(box.innerHTML.includes("Le choix d’Iriana"));
assert(box.innerHTML.includes("&lt;img"));
assert(!box.innerHTML.includes("<img src=x"));

// S14/S16: one delegated click; journal and toast use actual observed delta, not preview.
ctx.J.M.choix=[];
ctx.choice={b:{disabled:false,isConnected:true,click(){clicks++;state.stats.audace+=2;state.c7Naiah.pacte+=3;}},ch:{},label:"Réponse",eff:{audace:1,pacteNaiah:1}};
run("choisir(choice)");
assert.equal(clicks,1);
assert.deepEqual(JSON.parse(JSON.stringify(log[0].eff)),{audace:2,pacteNaiah:3});
assert(notes.at(-1).includes("Audace +2"));
assert(notes.at(-1).includes("Pacte de Naïah +3"));
ctx.choice.b.disabled=true;
run("choisir(choice)");
assert.equal(clicks,1);
assert.equal(run('brut("rupture.<b>Conséquence</b>Le choix")'),"rupture. Conséquence Le choix");
assert.equal(run('brut("<span>anticipation</span><b>Réaction de Remerii</b>Le choix")'),"anticipation Réaction de Remerii Le choix");

// S17: return to the exact subpage of the same scene, do not rewind a different scene.
assert.equal(run('lienRetourLecture("#/jeu")'),"#/jeu?lecture=c2_45&p=2");
run('reprendre(lienRetourLecture("#/jeu"))');
assert.equal(resumes,1);
assert.equal(ctx.destination,"#/jeu?p=2");
state.scene="c3_01";
run('reprendre("#/jeu?lecture=c2_45&p=2")');
assert.equal(ctx.destination,"#/jeu");

// S18: pause only while the UI isn't real gameplay; resume on actual return.
run("synchroniserChronoC7()");
assert.equal(timer.at(-1),"resume");
ctx.overlay=1;run("synchroniserChronoC7()");assert.equal(timer.at(-1),"pause");
ctx.overlay=0;ctx.H="#/progression";run("synchroniserChronoC7()");assert.equal(timer.at(-1),"pause");
ctx.H="#/jeu";ctx.PB.dataset.ecran="progression";run("synchroniserChronoC7()");assert.equal(timer.at(-1),"pause");
ctx.PB.dataset.ecran="jeu";run("synchroniserChronoC7()");assert.equal(timer.at(-1),"resume");

// S14/S24/S15 UI invariants: no invented hard caps, clear counters, single scrolling zone.
assert(src.includes("Valeurs globales du récit"));
assert(src.includes("Souvenirs de progression"));
assert(src.includes("Fragments du Némésis"));
assert(src.includes(" / 6<em>manuels</em>"));
assert(css.includes(".jeu.cadran .sprites .sprite.center"));
assert(css.includes("justify-content:safe flex-end"));
assert(css.includes("max-height:none;min-height:0;overflow:visible"));
assert(css.includes("--ba-toast-height"));
console.log("Bibliothèque astrale: requirements, single-click real gains, text separation, page return, timer UI, counters and CSS invariants OK");

// S15 regression: production engine button must survive the Astrale adapter as an explicit action.
function checkCadranStart(engine, adapter, assert) {
  function extract(src, from, to) {
    const i=src.indexOf(from), j=src.indexOf(to,i+from.length);
    assert(i>=0 && j>i, from); return src.slice(i,j);
  }
  const engineFn=extract(engine,"function renderC5SageDuel(scene)","function finishC5SageDuel()");
  const adapterFn=extract(adapter,"function effetPacteBouton(","\nfunction ecranJeu");
  const elements={}, buttons=[];
  const clazz=(initial="")=>({add(){},contains(n){return initial.split(" ").includes(n);}});
  const get=(id)=>elements[id]??(elements[id]={classList:clazz(id==="stage"?"combatMode":""),querySelectorAll:()=>[],style:{},textContent:"",innerHTML:"",appendChild(b){buttons.push(b);}});
  const mkButton=()=>({className:"",style:{},dataset:{},disabled:false,hidden:false,closest:()=>null,
    get classList(){return clazz(this.className);},querySelector(){return this;},
    cloneNode(){return {textContent:this.innerHTML.replace(/<[^>]+>/g,"").replace(/›/g,""),querySelectorAll:()=>[]};},
    querySelectorAll:()=>[],click(){this.onclick?.();}});
  const doc={getElementById:get,querySelectorAll:q=>q==="#choices button"?buttons:[],createElement:mkButton};
  const state={scene:"c5_sage_start",stats:{},c5SageDuel:{step:0,waiting:false,clarity:0,fractures:0}};
  const step={phase:"test",title:"test",speaker:"Saidin",text:"Question longue",choices:[]};
  let timerStarts=0;
  Object.defineProperty(get("choices"),"innerHTML",{set(){buttons.length=0;},get(){return "";}});
  const no=()=>{};
  const render=new Function("document","state","C5_SAGE_DUEL_STEPS","clearC5SageTimer","updateC5SageTimerDisplay","startC5SageTimer","getSceneChapterLabel","setStageBg","playMusic","paintSceneChars","updateDevUI","save","updateProgressUI",engineFn+"\nreturn renderC5SageDuel;")(doc,state,[step],no,no,()=>timerStarts++,()=>"",no,no,no,no,no,no);
  const read=new Function("document","ST","S_","A_","texteCombat","brut","valeursObservees","val","fn",adapterFn+"\nreturn lireMoteur;")(doc,()=>state,()=>({}),()=>({}),()=>step.text,s=>String(s??""),()=>({}),()=>null,()=>null);
  render({});
  assert(timerStarts===0,"No timer before explicit start");
  assert(buttons.length===1 && buttons[0].dataset.baAction==="cadran-start","Explicit start button");
  const m=read();
  assert(m.cont===null && m.choix.length===1,"Astrale must expose an actual choice, not generic advance");
  assert(m.choix[0].label==="Commencer la manche (30 s)","Exact visible start label");
  m.choix[0].b.click();
  assert(timerStarts===1 && state.c5SageDuel.readyStep===0,"Only explicit click begins timer");
  const continuation=mkButton(); continuation.className="choiceBtn continueBtn"; continuation.innerHTML="<span>Continuer</span>"; buttons.push(continuation);
  assert(read().cont===buttons[0],"Standard continuation still works");
}

checkCadranStart(fs.readFileSync(path.join(__dirname,'../../../index.html'),'utf8'),src,assert);
const logBeforeStart=log.length;
ctx.choice={b:{disabled:false,isConnected:true,dataset:{baAction:'cadran-start'},click(){clicks++;}},ch:null,label:'Commencer la manche (30 s)',eff:{}};
run('choisir(choice)');
assert.equal(log.length,logBeforeStart,'Starting a timer is not a narrative choice');
console.log('Cadran: explicit start in Astrale, no auto-start, no spurious journal choice');
