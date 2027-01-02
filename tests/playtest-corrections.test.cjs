/* Régressions Sillage, exécutées sur les fonctions source de production, sans sauvegarde réelle. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const index = fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const source = fs.readFileSync(path.join(__dirname,'../fusion/story-playtest-corrections.js'),'utf8');
let now=1000, sequence=0, rendered=0, saved=0, refused=0;
const flags = {introComplete:true,chapter6Complete:true};
const entry = {scene:'c7_01',stats:{audace:16,lucidite:48},inventory:['jeton','baton_apprenti_renforce'],flags,memories:['avant'],journalFragments:['ch1'],sceneRewards:['before'],history:['c6_32'],storyWorld:{relationships:{remerii:{affection:20}},resources:{coins:5}},musicOn:true};
const ctx={state:JSON.parse(JSON.stringify(entry)),S:{},document:{head:{appendChild(){}},createElement(){return {textContent:'',id:''}},getElementById(){return {classList:{remove(){}}}}},
  Date:{now:()=>now},setInterval:()=>++sequence,clearInterval(){},clearTimeout(){},save:()=>saved++,setScreen(){},render:()=>rendered++,go(){},clearC7NaiahTimer(){},toast(){refused++},isIntroScene:()=>false,
  startC7NaiahTimer(){},c7TimerDuration:()=>5000,updateC7NaiahTimerDisplay(){},getSceneChapterLabel:()=> 'Chapitre XI_I · Test'};
ctx.window=ctx; vm.createContext(ctx);
const snapshotStart=index.indexOf('function captureC7EntrySnapshot()');
const snapshotEnd=index.indexOf('function setStageBg(',snapshotStart);
assert.ok(snapshotStart>0&&snapshotEnd>snapshotStart);
vm.runInContext(index.slice(snapshotStart,snapshotEnd),ctx);
ctx.captureC7EntrySnapshot();
const snapshot=JSON.stringify(ctx.state.c7EntrySnapshot);
for(let tries=0; tries<2; tries++){
  Object.assign(ctx.state.stats,{lucidite:55}); ctx.state.inventory.push('gain'); ctx.state.flags.c7Extra=true; ctx.state.memories.push('apres'); ctx.state.storyWorld.relationships.remerii.affection=99;ctx.state.storyWorld.resources.coins=20;ctx.state.scene='c7_bad_mental';ctx.state.musicOn=false;
  ctx.restartChapter7();
  assert.equal(ctx.state.scene,'c7_01');assert.equal(ctx.state.stats.lucidite,48);assert.equal(ctx.state.inventory.length,2);assert.equal(ctx.state.flags.c7Extra,undefined);assert.equal(ctx.state.memories.length,1);assert.equal(ctx.state.storyWorld.relationships.remerii.affection,20);assert.equal(ctx.state.storyWorld.resources.coins,5);assert.equal(ctx.state.musicOn,false);assert.equal(JSON.stringify(ctx.state.c7EntrySnapshot),snapshot);assert.equal(ctx.state.c7EntrySnapshot.c7EntrySnapshot,undefined);
}
delete ctx.state.c7EntrySnapshot; ctx.state.scene='c7_bad_mental'; ctx.restartChapter7();assert.equal(refused,1);assert.equal(ctx.state.scene,'c7_bad_mental');
// Canonical fragment evaluation with a polluted legacy inventory.
ctx.ensureProgressDefaults=()=>{};ctx.isIntroEndingScene=()=>false;
const rankStart=index.lastIndexOf('function currentChapterRank()'); const rankEnd=index.indexOf('window.visibleJournalFragmentOrder=',rankStart);
const frStart=index.lastIndexOf('window.journalFragmentUnlocked=journalFragmentUnlocked=function(key)');const frEnd=index.indexOf('// Nettoie immédiatement',frStart);
assert.ok(rankStart>0&&frStart>0&&frEnd>frStart);ctx.journalFragmentUnlocked=()=>false;
vm.runInContext(index.slice(rankStart,rankEnd)+index.slice(frStart,frEnd),ctx);
ctx.state={scene:'c8_01',flags:{chapter6Complete:true,chapter7Complete:true},journalFragments:['ch7','ch8','ch9']};assert.equal(ctx.journalFragmentUnlocked('ch7'),true);assert.equal(ctx.journalFragmentUnlocked('ch8'),false);assert.equal(ctx.journalFragmentUnlocked('ch9'),false);
ctx.state.scene='c8_end';assert.equal(ctx.journalFragmentUnlocked('ch8'),true);assert.equal(ctx.journalFragmentUnlocked('ch9'),false);ctx.state.scene='c9_end';assert.equal(ctx.journalFragmentUnlocked('ch9'),true);
ctx.state.flags.introComplete=true;assert.equal(ctx.journalFragmentUnlocked('intro'),true);
// Exact condition metadata, POV and real timer API.
ctx.state={scene:'c7_duel1',stats:{audace:16,lucidite:43},flags:{},c7Naiah:{phase:'duel1',step:0,pacte:0,waiting:false}};
vm.runInContext(source,ctx);
assert.match(ctx.sylviniaChoiceRequirements({requires:{audace:25,lucidite:25}},true),/Audace 16\/25.*Lucidité 43\/25/);
assert.match(ctx.sylviniaChoiceRequirements({requires:{lucidite:42},requiresFlags:{c13iTruthPrepared:true}}),/non remplie/);
assert.match(ctx.sylviniaChoiceRequirements({requiresAny:[{audace:25},{lucidite:25}]},true),/OU/);
assert.equal(ctx.sylviniaChoiceHeader('c7_duel1'),'Le choix de Valurn');assert.equal(ctx.sylviniaChoiceHeader('c11i_024'),'Le choix d’Iriana');assert.equal(ctx.sylviniaChoiceHeader('c12g_050'),'Le choix');
ctx.startC7NaiahTimer(); assert.equal(ctx.state.c7Naiah.deadline,6000);now=2000;ctx.startC7NaiahTimer();assert.equal(ctx.state.c7Naiah.deadline,6000);
ctx.sylviniaPauseC7Timer();assert.equal(ctx.state.c7Naiah.pausedTimerRemaining,4000);now=9000;ctx.startC7NaiahTimer();assert.equal(ctx.state.c7Naiah.pausedTimerRemaining,4000);ctx.sylviniaResumeC7Timer();assert.equal(ctx.state.c7Naiah.deadline,13000);now=10000;ctx.state.c7Naiah.step=1;ctx.startC7NaiahTimer();assert.equal(ctx.state.c7Naiah.deadline,15000);
// Dynamic scenes evaluate the exact text branch using current state, not an invented game object.
function sceneText(id){const m=index.match(new RegExp('"'+id+'"\\s*:\\s*\\{[\\s\\S]*?"text"\\s*:\\s*(\\(\\) => [^\\n]+),')); assert.ok(m,id); return vm.runInContext(m[1],ctx)();}
ctx.state.inventory=['baton_apprenti_renforce'];assert.match(sceneText('c3_55'),/bâton d’apprentie renforcé/);assert.match(sceneText('c3_44_staff'),/cristal bleu pâle/);ctx.state.inventory=['baton_cerisier_noir_accorde'];assert.match(sceneText('c3_55'),/bâton de cerisier noir/);assert.match(sceneText('c3_44_staff'),/cristal violet sombre/);
ctx.state.storyWorld={resources:{coins:5}};assert.match(sceneText('c6_04'),/garde mes pièces/);ctx.state.storyWorld.resources.coins=0;assert.match(sceneText('c6_04'),/je n’ai rien/);
console.log('Playtest corrections: snapshot full rollback twice, legacy safe, canonical fragments, exact requirements, POV, C7 duration/menus and dynamic text branches OK.');
