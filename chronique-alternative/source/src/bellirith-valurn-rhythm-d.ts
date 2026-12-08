import type { DialogueLine } from "./game-data";
import type { BVDValurnMood } from "./bellirith-valurn-sprites-d";

/*
 * Voie D « La troisième chaise reste » · jeu de rythme Explicite calé sur les gestes (Sésha, 7 décembre 2026).
 *
 * Consigne de Valentin : le jeu suit le rapport, pas la musique. Chaque phase jouée correspond à un acte
 * précis du temps en cours (qui fait quoi à qui) ; la cadence des notes suit ce geste (coups de rein,
 * coups de langue, va-et-vient de la bouche, caresses, ondulation de celle ou celui qui chevauche), avec
 * ses accélérations, ses arrêts au bord et le sommet. Les sprites de Bellirith et de Valurn se déplacent
 * et bougent à chaque note selon leur rôle dans l’acte (bellirith-valurn-ui-d.tsx, bellirith-valurn.css).
 *
 * Six phases sur les temps x04 à x09 (index 3 à 8) ; le texte reprend à x10 (index 9). Le Suggestif garde
 * ses trois phases d’origine (rhythm-anchors.ts, BV_D_PHASES). Rien ici n’est un asset : aucune image n’est
 * créée ni modifiée, l’acte se lit par le texte, la mise en scène des sprites et le rythme.
 */

export type BVDActor = "bellirith" | "valurn" | "joueur";
/** Geste d’un acte : il choisit le motif de notes et l’animation des sprites. */
export type BVDGeste = "rein" | "chevauche" | "langue" | "bouche" | "main" | "guide" | "baiser" | "frotte";
export type BVDTempo = "lent" | "moyen" | "vif";
export type BVDActPart = { agent: BVDActor; cible: BVDActor; geste: BVDGeste };
export type BVDAct = BVDActPart & {
  /** Index du temps (séquence) joué. */
  chapter: number;
  tempo: BVDTempo;
  /** Acte simultané, plus discret (la dernière note de chaque motif lui revient). */
  second?: BVDActPart;
  /** Arrêt au bord écrit dans le texte : silence à tenir. */
  bord?: true;
  /** Sommet au milieu de la scène (relais) : petite montée puis tenue, la phase suivante reprend. */
  relay?: true;
  bellirithMood: string;
  valurnMood: BVDValurnMood;
  voice: DialogueLine;
};

export const BV_D_EXPLICIT_RHYTHM_CHAPTERS = [3, 4, 5, 6, 7, 8] as const;
export const BV_D_EXPLICIT_RETURN = 9;

const B = (text: string, intimateMood = "sultry"): DialogueLine => ({ speaker: "Bellirith", text, intimateMood });
const V = (text: string): DialogueLine => ({ speaker: "Valurn", text });
const part = (agent: BVDActor, geste: BVDGeste, cible: BVDActor): BVDActPart => ({ agent, cible, geste });
type Row = [part: BVDActPart, tempo: BVDTempo, second: BVDActPart | undefined, flags: "" | "bord" | "relay", bellirithMood: string, valurnMood: BVDValurnMood, voice: DialogueLine];
const acts = (rows: Row[]): BVDAct[] => rows.map(([main, tempo, second, flag, bellirithMood, valurnMood, voice], i) => ({
  ...main, chapter: BV_D_EXPLICIT_RHYTHM_CHAPTERS[i], tempo, ...(second ? { second } : {}),
  ...(flag === "bord" ? { bord: true as const } : flag === "relay" ? { relay: true as const } : {}), bellirithMood, valurnMood, voice,
}));

export const BV_D_ACTS: Record<"homme-hetero" | "homme-bi" | "femme-hetero" | "femme-bi", readonly BVDAct[]> = {
  "homme-hetero": acts([
    [part("bellirith", "bouche", "valurn"), "lent", part("joueur", "guide", "bellirith"), "", "hungry", "souffle-court", V("Plus lentement encore, et je vous dois une faveur.")],
    [part("joueur", "langue", "bellirith"), "moyen", part("valurn", "baiser", "bellirith"), "", "sultry", "complice", B("Encore. Ne t’avise pas de t’arrêter.", "hungry")],
    [part("valurn", "rein", "bellirith"), "lent", part("bellirith", "bouche", "joueur"), "relay", "hungry", "sourire-essouffle", B("Tenez-moi. Tous les deux.", "hungry")],
    [part("joueur", "rein", "bellirith"), "moyen", part("valurn", "main", "bellirith"), "", "sultry", "joute", B("Bouge. Maintenant.", "haughty")],
    [part("bellirith", "chevauche", "joueur"), "moyen", part("bellirith", "main", "valurn"), "bord", "haughty", "souffle-court", B("Un mot, et je reprends.", "haughty")],
    [part("valurn", "rein", "bellirith"), "vif", part("joueur", "rein", "bellirith"), "", "sultry", "souffle-court", B("Ensemble. Ne vous arrêtez pas.")],
  ]),
  "homme-bi": acts([
    [part("joueur", "bouche", "valurn"), "lent", part("bellirith", "bouche", "valurn"), "", "sultry", "souffle-court", V("Je déclare forfait. Continuez quand même.")],
    [part("valurn", "langue", "bellirith"), "moyen", part("bellirith", "main", "joueur"), "", "hungry", "complice", B("Regarde-le faire. Regarde-moi.", "hungry")],
    [part("joueur", "rein", "bellirith"), "moyen", part("bellirith", "bouche", "valurn"), "relay", "hungry", "provocateur", B("Jusqu’au fond. Encore.", "hungry")],
    [part("bellirith", "chevauche", "valurn"), "lent", part("joueur", "baiser", "valurn"), "bord", "haughty", "souffle-court", V("Respirez avec moi, {player}.")],
    [part("valurn", "main", "joueur"), "moyen", part("bellirith", "langue", "joueur"), "", "teasing", "sourire-essouffle", V("Même cadence. Ne me lâchez pas.")],
    [part("valurn", "rein", "bellirith"), "vif", part("bellirith", "bouche", "joueur"), "", "sultry", "souffle-court", B("Ensemble. Maintenant.")],
  ]),
  "femme-hetero": acts([
    [part("valurn", "langue", "joueur"), "lent", part("bellirith", "main", "valurn"), "", "sultry", "complice", V("Dites-moi si je vais trop lentement.")],
    [part("bellirith", "bouche", "valurn"), "lent", part("joueur", "bouche", "valurn"), "", "hungry", "souffle-court", B("À moi. Non, laisse, à moi.", "hungry")],
    [part("valurn", "rein", "bellirith"), "moyen", part("valurn", "main", "joueur"), "relay", "hungry", "sourire-essouffle", B("Plus fort, mon frère.", "hungry")],
    [part("valurn", "rein", "joueur"), "lent", part("bellirith", "guide", "valurn"), "", "teasing", "joute", V("Comme ça ? Dites-le-moi.")],
    [part("joueur", "chevauche", "valurn"), "moyen", part("bellirith", "baiser", "valurn"), "bord", "sultry", "souffle-court", V("Cruelles. Toutes les deux.")],
    [part("valurn", "rein", "joueur"), "vif", part("valurn", "main", "bellirith"), "", "sultry", "souffle-court", B("Maintenant, Valurn.")],
  ]),
  "femme-bi": acts([
    [part("valurn", "langue", "bellirith"), "moyen", part("joueur", "baiser", "bellirith"), "", "sultry", "complice", B("Ne lâche pas ma bouche.")],
    [part("bellirith", "bouche", "valurn"), "moyen", part("joueur", "main", "bellirith"), "bord", "hungry", "souffle-court", V("Encore un peu. Elle y est presque.")],
    [part("valurn", "rein", "joueur"), "moyen", part("joueur", "langue", "bellirith"), "relay", "hungry", "souffle-court", B("Je vous interdis de vous arrêter.", "hungry")],
    [part("valurn", "rein", "bellirith"), "lent", part("bellirith", "langue", "joueur"), "", "haughty", "joute", V("Je mène, pour une fois.")],
    [part("joueur", "chevauche", "valurn"), "moyen", part("valurn", "langue", "bellirith"), "bord", "sultry", "souffle-court", B("Au bord. Tiens-le là.")],
    [part("valurn", "rein", "joueur"), "vif", part("joueur", "main", "bellirith"), "", "sultry", "souffle-court", B("Tous les trois, maintenant.")],
  ]),
};

export function bvDActs(sex: "homme" | "femme", variant: "hetero" | "bi"): readonly BVDAct[] {
  return BV_D_ACTS[`${sex}-${variant}`];
}

const NAMES: Record<BVDActor, string> = { bellirith: "◆ Bellirith", valurn: "● Valurn", joueur: "vous" };
export const BV_D_GESTE_LABELS: Record<BVDGeste, string> = {
  rein: "coups de rein", chevauche: "chevauchée", langue: "coups de langue", bouche: "va-et-vient de la bouche", main: "caresses", guide: "main qui guide la cadence", baiser: "baiser", frotte: "frottements",
};
/** Libellé de phase : qui fait quoi à qui, lisible sans la couleur (◆ Bellirith, ● Valurn). */
export function bvDActLabel(act: BVDActPart): string {
  const agent = act.agent === "joueur" ? "Vous" : NAMES[act.agent];
  return `${agent} → ${NAMES[act.cible]} · ${BV_D_GESTE_LABELS[act.geste]}`;
}
export const BV_D_EXPLICIT_INSTRUCTION = "Chaque note est un geste de l’acte en cours. Notes ◆ : Bellirith agit. Notes ● : Valurn agit. Notes simples : c’est vous. Les coups de rein, les coups de langue et les va-et-vient se tapent en mesure ; une tenue, c’est rester au fond ou s’attarder ; un silence, c’est l’arrêt au bord. Un raté n’enlève rien.";
