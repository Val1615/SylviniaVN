import type { IntimacyMode } from "./date-scenes";
import type { DialogueLine } from "./game-data";
import type { BVIntimacyScene } from "./bellirith-valurn-intimacy-kit";
import type { BVDValurnMood } from "./bellirith-valurn-sprites-d";
import { rhythmReadSeconds, type RhythmKit, type RhythmPhaseCode, type RhythmSectionTextKit } from "./rhythm-anchors";
import type { RhythmCharacterBubbles } from "./rhythm-bubbles";
import type { RhythmGesture, RhythmMotifStep, RhythmSectionDef } from "./rhythm-intimacy-engine";
import { RHYTHM_PROFILES, type RhythmProfile } from "./rhythm-profiles";

export type BVPartner = "bellirith" | "valurn";

type Phase = readonly [code: "m" | "b" | "f", label: string];
type Passage = { partner: BVPartner; start: number; phases: readonly Phase[] };

// Seulement les séquences jouées : les préludes, le congé de Bellirith, le
// second oui dans la galerie et les lendemains restent à lire hors du jeu.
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

export function bvLegacyRhythm(scene: BVIntimacyScene, chapters: DialogueLine[][], mode: IntimacyMode): BVRhythmPassage[] {
  if (scene.voie === "d" || (mode !== "explicite" && mode !== "suggestif")) return [];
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
