// Régressions Sillage — node --test test/sillage-playtest-2027-01-02.test.cjs
// Test hors navigateur : exécute les fonctions du runtime réellement livrées,
// sans charger les médias, simuler un clic QTE ni modifier une sauvegarde joueur.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = (file) => fs.readFileSync(path.join(__dirname, '..', 'fusion', file), 'utf8');
const read = (file) => src(file);
function extract(s, start, end, from = 0) {
  const a = s.indexOf(start, from);
  assert.notEqual(a, -1, start);
  const b = s.indexOf(end, a + start.length);
  assert.notEqual(b, -1, end);
  return s.slice(a, b);
}
const duelSource = read('story-finale-duels.js');
function realCalc(state) {
  const config = extract(duelSource, 's08: {', '\n  };', duelSource.indexOf('const DUELS'));
  const calc = extract(duelSource, '  const flags =', '  const POV');
  const extra = extract(duelSource, '    if (DUELS.s08) DUELS.s08.qteExtra', '\n  };');
  return new Function('state', 'const DUELS={' + config + '};\n' + calc + extra + '\nreturn calc;')(state);
}

test('S20 — 2304 combinaisons, coûts exacts, routes possibles (garde de fin de manche)', () => {
  const cost = { gorge: 4, portail: 5, tenir: 2 };
  let checks = 0;
  const passes = {};
  for (const guardian of ['assaut', 'rempart', 'tout']) {
    for (const dragon of Object.keys(cost)) {
      let good = 0;
      for (let mask = 0; mask < 256; mask++) {
        const flags = { s08Gardien: guardian, s08Sync: 'ok', s08Dragon: dragon };
        for (let q = 1; q <= 8; q++) flags['s08Q' + q] = mask & (1 << (q - 1)) ? 'ok' : 'fail';
        const calc = realCalc({ flags });
        const prev = calc('s08', 3), post = calc('s08', 4);
        assert.equal(prev.flux, flags.s08Q6 === 'ok' ? 10 : 8);
        assert.equal(post.flux, prev.flux - cost[dragon]);
        if (post.blizzard > 0 && post.pression <= 5) good++;
        checks++;
      }
      assert.ok(good > 0, guardian + '/' + dragon);
      passes[guardian + '/' + dragon] = good;
    }
  }
  assert.equal(checks, 2304);
  // Comptage de la seule garde de manche 4 (non un décompte de parties
  // légitimes gagnées : les gardes antérieures restent à passer).
  assert.deepEqual(passes, {
    'assaut/gorge': 86, 'assaut/portail': 76, 'assaut/tenir': 156,
    'rempart/gorge': 100, 'rempart/portail': 86, 'rempart/tenir': 158,
    'tout/gorge': 16, 'tout/portail': 4, 'tout/tenir': 76
  });
});

test('S20 — 36 variantes nouvelles/anciennes avec QTE restants réussis, et crédit sync', () => {
  const cost = { gorge: 4, portail: 5, tenir: 2 };
  let checks = 0;
  for (const guardian of ['assaut', 'rempart', 'tout']) {
    for (const conduit of ['ok', 'fail']) {
      for (const dragon of Object.keys(cost)) {
        for (const savedSync of [true, false]) {
          const flags = { s08Gardien: guardian, s08Q1:'ok', s08Q2:'ok',
            s08Q3:'ok', s08Q5:'ok', s08Q6:conduit, s08Dragon:dragon };
          if (savedSync) flags.s08Sync = 'ok';
          const calc = realCalc({ flags });
          const prev = calc('s08',3), post = calc('s08',4), done = calc('s08',5);
          assert.equal(prev.flux, conduit === 'ok' ? 10 : 8);
          assert.equal(post.flux, prev.flux - cost[dragon]);
          assert.equal(done.pression, 0);
          assert.ok(post.blizzard > 0);
          checks++;
        }
      }
    }
  }
  assert.equal(checks, 36);
  const sync = extract(read('story-finale-s06.js'), '    c18_bh_sync: {', '    c18_bh_sync_r:');
  assert.match(sync, /fqte:\s*\{[\s\S]*okFlags:\s*\{\s*s08Sync:\s*'ok'\s*\}/);
});

test('S20 — neuf scènes intercalaires conservent la manche du HUD', () => {
  const step = new Function(extract(duelSource, '  const s08HudStep =', '  const hudHtml =') + '\nreturn s08HudStep;')();
  const cases = [
    ['c18_bh_avant_tour_qte',1], ['c18_sceau_qte',2], ['c18_medig_2',2], ['c18_arcane_wait',2],
    ['c18_bh_conduit_qte',3], ['c18_dragon_3',3], ['c18_bh_charge_qte',3],
    ['c18_valurn_renvoi_3',4], ['c18_bh_portail_qte',4]
  ];
  for (const [id, expected] of cases) assert.equal(step({fduel:'s08',fstep:0}, id), expected, id);
  assert.equal(step({fduel:'s08',fgameover:true,fstep:2}, 'c18_bh_portail_qte'), 2);
  assert.equal(step({fduel:'s07',fstep:1}, 'c18_bh_portail_qte'), 1);
});

function catalogue() {
  const w = {};
  for (const file of ['story-authored-scenes.js','story-moments.js','story-dialogues.js','story-periods.js']) {
    new Function('window', read(file))(w);
  }
  return w.SylviniaStoryContent;
}
test('S03/S08 — catalogue complet, trois choix Draven et décors réutilisés', () => {
  const content = catalogue();
  assert.equal(content.periods.length, 19);
  const spot = content.byId['algratal-apres-conseil'].spots.find(s => s.id === 'caserne');
  const act = spot.activities.find(x => x.id === 'preparation-combat');
  assert.equal(act.choices.length, 3);
  for (const choice of act.choices) assert.ok(choice.effects.flags.includes('c14GroupRetreatPlan'));
  assert.equal(spot.background, 'c8_camp_base');
  const forthaven = content.byId['forthaven-apres-draven'];
  const bg = Object.fromEntries(forthaven.spots.map(x => [x.id,x.background]));
  assert.equal(bg.quais, './chronique-alternative/assets/backgrounds/forthaven.webp');
  assert.equal(bg.remparts, './chronique-alternative/assets/places/forthaven.jpg');
  assert.equal(bg['salle-guerre'], 'c4d_warroom_night');
});

test('S03 — cinq cas de migration runtime, pas de flag pour une activité inachevée', () => {
  const content = catalogue();
  const fakeDoc = {
    createElement:()=>({setAttribute(){},addEventListener(){}}),
    addEventListener(){}, body:{appendChild(){},contains(){return true}}
  };
  const scenarios = [
    ['pending',{pendingActivity:{activityId:'preparation-combat'},completedActivities:[]},false],
    ['completed',{completedActivities:['caserne/preparation-combat']},true],
    ['legacy',{completedActivities:['preparation-combat']},true],
    ['recorded',{actions:[{spotId:'caserne',activityId:'preparation-combat'}]},true],
    ['other-act',{completedActivities:['caserne/other']},false]
  ];
  for (const [name, run, expected] of scenarios) {
    const w = {SylviniaStoryContent:content};
    const state = {stats:{lien:1},flags:{existing:true},storyWorld:{periodRuns:{'algratal-apres-conseil':run}}};
    new Function('window','document','state','S','A','console',read('story-world.js'))(
      w,fakeDoc,state,{}, {},{info(){},warn(){}}
    );
    assert.equal(!!state.flags.c14GroupRetreatPlan, expected, name);
    assert.equal(state.flags.existing, true, name);
  }
});
