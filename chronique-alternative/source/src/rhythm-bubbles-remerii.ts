import type { DialogueLine } from "./game-data";
import type { RhythmCharacterBubbles } from "./rhythm-bubbles";

/*
 * Jeu de rythme intime · bulles de Remerii (modifiables depuis le Studio).
 *
 * Précise et directe : elle mesure, note la régularité plutôt que la perfection et assume
 * son désir sans détour. Vouvoiement, vocabulaire d'expérience (hypothèse, mesure, résultat),
 * bulles de deux à huit mots, jamais une phrase de la scène écrite réécrite.
 */

const R = (text: string, intimateMood: string): DialogueLine => ({ speaker: "Remerii", text, intimateMood });

export const REMERII_RHYTHM_BUBBLES: RhythmCharacterBubbles = {
  title: "Jeu de rythme",
  instruction: "Remerii mesure plus qu'elle ne juge : gardez des coups réguliers, même imparfaits, elle le remarque. Dehors, elle retient sa voix. Au sommet, tenez l'appui jusqu'au bout.",
  voice: {
    main: [R("Gardez cette mesure.", "languid"), R("Régulier. C'est noté.", "smirk"), R("Encore une fois, identique.", "smirk")],
    bouche: [R("Laissez-moi compter.", "smirk"), R("Votre souffle me renseigne.", "smirk"), R("Hypothèse confirmée.", "smirk")],
    langue: [R("Là. Ne déplacez rien.", "calm"), R("Exactement ce point.", "calm"), R("Ne changez pas la courbe.", "languid")],
    frottement: [R("Pas encore. Patience.", "smirk"), R("Je choisis l'angle.", "smirk"), R("Plus près. Voilà.", "languid")],
    penetration: [R("Gardez cette mesure.", "languid"), R("Plus profond.", "languid"), R("Résultat satisfaisant.", "smirk"), R("Restez au fond.", "calm")],
  },
  teases: [
    R("Écart notable. Reprenez.", "strict"),
    R("Vous avez perdu le compte.", "smirk"),
    R("Recommençons à la mesure.", "strict"),
    R("Je n'ai pas demandé de variation.", "smirk"),
  ],
  resisted: [R("Bien. Aucune précipitation.", "smirk")],
  ceded: [R("Trop tôt. Je le note.", "strict")],
  bordHeld: [R("Maîtrise remarquable.", "smirk")],
  bordBroken: [R("Vous anticipez. Dommage.", "strict")],
  aura: [R("Accélérez. Un peu.", "languid")],
  call: [R("À vous de répondre.", "smirk")],
  mesure: [R("Écart minime. Excellent.", "smirk"), R("Cette régularité me plaît.", "languid"), R("Gardez exactement ce tempo.", "calm")],
  endings: {
    embrasement: { title: "Hypothèse confirmée", lines: [R("Résultat au-delà de mes prévisions.", "languid")] },
    accord: { title: "Résultat satisfaisant", lines: [R("Satisfaisant. Je propose une seconde mesure.", "smirk")] },
    tatonnement: { title: "Résultat insuffisant", lines: [R("Résultat insuffisant. Nous recommencerons.", "strict")] },
  },
  relationNote: "Remerii mesure tout, l'à-peu-près aussi : votre lien en garde la trace.",
};
