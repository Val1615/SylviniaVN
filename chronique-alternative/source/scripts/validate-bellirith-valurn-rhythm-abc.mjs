import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const server = await createServer({ root, appType: "custom", logLevel: "silent", server: { middlewareMode: true } });

try {
  const { bvIntimacyScene } = await server.ssrLoadModule("/src/bellirith-valurn-intimacy.ts");
  const { bvRenderChapters } = await server.ssrLoadModule("/src/bellirith-valurn-intimacy-kit.ts");
  const { bvLegacyRhythm, bvLegacyValurnMood, BV_ABC_ACTS, bvAbcPassageKey } = await server.ssrLoadModule("/src/bellirith-valurn-rhythm-abc.ts");
  const { BV_ABC_GESTES } = await server.ssrLoadModule("/src/bellirith-valurn-intimacy-gestes.ts");
  const { bvDActLabel } = await server.ssrLoadModule("/src/bellirith-valurn-rhythm-d.ts");
  const { bvDActMotif } = await server.ssrLoadModule("/src/rhythm-anchors.ts");
  const { isBVDValurnMood } = await server.ssrLoadModule("/src/bellirith-valurn-sprites-d.ts");
  const { INTIMATE_SPRITE_MOODS } = await server.ssrLoadModule("/src/intimate-sprite-system.ts");
  const engine = await server.ssrLoadModule("/src/rhythm-intimacy-engine.ts");
  const expected = {
    a: [["bellirith", 7, 9, 10]],
    b: [["valurn", 7, 9, 10]],
    c: [["bellirith", 2, 4, 5], ["valurn", 8, 10, 11]],
  };
  const ids = new Set();
  for (const [voie, passages] of Object.entries(expected)) for (const sex of ["femme", "homme"]) {
    const scene = bvIntimacyScene(voie, sex);
    for (const mode of ["tendre", "ellipse", "suggestif", "explicite"]) {
      const chapters = bvRenderChapters(scene, mode);
      const kits = bvLegacyRhythm(scene, chapters, mode);
      if (mode === "tendre" || mode === "ellipse") {
        assert.deepEqual(kits, []);
        assert.ok(chapters.every((_, i) => !bvLegacyValurnMood(scene, mode, i)));
        continue;
      }
      assert.deepEqual(kits.map((k) => [k.character, k.start, k.end, k.returnChapter]), passages);
      for (const kit of kits) {
        const partner = kit.character === "bellirith" ? "Bellirith" : "Valurn";
        assert.ok(!ids.has(kit.scene.id), kit.scene.id);
        ids.add(kit.scene.id);
        assert.equal(kit.profile.relationPenalty, 0);
        assert.ok(kit.sections.every((s) => !s.baits && !s.aura));
        assert.ok([...kit.scene.teases, ...Object.values(kit.scene.conclusions).flatMap((e) => e.lines)].every((line) => line.speaker === partner));
        if (mode === "suggestif") {
          // Suggestif : comportement d’origine, trois phases, aucun arrêt au bord.
          assert.equal(kit.sections.length, 3);
          assert.ok(kit.sections.every((s) => !s.bord) && !kit.bvActs);
          for (const section of kit.scene.sections) assert.deepEqual([section.intro, ...section.tierLines.flat()], chapters[section.chapter], "le texte joué reste celui de la scène");
        } else {
          // Explicite : une phase par acte écrit, deux par séquence ; jouer ou passer donne le même texte.
          const key = bvAbcPassageKey(voie, sex, kit.character);
          const acts = kit.bvActs;
          assert.equal(acts.length, 6, `${key} : six actes`);
          assert.equal(BV_ABC_GESTES[key].length, 6);
          assert.deepEqual(kit.scene.sections.map((t) => t.chapter), [0, 0, 1, 1, 2, 2].map((k) => kit.start + k));
          for (let k = 0; k < 3; k++) {
            const pair = kit.scene.sections.slice(k * 2, k * 2 + 2).flatMap((t) => [t.intro, ...t.tierLines.flat()]);
            assert.deepEqual(pair, chapters[kit.start + k], `${key} : séquence ${kit.start + k + 1} = ses deux phases`);
          }
          const me = kit.character;
          const actors = new Set(acts.map((a) => a.agent));
          assert.ok(actors.has(me) && actors.has("joueur"), `${key} : chacun mène au moins un acte`);
          assert.ok(acts.every((a) => [a.agent, a.cible].includes(me) && [a.agent, a.cible].includes("joueur") && (!a.second || [a.second.agent, a.second.cible].every((x) => x === me || x === "joueur"))), `${key} : duo seulement`);
          assert.ok(new Set(acts.map((a) => a.geste)).size >= 3, `${key} : gestes variés`);
          assert.ok(new Set(acts.map((a) => a.tempo)).size === 3, `${key} : lent, moyen, vif`);
          assert.equal(acts.at(-1).tempo, "vif", `${key} : le sommet est vif`);
          assert.ok(acts.some((a) => a.bord) && acts.some((a) => a.relay), `${key} : un arrêt au bord et une vague`);
          if (sex === "homme" && me === "bellirith" || sex === "femme" && me === "valurn") assert.ok(acts.some((a) => a.geste === "rein" || a.geste === "chevauche"), `${key} : pénétration`);
          if (sex === "femme" && me === "bellirith") assert.ok(acts.every((a) => a.geste !== "rein" && a.geste !== "chevauche"), `${key} : deux femmes, sans pénétration par les reins`);
          for (const [i, act] of acts.entries()) {
            const def = kit.sections[i];
            const text = kit.scene.sections[i];
            const { bpm, steps } = bvDActMotif(act);
            assert.equal(def.bpm, bpm); assert.deepEqual(def.motif, steps);
            assert.equal(text.label, bvDActLabel(act));
            assert.equal(Boolean(def.bord), Boolean(act.bord));
            assert.equal(text.voice.length, 1); assert.equal(text.voice[0].speaker, partner);
            if (i === 5) assert.ok(def.ramp && !def.ramp.relay, "montée au sommet");
            else assert.equal(Boolean(def.ramp?.relay), Boolean(act.relay));
            if (me === "bellirith") assert.ok(INTIMATE_SPRITE_MOODS.bellirith.includes(act.bellirithMood), `${key} humeur ${act.bellirithMood}`);
            else assert.ok(isBVDValurnMood(act.valurnMood), `${key} humeur ${act.valurnMood}`);
            const sigs = steps.map((st) => st.sig);
            if (act.agent === me) assert.ok(sigs.includes(me === "bellirith" ? "b" : "v"), `${key} ${i} : notes de ${partner}`);
            else assert.ok(sigs.some((g) => g === undefined), `${key} ${i} : notes du joueur`);
          }
          assert.equal(Object.keys(BV_ABC_ACTS).length, 8);
        }
        for (const section of kit.scene.sections) {
          const other = partner === "Bellirith" ? "Valurn" : "Bellirith";
          assert.ok(!chapters[section.chapter].some((line) => line.speaker === other), "pas de réplique du deuxième personnage pendant le jeu");
          assert.equal(Boolean(bvLegacyValurnMood(scene, mode, section.chapter)), partner === "Valurn");
        }
        if (partner === "Valurn") {
          assert.deepEqual(kit.profile.voice.groups, {});
          assert.equal(kit.profile.voices, undefined);
        }
        for (const difficulty of ["doux", "normal", "intense"]) {
          const notes = engine.buildRhythmChart(difficulty, kit.sections);
          // Pièges : seulement les arrêts au bord écrits (Explicite), jamais en Suggestif.
          assert.ok(notes.length > 10);
          assert.equal(notes.filter((n) => engine.isRhythmTrap(n)).length, kit.sections.filter((s) => s.bord).length);
          const gap = engine.RHYTHM_DIFFICULTIES[difficulty].good * 2 * 0.99;
          assert.ok(notes.slice(1).every((n, i) => n.time - notes[i].time >= gap), "fenêtres de jeu distinctes");
        }
      }
      if (voie === "c") {
        assert.ok(!bvLegacyValurnMood(scene, mode, 6), "galerie : pas de sprite torse nu");
        assert.ok(!bvLegacyValurnMood(scene, mode, 7), "deuxième rencontre : Valurn encore habillé");
        assert.ok(!bvLegacyValurnMood(scene, mode, 11), "réveil : pas de sprite");
      }
    }
  }
  assert.equal(ids.size, 16, "quatre passages × deux corps × deux modes");
  console.log("Voies A, B, C : 16 partitions (Explicite : six actes par passage, gestes, bords, vagues et sommets ; Suggestif inchangé), continuité des passages et des sprites vérifiée.");
} finally {
  await server.close();
}
