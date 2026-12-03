import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const server = await createServer({ root, appType: "custom", logLevel: "silent", server: { middlewareMode: true } });

try {
  const { bvIntimacyScene } = await server.ssrLoadModule("/src/bellirith-valurn-intimacy.ts");
  const { bvRenderChapters } = await server.ssrLoadModule("/src/bellirith-valurn-intimacy-kit.ts");
  const { bvLegacyRhythm, bvLegacyValurnMood } = await server.ssrLoadModule("/src/bellirith-valurn-rhythm-abc.ts");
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
        assert.ok(kit.sections.every((s) => !s.baits && !s.aura && !s.bord));
        assert.ok([...kit.scene.teases, ...Object.values(kit.scene.conclusions).flatMap((e) => e.lines)].every((line) => line.speaker === partner));
        for (const section of kit.scene.sections) {
          assert.deepEqual([section.intro, ...section.tierLines.flat()], chapters[section.chapter], "le texte joué reste celui de la scène");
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
          assert.ok(notes.length > 10 && notes.every((n) => !engine.isRhythmTrap(n)));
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
  console.log("Voies A, B, C : 16 partitions, continuité des passages et des sprites vérifiée.");
} finally {
  await server.close();
}
