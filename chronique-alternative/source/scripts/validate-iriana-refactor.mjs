import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const hooksId = "iriana-test-hooks";
const actions = ["game", "dialogue", "modal", "setModal", "startDate", "startDateIntimacy", "setGame", "openCharacterScene", "advanceDialogue", "selectChoice", "startSecretConversation"];
const exports = ["createGame", "hydrateGame", "DEFAULT_PLAYER", "routeAvailableAtPlace", "routeNarrativeReady", "characterPlace", "sceneFor", "choicesForDialogue", "secretConversationReady", "relationshipNarrativeProgress", "socialSceneReady"];
const server = await createServer({ root, appType: "custom", logLevel: "silent", server: { middlewareMode: true }, plugins: [{
  name: "iriana-test-engine",
  enforce: "pre",
  resolveId(id) { return id === hooksId ? "\0" + id : undefined; },
  load(id) { if (id === "\0" + hooksId) return `
    let slots = [], cursor = 0;
    export function reset() { slots = []; cursor = 0; }
    export function beginRender() { cursor = 0; }
    export function useState(initial) { const i = cursor++; if (!(i in slots)) slots[i] = typeof initial === 'function' ? initial() : initial; return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }]; }
    export function useRef(value) { return useState({current:value})[0]; }
    export function useEffect() {}
    export function useLayoutEffect() {}
    export function useCallback(value) { return value; }
    export const Fragment = 'fragment';`;
  },
  transform(code, id) {
    if (!id.endsWith("/src/page.tsx")) return;
    return code.replace('from "react";', `from "${hooksId}";`)
      .replace('  if (screen === "title") {', `  return { ${actions.join(", ")} };\n  if (screen === "title") {`)
      + `\nexport { ${exports.join(", ")} };`;
  },
}] });
try {
  const page = await server.ssrLoadModule("/src/page.tsx");
  const hooks = await server.ssrLoadModule(hooksId);
  const routes = await server.ssrLoadModule("/src/iriana-routes.ts");
  const data = await server.ssrLoadModule("/src/game-data.ts");
  const world = await server.ssrLoadModule("/src/world-data.ts");
  const secrets = await server.ssrLoadModule("/src/heritages-data.ts");
  const social = await server.ssrLoadModule("/src/social-scenes.ts");
  const ambient = await server.ssrLoadModule("/src/ambient-dialogues.ts");
  const IRIANA = data.CHARACTERS.find((c) => c.id === "iriana");
  const LORE = "knows_iriana_soul_sealed";
  const scenes = routes.IRIANA_ROUTES;
  const confidences = secrets.SECRET_CONVERSATIONS.filter((s) => s.character === "iriana");
  const ordinary = ambient.AMBIENT_LINES.iriana.filter((s) => !s.requiresFlags?.some((f) => f.startsWith("bellirith")));
  const fresh = () => {
    const game = page.createGame({ ...page.DEFAULT_PLAYER, name: "Essai", intimacy: "ellipse" });
    game.history = ["campaign-imperial-audience"];
    game.flags.push("story-route-algratal", "story-two-routes-open");
    Object.assign(game.relationships.iriana, { met: true });
    game.location = "algratal";
    game.settings.unlockAll = false;
    return game;
  };
  let api;
  function render() { hooks.beginRender(); return api = page.default(); }
  function init(game) { hooks.reset(); render().setGame(structuredClone(game)); return render(); }
  function act(name, ...args) { api[name](...args); return render(); }
  function place(game, scene) {
    const spot = world.ROUTE_SPOTS[scene.id];
    const period = data.PERIODS.findIndex((p) => p.id === world.ROUTE_PERIODS[scene.id][0]);
    for (let day = Math.max(game.day, scene.dayMin); day < game.day + 120; day++) {
      if (page.characterPlace(IRIANA, day, period, game.flags, game.housing).spot === spot)
        return { ...game, day, period, spot, location: "algratal" };
    }
    throw new Error(`${scene.id}: aucun créneau jouable`);
  }
  function play(id, choose, kind = "route") {
    if (kind === "date") act("startDate", id);
    else if (kind === "secret") act("startSecretConversation", id);
    else act("openCharacterScene", "iriana");
    if (id) assert.equal(api.dialogue?.scene.id, id);
    const shown = [];
    let steps = 0;
    while (api.dialogue) {
      assert.ok(++steps < 180, "Le dialogue doit se terminer");
      const { phase, lines, lineIndex } = api.dialogue;
      shown.push(lines[lineIndex]?.text || "");
      if (phase === "choices" || phase === "relation-choices") {
        const picked = page.choicesForDialogue(api.dialogue, api.game).find(choose);
        assert.ok(picked, `Aucun choix pertinent pour ${api.dialogue.scene.id}`);
        act("selectChoice", picked);
      } else act("advanceDialogue");
    }
    return shown.join("\n");
  }
  const game = fresh();
  assert.equal(page.routeNarrativeReady(scenes[0], { ...game, history: [] }), false);
  assert.deepEqual(confidences.map((s) => s.tier), [20, 40, 60, 80]);
  assert.ok(confidences.every((s) => !s.minDesire && !s.reveals.includes(LORE) && !s.requiresKnowledge?.includes(LORE)));
  assert.ok(!ordinary.some((s) => s.id === "iriana-lettre"));
  assert.ok(ordinary.length >= 22);
  assert.ok(ordinary.filter((s) => s.choices.some((c) => c.effects.desire > 0) && s.choices.some((c) => !c.effects.desire && (c.effects.affection || c.effects.trust))).length >= 6);
  assert.ok(scenes.every((s) => !data.routeKnowledgeRequirements(s).length && !s.intimate));
  assert.ok(confidences.every((s) => !JSON.stringify(s).includes("scellé mon âme")));
  
  let state = game;
  const playedAmbient = new Set();
  for (const scene of scenes) {
    let candidate = place(state, scene);
    assert.equal(page.sceneFor("iriana", state.relationships.iriana.stage, state.history)?.id, scene.id);
    for (let i = 0; !page.routeAvailableAtPlace(scene, candidate) && i < 10; i++) {
      init({ ...candidate, period: 0, spot: "algratal-palace-quarters" });
      act("openCharacterScene", "iriana");
      assert.ok(["ambient", "social"].includes(api.dialogue?.scene.kind), api.dialogue?.scene.id);
      const id = api.dialogue.scene.id;
      const ordinaryVisit = api.dialogue.scene.kind === "ambient";
      // Le bouton joueur est testé sur la vraie couche React, pas une simulation des gains.
      while (api.dialogue?.phase !== "choices") act("advanceDialogue");
      const neutral = page.choicesForDialogue(api.dialogue, api.game).find((c) => !c.effects.desire);
      act("selectChoice", neutral);
      while (api.dialogue) act("advanceDialogue");
      if (ordinaryVisit) playedAmbient.add(id);
      state = api.game;
      candidate = place(state, scene);
    }
    init(candidate);
    assert.ok(page.routeAvailableAtPlace(scene, api.game), `${scene.title}: disponible sans confidences`);
    const words = play(scene.id, (c) => !c.effects.desire && (scene.stage !== 4 || c.id === "iri-end-stay"));
    assert.equal(words.includes("a scellé mon âme"), scene.stage === 4);
    state = api.game;
    assert.equal(state.knowledge.includes(LORE), scene.stage === 4);
    assert.equal(state.relationships.iriana.desire, 0);
    assert.equal(state.secretHistory.length, 0);
  }
  assert.ok(playedAmbient.size >= 1);
  assert.equal(page.relationshipNarrativeProgress(state, "iriana").completed, 5);
  assert.equal(page.sceneFor("iriana", 5, state.history), undefined);
  assert.equal(new Set(state.history.filter((id) => id.startsWith("iriana-alamma-"))).size, 5);
  console.log("OK · cinq épisodes joués, estime par moments libres, zéro désir et zéro confidence");
  
  for (const sec of confidences) {
    const max = { ...state, secretHistory: [], knowledge: [], relationships: { ...state.relationships, iriana: { ...state.relationships.iriana, affection: sec.tier, trust: 0 } } };
    assert.equal(page.secretConversationReady(sec, max, false), true);
    max.relationships.iriana.affection--;
    assert.equal(page.secretConversationReady(sec, max, false), false);
  }
  const late = structuredClone(state);
  late.knowledge = []; late.relationships.iriana.affection = 80; late.relationships.iriana.trust = 0;
  late.spot = "algratal-palace-quarters"; late.period = 0;
  init(late);
  play(confidences[0].id, c => c.effects.desire > 0, "secret");
  assert.equal(api.game.relationships.iriana.desire, 2);
  assert.equal(api.game.knowledge.includes(LORE), false);
  console.log("OK · quatre paliers exacts, flirt facultatif avec gain de Désir, aucun spoiler des confidences");
  
  const authored = (scene) => [...scene.intro, ...scene.choices.flatMap(c => c.response)].map(l => l.text).join("\n");
  assert.ok(scenes.slice(0, 4).every(s => s.intro.length >= 11 && s.choices.every(c => s.intro.length + c.response.length >= 20)), "Chaque acte a plusieurs temps avant le choix");
  assert.ok(scenes.slice(0, 4).every(s => !authored(s).includes("scellé mon âme")));
  const flagsFrom = (scene, index) => scene.choices[index].effects.flags;
  const workshop = routes.irianaRouteVariant(scenes[1], flagsFrom(scenes[0], 1));
  assert.match(authored(workshop), /avant même qu’Iriana ait à le demander/);
  const proof = routes.irianaRouteVariant(scenes[2], flagsFrom(scenes[1], 0));
  const witness = routes.irianaRouteVariant(scenes[2], flagsFrom(scenes[1], 1));
  const dated = routes.irianaRouteVariant(scenes[2], flagsFrom(scenes[1], 2));
  assert.match(authored(proof), /les deux pointes rentrent au même endroit/);
  assert.match(authored(witness), /ce qu’Alamma exigeait de la pièce/);
  assert.match(authored(dated), /réduit la recherche à deux jours/);
  const publicScene = routes.irianaRouteVariant(scenes[3], [...flagsFrom(scenes[1], 0), ...flagsFrom(scenes[2], 0)]);
  assert.match(authored(publicScene), /Vous posez l’essai de l’atelier/);
  assert.ok(publicScene.choices.every(c => c.response.some(l => l.text.includes("contresigne"))));
  assert.ok(!authored(publicScene).includes("{{"));
  const v1Flags = ["iriana-inventory-owner-first", "iriana-hearing-mark", "iriana-hearing-receipt"];
  for (const scene of scenes.slice(1)) {
    const old = fresh();
    old.flags.push(...v1Flags);
    old.history.push(...scenes.slice(0, scene.stage).map(s => s.id));
    Object.assign(old.relationships.iriana, { stage: scene.stage, trust: 45, affection: 45 });
    init(place(page.hydrateGame(old), scene));
    assert.equal(page.sceneFor("iriana", scene.stage, api.game.history)?.id, scene.id);
    const lines = play(scene.id, c => !c.effects.desire);
    assert.ok(!lines.includes("{{"), scene.id);
    assert.match(lines, /sceau|empreinte/, scene.id);
    assert.equal(api.game.knowledge.includes(LORE), scene.stage === 4);
    assert.equal(api.game.relationships.iriana.desire, 0);
  }
  assert.deepEqual(scenes[4].intro.filter(l => l.cast).map(l => l.cast), [["iriana", "valurn"], ["iriana"]]);
  console.log("OK · trois pistes de preuve, raccords jouables aux quatre points de reprise du fil V1, secret préservé");

  const legacy = { ...fresh(), version: 18 };
  legacy.history.push("iriana-0","iriana-1","iriana-2","iriana-3","iriana-4");
  Object.assign(legacy.relationships.iriana, { stage: 5, affection: 48, trust: 49, desire: 16 });
  legacy.dateHistory = ["date-iriana-market"];
  const loaded = page.hydrateGame(legacy);
  assert.equal(loaded.relationships.iriana.stage, 5);
  assert.equal(loaded.relationships.iriana.desire, 16);
  assert.deepEqual(loaded.dateHistory, legacy.dateHistory);
  assert.equal(page.sceneFor("iriana", 5, loaded.history)?.id, scenes[0].id);
  assert.equal(page.relationshipNarrativeProgress(loaded, "iriana").completed, 0);
  assert.ok(!loaded.knowledge.includes(LORE));
  assert.ok(social.SOCIAL_SCENES.find((s) => s.id === "iv-open-truth").requiresFlags.includes("iv-cross-quest-open"));
  assert.ok(!social.SOCIAL_SCENES.some((s) => s.id === "iriana-after-mother"));
  console.log("OK · ancienne sauvegarde intacte, nouveau fil accessible, aucune annonce prématurée du trouple");
  const { DATE_SCENES } = await server.ssrLoadModule("/src/date-scenes.ts");
  const dates = DATE_SCENES.filter((date) => date.character === "iriana");
  assert.deepEqual(dates.map((date) => date.id), ["date-iriana-market", "date-iriana-ballroom"]);
  for (const [index, date] of dates.entries()) {
    const prefix = index === 0 ? "dim" : "dib";
    const baseline = structuredClone(state);
    Object.assign(baseline.relationships.iriana, { stage: 5, trust: 55, affection: 55 });
    assert.ok(date.intro.length >= 12);
    assert.deepEqual(date.choices.filter((choice) => choice.effects.desire).map((choice) => choice.id), [prefix + "-a"]);
    for (const suffix of ["-l", "-s"]) {
      // Même une jauge déjà haute ne transforme pas un choix amical en invitation.
      baseline.relationships.iriana.desire = 50;
      init(baseline);
      play(date.id, (choice) => choice.id === prefix + suffix, "date");
      assert.equal(api.modal?.kind, "date-result");
      assert.equal(api.game.relationships.iriana.desire, 50);
      assert.ok(api.game.dateHistory.includes(date.id));
      act("startDateIntimacy", date.id);
      assert.equal(api.modal?.kind, "date-result");
      assert.ok(!api.game.flags.includes("iriana-platonic"));
    }
    const gain = date.choices.find((choice) => choice.id === prefix + "-a").effects.desire;
    for (const offset of [-1, 0]) {
      baseline.relationships.iriana.desire = date.minDesire - gain + offset;
      init(baseline);
      play(date.id, (choice) => choice.id === prefix + "-a", "date");
      assert.equal(api.game.relationships.iriana.desire, date.minDesire + offset);
      assert.equal(api.modal?.kind, "date-result");
      act("startDateIntimacy", date.id);
      assert.equal(api.modal?.kind, offset ? "date-result" : "intimacy");
      act("setModal", null);
      act("startDateIntimacy", date.id);
      assert.equal(api.modal, null, "Refuser ou quitter le résultat ne laisse pas d’accord en attente");
    }
  }
  console.log("OK · deux rendez-vous, amitié même à fort Désir, flirt au seuil exact, fermeture sans verrou");
} finally {
  await server.close();
}
