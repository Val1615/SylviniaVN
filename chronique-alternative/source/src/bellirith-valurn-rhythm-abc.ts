import type { IntimacyMode } from "./date-scenes";
import type { DialogueLine } from "./game-data";
import type { BVIntimacyScene } from "./bellirith-valurn-intimacy-kit";
import type { BVDValurnMood } from "./bellirith-valurn-sprites-d";
import { BV_ABC_GESTES, type BVAbcPassageKey } from "./bellirith-valurn-intimacy-gestes";
import { bvActGesture, bvShapeActs, rhythmReadSeconds, type RhythmKit, type RhythmPhaseCode, type RhythmPhaseAnchor, type RhythmSectionTextKit } from "./rhythm-anchors";
import type { BVDAct, BVDActPart, BVDActor, BVDGeste, BVDTempo } from "./bellirith-valurn-rhythm-d";
import type { RhythmCharacterBubbles } from "./rhythm-bubbles";
import type { RhythmGesture, RhythmMotifStep, RhythmSectionDef } from "./rhythm-intimacy-engine";
import { RHYTHM_PROFILES, type RhythmProfile } from "./rhythm-profiles";

export type BVPartner = "bellirith" | "valurn";

type Phase = readonly [code: "m" | "b" | "f", label: string];
type Passage = { partner: BVPartner; start: number; phases: readonly Phase[] };

// Seulement les séquences jouées : les préludes, le congé de Bellirith, le
// second oui dans la galerie et les lendemains restent à lire hors du jeu.
// Suggestif : trois phases (une par séquence), motif fixe par partenaire, comportement d’origine.
// Explicite (Sésha, 8 décembre 2026, demande de Valentin) : même système que la voie D, une phase par acte
// écrit (deux par séquence, textes dans bellirith-valurn-intimacy-gestes.ts), cadence calée sur le geste.
const PASSAGES: Record<"a" | "b" | "c", readonly Passage[]> = {
  a: [{ partner: "bellirith", start: 7, phases: [["f", "À contretemps"], ["m", "Vous reprenez la main"], ["f", "Le dernier battement"]] }],
  b: [{ partner: "valurn", start: 7, phases: [["f", "Près du feu"], ["f", "Vous donnez la mesure"], ["f", "Ensemble"]] }],
  c: [
    { partner: "bellirith", start: 2, phases: [["m", "Dans le bain"], ["b", "Sur le lit"], ["f", "Le dernier battement"]] },
    { partner: "valurn", start: 8, phases: [["f", "Dans le fauteuil"], ["f", "Face à face"], ["f", "Une seconde vague"]] },
  ],
};

const GESTURES: Record<Phase[0], RhythmGesture> = { m: "main", b: "bouche", f: "frottement" };
const MOTIFS: Record<BVPartner, RhythmMotifStep[]> = {
  bellirith: [{ kind: "tap", beats: 1.5 }, { kind: "tap", beats: 0.5 }, { kind: "tap", beats: 1 }, { kind: "hold", beats: 2 }],
  valurn: [{ kind: "tap", beats: 1 }, { kind: "tap", beats: 1 }, { kind: "tap", beats: 1 }, { kind: "hold", beats: 2 }],
};
const B = (text: string): DialogueLine => ({ speaker: "Bellirith", text, intimateMood: "teasing" });
const V = (text: string): DialogueLine => ({ speaker: "Valurn", text });
const noBubbles: RhythmCharacterBubbles["voice"] = { main: [], bouche: [], langue: [], frottement: [], penetration: [] };
const baseBubbles = {
  voice: noBubbles, resisted: [], ceded: [], bordHeld: [], bordBroken: [], aura: [], call: [], relationNote: "",
};
const BUBBLES: Record<BVPartner, RhythmCharacterBubbles> = {
  bellirith: {
    ...baseBubbles,
    title: "À contretemps avec Bellirith",
    instruction: "Bellirith joue avec les temps : après le battement long, le suivant arrive plus vite. Suis les notes jusqu’au cercle et garde l’appui sur les tenues.",
    teases: [B("Tu peux reprendre sur la suivante."), B("Un battement de travers. Tant mieux.")],
    endings: {
      embrasement: { title: "Tu me suis toujours ?", lines: [B("J’ai essayé de te semer. Ça se voyait, hein ?")] },
      accord: { title: "Le même tempo", lines: [B("Garde encore un peu ce rythme-là.")] },
      tatonnement: { title: "Un temps pour souffler", lines: [B("J’ai poussé un peu vite. Viens là.")] },
    },
  },
  valurn: {
    ...baseBubbles,
    title: "La mesure de Valurn",
    instruction: "Valurn garde une pulsation régulière. Suivez les notes jusqu’au cercle et gardez l’appui sur les tenues.",
    teases: [V("Pas la peine de rattraper celle-là. Je vous attends.")],
    endings: {
      embrasement: { title: "D’un même élan", lines: [V("J’allais compter. J’ai oublié.")] },
      accord: { title: "Le même tempo", lines: [V("Restons comme ça un instant.")] },
      tatonnement: { title: "Un temps pour souffler", lines: [V("Prenez votre temps. Je suis bien ici.")] },
    },
  },
};

const PROFILES: Record<BVPartner, RhythmProfile> = {
  bellirith: {
    ...RHYTHM_PROFILES.bellirith, difficulty: "normal", behaviours: {}, resistanceWeight: 0, relationPenalty: 0,
  },
  // Aucun enregistrement de Valurn : ne jamais lui emprunter les voix de Bellirith ni de Hylee.
  valurn: {
    ...RHYTHM_PROFILES.bellirith, character: "valurn", difficulty: "normal",
    palette: { vive: "201,164,107", profonde: "80,46,25" }, voice: { dir: "", groups: {} },
    behaviours: {}, resistanceWeight: 0, relationPenalty: 0,
  },
};

export type BVRhythmPassage = RhythmKit & { character: BVPartner };

/* ---------- Explicite : une phase par acte, comme la voie D ---------- */
const part = (agent: BVDActor, geste: BVDGeste, cible: BVDActor): BVDActPart => ({ agent, cible, geste });
type Row = [main: BVDActPart, tempo: BVDTempo, second: BVDActPart | undefined, flag: "" | "bord" | "relay", mood: string, voice: string];
type ActRow = { main: BVDActPart; tempo: BVDTempo; second?: BVDActPart; flag: Row[3]; mood: string; voice: string };
const rows = (list: Row[]): ActRow[] => list.map(([main, tempo, second, flag, mood, voice]) => ({ main, tempo, ...(second ? { second } : {}), flag, mood, voice }));
const J = "joueur", BE = "bellirith", VA = "valurn";

/** Six actes par passage : qui fait quoi à qui, tempo, arrêt au bord ou vague, humeur du sprite, réplique pendant le jeu. */
export const BV_ABC_ACTS: Record<BVAbcPassageKey, readonly ActRow[]> = {
  "a-homme": rows([
    [part(BE, "chevauche", J), "lent", undefined, "", "haughty", "Regarde. Rien que regarder."],
    [part(BE, "chevauche", J), "moyen", part(J, "main", BE), "bord", "hungry", "Tu me le paieras. Continue."],
    [part(J, "langue", BE), "moyen", undefined, "relay", "sultry", "Là. Exactement là."],
    [part(J, "rein", BE), "lent", undefined, "", "hungry", "Plus profond. C’est un ordre."],
    [part(J, "rein", BE), "moyen", part(BE, "main", J), "bord", "hungry", "Encore. Encore, je te dis."],
    [part(J, "rein", BE), "vif", part(BE, "baiser", J), "", "sultry", "Maintenant. Avec moi."],
  ]),
  "a-femme": rows([
    [part(BE, "frotte", J), "lent", undefined, "", "hungry", "Sens-moi. Rien d’autre."],
    [part(J, "frotte", BE), "moyen", undefined, "bord", "hungry", "Plus fort, je t’en prie."],
    [part(J, "main", BE), "lent", undefined, "", "inviting", "Doucement. Non, pas doucement."],
    [part(J, "main", BE), "moyen", undefined, "relay", "sultry", "Ne t’arrête surtout pas maintenant."],
    [part(BE, "langue", J), "moyen", undefined, "", "hungry", "À moi, maintenant."],
    [part(BE, "main", J), "vif", part(J, "main", BE), "", "sultry", "Ensemble. Tout de suite."],
  ]),
  "b-homme": rows([
    [part(VA, "rein", J), "lent", part(VA, "main", J), "", "complice", "Dites-moi si je vais trop lentement. Je ne vous croirai pas."],
    [part(VA, "main", J), "moyen", undefined, "bord", "souffle-court", "Pas encore. Faites-moi confiance."],
    [part(J, "bouche", VA), "lent", undefined, "", "taquin", "Vous allez me faire perdre toute ma conversation."],
    [part(J, "main", VA), "moyen", undefined, "", "provocateur", "Prenez-moi comme il vous plaira."],
    [part(J, "rein", VA), "moyen", part(J, "main", VA), "relay", "sourire-essouffle", "Encore. Je retire tout ce que j’ai dit sur la mesure."],
    [part(J, "rein", VA), "vif", part(VA, "baiser", J), "", "yeux-fermes", "Avec vous. Maintenant."],
  ]),
  "b-femme": rows([
    [part(VA, "langue", J), "lent", undefined, "", "complice", "Laissez-moi apprendre. J’apprends lentement."],
    [part(VA, "rein", J), "moyen", undefined, "bord", "joute", "Dites-moi où. Je trouverai."],
    [part(J, "chevauche", VA), "lent", part(VA, "main", J), "", "provocateur", "Vous menez. J’adore être mené."],
    [part(J, "chevauche", VA), "moyen", undefined, "relay", "souffle-court", "Laissez venir. Je vous tiens."],
    [part(VA, "rein", J), "lent", part(VA, "baiser", J), "", "complice", "Comme ça. Rien que ça."],
    [part(VA, "rein", J), "vif", part(J, "main", VA), "", "yeux-fermes", "Avec vous, tout de suite."],
  ]),
  "c-homme-bellirith": rows([
    [part(BE, "chevauche", J), "lent", undefined, "", "hungry", "Ta règle ne dit rien de l’eau."],
    [part(BE, "chevauche", J), "moyen", part(J, "bouche", BE), "bord", "haughty", "Ta bouche. Encore."],
    [part(J, "langue", BE), "moyen", undefined, "relay", "sultry", "Ne t’avise pas de t’arrêter."],
    [part(J, "rein", BE), "moyen", part(J, "main", BE), "", "haughty", "Plus fort. Ta règle ne l’interdit pas."],
    [part(J, "rein", BE), "lent", undefined, "bord", "hungry", "Fais-moi attendre. Non. Si."],
    [part(J, "rein", BE), "vif", part(BE, "main", J), "", "sultry", "Maintenant, je te l’ordonne."],
  ]),
  "c-homme-valurn": rows([
    [part(VA, "bouche", J), "lent", undefined, "", "complice", "Laissez-moi faire. J’ai attendu mon tour."],
    [part(VA, "bouche", J), "moyen", undefined, "bord", "provocateur", "Pas tout de suite. Je n’ai pas fini d’écouter."],
    [part(J, "main", VA), "lent", undefined, "", "taquin", "Prenez votre temps. Je suis tout à vous."],
    [part(VA, "chevauche", J), "lent", part(J, "main", VA), "relay", "souffle-court", "Ne bougez pas. C’est moi qui mène, cette fois."],
    [part(J, "rein", VA), "moyen", part(J, "main", VA), "", "sourire-essouffle", "Encore. Plus loin."],
    [part(J, "rein", VA), "vif", part(VA, "main", J), "", "yeux-fermes", "Ensemble. Maintenant."],
  ]),
  "c-femme-bellirith": rows([
    [part(BE, "main", J), "lent", undefined, "", "inviting", "Laisse-toi faire. Une fois."],
    [part(BE, "main", J), "moyen", undefined, "bord", "haughty", "Attends. J’aime te voir attendre."],
    [part(BE, "langue", J), "moyen", part(J, "langue", BE), "", "hungry", "Goûte. Ne réfléchis pas."],
    [part(J, "langue", BE), "moyen", part(BE, "langue", J), "relay", "sultry", "Continue. Continue."],
    [part(J, "frotte", BE), "moyen", part(BE, "main", J), "", "hungry", "Sers-toi de moi. Je te le permets."],
    [part(J, "main", BE), "vif", part(BE, "main", J), "", "sultry", "Avec moi. Je le veux ensemble."],
  ]),
  "c-femme-valurn": rows([
    [part(J, "chevauche", VA), "lent", undefined, "", "complice", "Prenez tout votre temps. Je l’ai pris pour vous."],
    [part(VA, "main", J), "moyen", part(J, "chevauche", VA), "relay", "souffle-court", "Allez-y. Je ne vous lâche pas."],
    [part(VA, "rein", J), "lent", undefined, "", "complice", "Restez contre moi."],
    [part(J, "chevauche", VA), "moyen", undefined, "bord", "provocateur", "Vous êtes cruelle. Continuez."],
    [part(VA, "rein", J), "moyen", part(VA, "main", J), "", "sourire-essouffle", "Regardez-moi."],
    [part(VA, "rein", J), "vif", part(J, "baiser", VA), "", "yeux-fermes", "Venez. Je vous suis."],
  ]),
};

export function bvAbcPassageKey(voie: "a" | "b" | "c", sex: "homme" | "femme", partner: BVPartner): BVAbcPassageKey {
  return voie === "c" ? `c-${sex}-${partner}` : `${voie}-${sex}`;
}

/** Les actes d’un passage, placés sur leurs séquences (deux par séquence). */
export function bvAbcActs(voie: "a" | "b" | "c", sex: "homme" | "femme", partner: BVPartner, start: number): BVDAct[] {
  return BV_ABC_ACTS[bvAbcPassageKey(voie, sex, partner)].map((row, i) => ({
    ...row.main, chapter: start + Math.floor(i / 2), tempo: row.tempo, ...(row.second ? { second: row.second } : {}),
    ...(row.flag === "bord" ? { bord: true as const } : row.flag === "relay" ? { relay: true as const } : {}),
    bellirithMood: partner === "bellirith" ? row.mood : "",
    valurnMood: partner === "valurn" ? (row.mood as BVDValurnMood) : "complice",
    voice: partner === "bellirith" ? { speaker: "Bellirith", text: row.voice, intimateMood: row.mood } : { speaker: "Valurn", text: row.voice },
  }));
}

const ACT_CODE: Record<BVDGeste, RhythmPhaseCode> = { rein: "pp", chevauche: "pv", langue: "l", bouche: "b", main: "m", guide: "m", baiser: "m", frotte: "f" };
export const BV_ABC_EXPLICIT_INSTRUCTION: Record<BVPartner, string> = {
  bellirith: "Chaque note est un geste de l’acte en cours. Notes ◆ : Bellirith agit. Notes simples : c’est vous. Coups de rein, coups de langue, caresses et ondulations se tapent en mesure ; une tenue, c’est rester au fond ou s’attarder ; un silence, c’est l’arrêt au bord. Un raté n’enlève rien.",
  valurn: "Chaque note est un geste de l’acte en cours. Notes ● : Valurn agit. Notes simples : c’est vous. Coups de rein, coups de langue, va-et-vient et caresses se tapent en mesure ; une tenue, c’est rester au fond ou s’attarder ; un silence, c’est l’arrêt au bord. Un raté n’enlève rien.",
};

function bvAbcExplicitPassage(scene: BVIntimacyScene, chapters: DialogueLine[][], partner: BVPartner, start: number): BVRhythmPassage | undefined {
  if (scene.voie === "d") return undefined;
  const key = bvAbcPassageKey(scene.voie, scene.sex, partner);
  const phases = BV_ABC_GESTES[key];
  const acts = bvAbcActs(scene.voie, scene.sex, partner, start);
  const end = start + 2;
  const returnChapter = end + 1;
  if (returnChapter >= chapters.length) return undefined;
  const routeId = `bv-${scene.voie}-${partner}`;
  const profile = PROFILES[partner];
  const bubbles = BUBBLES[partner];
  const sections: RhythmSectionDef[] = [];
  const texts: RhythmSectionTextKit[] = [];
  const anchored: RhythmPhaseAnchor[] = [];
  for (const [i, act] of acts.entries()) {
    const chapter = chapters[act.chapter];
    const firstLength = phases[(act.chapter - start) * 2].length;
    const lines = i % 2 === 0 ? chapter.slice(0, firstLength) : chapter.slice(firstLength);
    if (!lines.length || chapter.length !== firstLength + phases[(act.chapter - start) * 2 + 1].length) return undefined;
    const [intro, ...rest] = lines;
    const span = Math.ceil(rest.length / 3);
    const tierLines = [rest.slice(0, span), rest.slice(span, span * 2), rest.slice(span * 2)];
    const gesture = bvActGesture(act.geste);
    sections.push({ id: `${routeId}-${act.chapter}-${i % 2 ? "b" : "a"}`, bpm: 60, strokes: 0, holds: [], holdBeats: 2, shake: act.geste === "rein" ? "profondeur" : "vertical", gesture });
    texts.push({
      chapter: act.chapter, label: "", cadence: "", intro, intimateMood: act.bellirithMood, gel: false, tierLines, strokes: [], voice: [],
      tiers: [tierLines[0][0] || intro, tierLines[1][0] || intro, tierLines[2][0] || intro],
    });
    anchored.push({ chapter: act.chapter, code: act.geste === "main" && act.agent === "joueur" ? "M" : ACT_CODE[act.geste], bord: Boolean(act.bord), ...(act.relay ? { relay: true } : {}) });
  }
  bvShapeActs(sections, texts, profile, acts);
  return {
    character: partner, anchor: { character: partner, context: routeId, routeId, sex: scene.sex, returnChapter, phases: anchored, noBaits: true },
    profile, bubbles, sections, start, end, returnChapter, bvActs: acts,
    scene: {
      id: `rythme-${routeId}-${scene.sex}-explicite`, routeId, title: bubbles.title, instruction: BV_ABC_EXPLICIT_INSTRUCTION[partner],
      controls: { keyboard: "Espace, J ou F : toucher et maintenir · Échap : pause", touch: "Touchez pour jouer · gardez le doigt sur une tenue" },
      sections: texts, teases: bubbles.teases, conclusions: bubbles.endings,
    },
  };
}

export function bvLegacyRhythm(scene: BVIntimacyScene, chapters: DialogueLine[][], mode: IntimacyMode): BVRhythmPassage[] {
  if (scene.voie === "d" || (mode !== "explicite" && mode !== "suggestif")) return [];
  if (mode === "explicite") return PASSAGES[scene.voie].flatMap(({ partner, start }) => bvAbcExplicitPassage(scene, chapters, partner, start) ?? []);
  return PASSAGES[scene.voie].flatMap(({ partner, start, phases }) => {
    const end = start + phases.length - 1;
    const returnChapter = end + 1;
    if (returnChapter >= chapters.length || phases.some((_, i) => !chapters[start + i]?.length)) return [];
    const routeId = `bv-${scene.voie}-${partner}`;
    const profile = PROFILES[partner];
    const bubbles = BUBBLES[partner];
    const motif = MOTIFS[partner];
    const cycle = motif.reduce((sum, step) => sum + step.beats, 0);
    const sections: RhythmSectionDef[] = [];
    const texts: RhythmSectionTextKit[] = [];
    const anchored = phases.map(([baseCode, label], i) => {
      const chapter = start + i;
      // Les séquences ont les mêmes numéros, mais Bellirith n’y mène pas
      // toujours les mêmes gestes selon le corps joué.
      const code = scene.sex === "homme" && partner === "bellirith" ? "f" : baseCode;
      const [intro, ...rest] = chapters[chapter];
      const gesture = GESTURES[code];
      const final = chapter === end;
      const bpm = (partner === "bellirith" ? [66, 74, 68] : [64, 70, 64])[i];
      const read = chapters[chapter].reduce((sec, line) => sec + rhythmReadSeconds(line, profile.captionMaxMs), 0);
      const n = Math.max(2, Math.ceil(read * 1.25 / (cycle * 60 / bpm)));
      const span = Math.ceil(rest.length / 3);
      const tierLines = [rest.slice(0, span), rest.slice(span, span * 2), rest.slice(span * 2)];
      sections.push({
        id: `${routeId}-${chapter}`, bpm, strokes: n * motif.length, motif, holds: [], holdBeats: 2, shake: "vertical", gesture,
        ...(final ? { ramp: { strokes: 4, toBpm: Math.round(bpm * 0.8), final: 2.4 } } : {}),
      });
      texts.push({
        chapter, label, cadence: final ? "la cadence retombe" : partner === "bellirith" ? "contretemps" : "pulsation régulière",
        intro, intimateMood: scene.bellirithMoods[chapter] || "", gel: false, tierLines, strokes: [], voice: [],
        tiers: [tierLines[0][0] || intro, tierLines[1][0] || intro, tierLines[2][0] || intro],
      });
      return { chapter, code: code as RhythmPhaseCode, bord: false };
    });
    return [{
      character: partner, anchor: { character: partner, context: routeId, routeId, sex: scene.sex, returnChapter, phases: anchored, noBaits: true },
      profile, bubbles, sections, start, end, returnChapter,
      scene: {
        id: `rythme-${routeId}-${scene.sex}-${mode}`, routeId, title: bubbles.title, instruction: bubbles.instruction,
        controls: { keyboard: "Espace, J ou F : toucher et maintenir · Échap : pause", touch: "Touchez pour jouer · gardez le doigt sur une tenue" },
        sections: texts, teases: bubbles.teases, conclusions: bubbles.endings, ...(mode === "suggestif" ? { suggestive: true } : {}),
      },
    }];
  });
}

export function bvLegacyValurnMood(scene: BVIntimacyScene, mode: IntimacyMode, chapter: number): BVDValurnMood | undefined {
  if (mode !== "explicite" && mode !== "suggestif") return undefined;
  if (scene.voie === "b" && chapter >= scene.revealChapter) {
    return (["complice", "taquin", "provocateur", "complice", "joute", "sourire-essouffle", "souffle-court", "yeux-fermes", "yeux-fermes", "complice"] as const)[chapter - scene.revealChapter];
  }
  if (scene.voie === "c" && chapter >= 8) return (["complice", "sourire-essouffle", "yeux-fermes"] as const)[chapter - 8];
  return undefined;
}
