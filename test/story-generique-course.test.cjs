/* Générique v0.433 : données de mise en scène (node test/story-generique-course.test.cjs). */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "fusion/story-generique-credits.js"), "utf8"), ctx);
const D = ctx.window.SylviniaGeneriqueData;
// Déroulé : participation, Votre Chronique, crédits réels, mot de l’auteur.
assert.deepEqual([...D.acts.map((a) => a.id)], ["participation", "chronique", "acte3", "acte4"]);
// Acte I : 8 cartons, alternance stricte gauche/droite, pseudonyme seul.
const c = D.cartons;
assert.equal(c.items.length, 8);
c.items.forEach((it, i) => assert.equal(it.side, i % 2 ? "droite" : "gauche", it.role));
assert.equal(c.name, "Le Chroniqueur Vagabond");
assert.deepEqual([...c.final.lines], ["Un jeu, bien sûr, du", "Chroniqueur Vagabond"]);
// Faux crédits : 12 personnages puis « Vous » ; images existantes.
const cast = D.acts[0].blocks;
assert.equal(cast.length, 13);
assert.equal(cast[12].items[1].text, "Vous");
for (const b of cast.slice(0, 12)) assert.ok(fs.existsSync(path.join(root, b.bg.src)), b.bg.src);
// Crédits réels obligatoires conservés.
const names = D.acts[2].blocks.flatMap((b) => b.items).filter((i) => i.type === "credit").map((i) => i.name);
for (const n of ["ChatGPT", "GrokBot", "Grok Imagine", "Grok Imagine & Seedance", "Le Chroniqueur Vagabond", "Suno"]) assert.ok(names.includes(n), n);
// Course : ordre V01-V05, V06 non bouclée, ancres croissantes, fichiers présents ou repli signalé.
const K = D.course;
assert.deepEqual([...K.order], ["V01", "V02", "V03", "V04", "V05"]);
assert.equal(K.clips.V06.loop, false);
const idx = K.cues.map((q) => K.order.indexOf(q.clip));
assert.deepEqual([...idx], [...idx].sort((a, b) => a - b));
const present = Object.entries(K.clips).filter(([, v]) => fs.existsSync(path.join(root, v.src))).map(([k]) => k);

// Musique dédiée : piste présente, configurable, distincte du thème du menu.
assert.equal(D.track, "music_generique");
assert.ok(D.music && D.music.src);
assert.ok(fs.existsSync(path.join(root, D.music.src)), D.music.src);
assert.ok(D.music.loopCrossfade > 0 && D.music.loopTail > 0);
assert.equal(fs.statSync(path.join(root, D.music.src)).size, 4736692);
// v0.439 : deux OST enchaînées (plus de boucle), parodie de générique.
assert.ok(D.music.second && fs.existsSync(path.join(root, D.music.second.src)), "OST 2");
assert.equal(fs.statSync(path.join(root, D.music.second.src)).size, 5525867);
assert.ok(D.music.durations.length === 2 && D.music.second.startBefore > D.music.second.crossfade);
assert.ok(D.pace && D.pace.min > 0 && D.pace.min < 1 && D.pace.max >= 1);
const advs = D.cartons.items.map((c) => c.adv || "");
assert.ok(advs.slice(0, 4).every((a) => !a), "les premiers cartons n’ont aucun adverbe");
const used = advs.filter(Boolean);
assert.ok(used.length >= 3 && advs.slice(4).every(Boolean), "les adverbes commencent à mi-parcours");
assert.equal(new Set(used).size, used.length, "aucun adverbe répété");
assert.ok(!used.some((a) => D.cartons.final.lines[0].includes(a)), "le carton final ne répète pas un adverbe");
const blocks = D.acts.flatMap((a) => a.blocks || []);
const ids = blocks.map((b) => b.id);
assert.ok(!ids.includes("nom-partout"), "la parodie est dans les cartons, plus à la fin");
assert.ok(D.cartons.sans && D.cartons.sans.name === "Le Chroniqueur Vagabond" && /nom partout/.test(D.cartons.sans.line) && D.cartons.sans.kicker === "Sans oublier");
assert.ok(D.bilan && D.bilan.chemin && D.bilan.traits);

console.log("story-generique-course : ok (vidéos présentes : " + present.join(", ") + ", musique " + D.track + ")");
