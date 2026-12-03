import type { DialogueLine } from "./game-data";
import type { RhythmCharacterBubbles } from "./rhythm-bubbles";

/*
 * Jeu de rythme intime · bulles de Bellirith et Valurn ensemble (modifiables depuis le Studio), voie D.
 *
 * Trois phases : la prise en main (courte), le croisement de leurs deux cadences, la retombée.
 * Bellirith joue à contretemps (notes ◆), Valurn tient la pulsation puis prend à contre-pied
 * (notes ●). Un raté amène une pique ou une reprise plus douce, jamais une pénalité : le score
 * ne remplace aucun choix et ne touche à aucune relation. Bellirith tutoie, Valurn vouvoie.
 */

const B = (text: string, intimateMood: string): DialogueLine => ({ speaker: "Bellirith", text, intimateMood });
const V = (text: string): DialogueLine => ({ speaker: "Valurn", text });

const voice: DialogueLine[] = [
  B("Attends, c’est à toi.", "teasing"),
  V("Un, deux. Où en étais-je ?"),
  B("Tu fais ça exprès ?", "smug"),
  V("Maintenant. Vous y êtes ?"),
  B("Reprends. J’avais la tête ailleurs.", "sultry"),
  V("Ah, vous m’avez eu."),
];

export const BELLIRITH_VALURN_RHYTHM_BUBBLES: RhythmCharacterBubbles = {
  title: "Jeu de rythme à trois",
  instruction: "Vous menez, eux répondent. Notes ◆ : Bellirith, à contretemps, en avance ou en retard sur le temps. Notes ● : Valurn, une pulsation régulière qui, soudain, change d’appui. Les fenêtres restent les mêmes pour tous. Un raté n’enlève rien : ils vous taquinent, et la cadence reprend plus doucement.",
  voice: { main: voice, bouche: voice, langue: voice, frottement: voice, penetration: voice },
  teases: [
    B("Tu as perdu le fil ? Je le garde au chaud.", "teasing"),
    V("Doucement. On reprend à votre mesure."),
    B("Raté. Ça me plaît, figure-toi.", "smug"),
    V("Une mesure de grâce. Je l’offre, pour une fois."),
    B("Recommence. Je ne compte pas celle-là.", "inviting"),
  ],
  resisted: [], ceded: [], bordHeld: [], bordBroken: [], aura: [], call: [],
  endings: {
    embrasement: { title: "Vous menez la danse", lines: [B("Tu nous as eus. Tous les deux.", "sultry"), V("Je signe. Sans relire.")] },
    accord: { title: "Trois cadences, une mesure", lines: [V("Ni gagnant ni perdant. Le meilleur contrat."), B("Égalité. Je déteste. Presque.", "smug")] },
    tatonnement: { title: "Ils rient avec vous", lines: [B("Tu étais ailleurs. Avec nous, j’espère.", "teasing"), V("La mesure, on la retrouvera. Le reste, vous l’aviez.")] },
  },
  relationNote: "",
};
