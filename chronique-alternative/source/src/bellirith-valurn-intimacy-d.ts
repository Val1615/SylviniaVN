import type { PlayerSex } from "./date-scenes";
import type { IntimacyMode } from "./date-scenes";
import { b, p, v, type BVChapter, type BVIntimacyScene } from "./bellirith-valurn-intimacy-kit";
import { BV_D_EXPLICIT, BV_D_EXPLICIT_TEMPS, type BVDTemps } from "./bellirith-valurn-intimacy-d-explicite";
import { BV_D_EXPLICIT_RHYTHM_CHAPTERS } from "./bellirith-valurn-rhythm-d";

export { BV_D_EXPLICIT_TEMPS, type BVDTemps };

export type BVDVariant = "hetero" | "bi";
export const isBVDVariant = (value: unknown): value is BVDVariant => value === "hetero" || value === "bi";
export type BVDBranch = "pareille" | "ralentir" | "seconde";
export type BVDStop = "arret" | "seconde" | "bouton";
type Choice = { label: string; detail: string; lines: BVChapter };
type Eight = readonly [BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter, BVChapter];

export const BV_D_APPROACH: BVChapter = [
  "Vous ramenez la troisième chaise vers le feu. Un pied accroche le tapis et Bellirith part d’un rire qui la surprend elle-même.",
  b("Viens t’asseoir. Tu me donnes le tournis à tourner là."),
  v("C’est le troisième tour que je vous vois faire.", "amused"),
  p("J’en ai fait un."),
  v("Ah. Alors c’est le fauteuil qui bouge."),
  "Il se sert de l’eau, boit et laisse la carafe entre vous. Bellirith a cessé de rire. Elle attend votre réponse.",
];

export const BV_D_DECLINE: BVChapter = [
  p("Je vais en rester là pour ce soir."),
  b("D’accord. Attends, prends la carafe. Je m’en fais servir une autre."),
  v("Bonne nuit, {player}. Attention au tapis."),
  "Cette fois, vous levez bien le pied en passant.",
];

export function bvDApproachLabel(sex: PlayerSex, variant: BVDVariant) {
  if (sex === "homme") return variant === "bi" ? "Me rapprocher de Bellirith et de Valurn" : "Me rapprocher de Bellirith";
  return variant === "bi" ? "Me rapprocher de Valurn et de Bellirith" : "Me rapprocher de Valurn";
}

export type BVDExtras = {
  variant: BVDVariant;
  choiceAfter: number;
  rhythmChapters: readonly [number, number, number];
  branches: Record<BVDBranch, Choice>;
  seconde: { resume: Choice; stop: Choice };
  stop: Choice;
  stopped: BVChapter;
  /** Humeurs torse nu de Valurn par séquence (Tendre, Suggestif : huit séquences). */
  valurnMoods: readonly string[];
  /**
   * Explicite : texte dédié (douze temps, bellirith-valurn-intimacy-d-explicite.ts). Même choix (choiceAfter) ;
   * le jeu de rythme y couvre six actes (index 3 à 8, bellirith-valurn-rhythm-d.ts) au lieu de trois.
   */
  explicite: { temps: readonly BVDTemps[]; valurnMoods: readonly string[]; rhythmChapters: readonly number[] };
};
export type BVIntimacySceneD = BVIntimacyScene & { d: BVDExtras };

const VALURN_REVEAL = "Valurn déboutonne sa chemise. Le feu éclaire une ancienne brûlure sur son flanc gauche. Il laisse sa chemise sur le dossier.";
const REST: BVChapter = [
  "C’est votre rire qui réveille Valurn. Il ouvre un œil. Bellirith a tiré un coussin sous sa tête et vous n’avez pas la force de le lui reprendre.",
  v("Quelle heure est-il ?"),
  b("Tu veux vraiment recommencer à compter ?"),
];
const END: BVChapter = [
  b("Demain, dis-lui que j’ai tenu plus longtemps."),
  v("Vous voyez ? Elle prépare déjà sa déposition."),
  p("Demain, je demande deux versions. Ce soir, passez-moi l’eau."),
  "Vous buvez à même la carafe. Il reste une gorgée au fond ; pour cette fois, personne ne se dispute pour l’avoir.",
];

const HOMME_HETERO: Eight = [
  ["Valurn se rapproche du fauteuil de Bellirith. Vous lui demandez sa main et elle vous présente l’autre, avec un sourire.", b("Vous vous êtes concertés ?"), p("Non."), v("Pas encore.")],
  ["Bellirith vous offre sa joue. Au dernier instant, elle tourne la tête et vous embrasse. De l’autre côté du fauteuil, Valurn lui demande de lui souffler ce qu’elle veut."],
  [v("Si vous nous disiez ce qui vous ferait plaisir, ma sœur ?"), b("Qu’on arrête de parler de moi comme si j’étais sortie."), "Elle éclate de rire avant d’avoir fini. Vous laissez Valurn lui répondre et revenez près d’elle."],
  ["Vous demandez à Bellirith de vous regarder. Valurn renonce à sa réplique et lui laisse le temps de vous répondre.", b("Oui, je t’écoute. Profites-en.")],
  ["Vous embrassez Bellirith. Valurn, à sa demande, reprend à mi-voix le pari qu’elle lui a fait perdre. Elle rit contre votre joue et lui demande de continuer.", b("Tu vois ? À deux, vous arrivez presque à me faire taire.")],
  ["Bellirith pose un doigt sur vos lèvres et fait signe à Valurn de rester. Vous vous taisez tous les deux. Elle vous garde près d’elle.", b("Voilà. Là, je vous ai.")],
  REST, END,
];

const HOMME_BI: Eight = [
  ["Valurn se rapproche du fauteuil de Bellirith. Vous tendez la main à Bellirith au même moment. Elle vous tire vers elle et fait signe à Valurn de rester.", b("Avancez. J’ai dit avancez, pas discutez.")],
  ["Vous embrassez Bellirith. Valurn lui répond à mi-voix quand elle lui réclame sa dernière mise. Puis vous croisez le regard de Valurn. Il commence une phrase, oublie de la finir."],
  [b("Si vous continuez à vous regarder comme ça, il va me falloir un deuxième fauteuil."), v("Je vous regardais, oui.", "charming"), p("Je sais. Restez près de moi.")],
  ["Vous demandez à Bellirith de ne pas bouger. Elle jette son coussin par terre et vous offre sa place sur l’accoudoir.", b("Tu peux demander mieux que ça."), p("D’accord. Reste avec nous.")],
  ["Vous prenez la main de Valurn. Il serre doucement vos doigts quand vous le regardez.", p("Je peux vous embrasser ?"), v("Oui. J’allais vous le demander."), "Vous l’embrassez. Il vous rend votre baiser. Bellirith ramasse son coussin et se rassoit tout près de vous."],
  [b("Je reprends ma place, si ça ne t’ennuie pas."), "Vous vous tournez vers Bellirith et lui ouvrez le bras. Elle vient s’y blottir. Valurn vous rend votre main à regret, puis la reprend quand vous la lui offrez."],
  REST, END,
];

const FEMME_HETERO: Eight = [
  ["Valurn s’installe entre les deux fauteuils, de façon à pouvoir vous parler à toutes les deux.", v("Vous avez passé la soirée à me faire boire. À mon tour de poser les questions."), b("Pose celle que tu as en tête, pour changer.")],
  ["Valurn se penche vers vous. Sa bouche s’arrête à un souffle de la vôtre et il attend votre signe. Bellirith se cale dans son fauteuil, impatiente, en faisant rouler une bague sur l’accoudoir."],
  [v("J’ai envie que vous restiez."), p("Alors dites-le un peu moins loin."), "Il se rapproche trop vite, heurte l’accoudoir et rit en même temps que vous. Bellirith pousse du pied le tabouret qui l’encombre."],
  ["Votre main retient Valurn par la manche. Quand il essaie de reprendre la parole, vous lui faites signe d’attendre.", p("J’ai deux mots à vous dire avant que vous recommenciez.")],
  ["Valurn se laisse ramener près de vous. Vous l’embrassez. Quand Bellirith réclame son tour, il lui répond à voix basse depuis sa place, puis attend vos deux réponses sans reculer.", b("C’est ça, continue. Tu commençais à bien t’en sortir.")],
  ["Valurn laisse tomber sa repartie, qui traîne un peu trop. Bellirith rit ; de votre côté, vous reprenez la main de Valurn. Il reste entre les deux fauteuils.", v("Je vous écoute. Toutes les deux.")],
  REST, END,
];

const FEMME_BI: Eight = [
  ["Valurn ramène son fauteuil près du vôtre. Il prend votre main quand vous la lui offrez et se tourne vers Bellirith, qui n’a pas bougé.", v("J’ai quelque chose à vous demander, à toutes les deux."), b("Pourvu que ce ne soit pas l’heure.")],
  ["Vous laissez Valurn vous embrasser. Vous accrochez le regard de Bellirith par-dessus son épaule. Elle manque de poser son verre dans le vide, le rattrape et vous sourit."],
  [p("Approche, toi aussi."), b("Tu me le demandes à moi ?"), p("Depuis que je te regarde, oui."), "Bellirith repose le verre, cette fois au milieu de la table. Valurn se décale juste assez pour lui faire de la place."],
  ["Vous demandez à Valurn de vous laisser un instant. Il garde votre main jusqu’à ce que vous ouvriez les doigts. Bellirith reste debout devant vous.", b("Tu peux recommencer. Je t’ai très bien entendue la première fois.")],
  ["Vous tendez la main à Bellirith.", p("J’ai envie de t’embrasser."), b("Alors oui. Et cette fois, regarde-moi."), "Elle se penche vers vous et vous rend votre baiser. À côté de vous, Valurn ne dit rien. Il a enfin trouvé une bonne raison de se taire."],
  ["Bellirith s’assied près de vous. Valurn vous offre sa main à nouveau et vous la prenez. Vous vous décalez pour faire de la place sans renvoyer Bellirith de l’autre côté du fauteuil.", v("Je peux rester là ?"), p("Bien sûr.")],
  REST, END,
];

function buildD(sex: PlayerSex, variant: BVDVariant): BVIntimacySceneD {
  const male = sex === "homme";
  const two = variant === "bi";
  const beats = male ? (two ? HOMME_BI : HOMME_HETERO) : (two ? FEMME_BI : FEMME_HETERO);
  const x = BV_D_EXPLICIT[`${sex}-${variant}`];
  const opening: BVChapter = [
    p(male
      ? (two ? "Oui. Bellirith, j’ai envie de rester près de toi. Valurn, de vous aussi." : "Oui. Bellirith, j’ai envie de rester près de toi.")
      : (two ? "Oui. Valurn, restez près de moi. Toi aussi, Bellirith." : "Oui. Valurn, j’ai envie que vous restiez près de moi.")),
    b(male ? "Je reste. Et j’aime qu’on me le demande comme ça." : two ? "Je reste. Redis-moi ça plus tard, que je sois sûre de l’avoir bien entendu." : "Je reste aussi. Tu nous fais une place, {player} ?"),
    v("Je reste. Et si l’un de nous dit « une seconde », on s’arrête.", "neutral"),
    p("D’accord."),
  ];
  return {
    id: `bv-d-${sex}`, voie: "d", sex,
    title: "La troisième chaise reste",
    detail: "Salon de musique du palais · Il reste une gorgée au fond de la carafe.",
    background: "algratal-music-room", music: "intimate",
    revealChapter: 1,
    opening,
    // Positions et humeurs de Bellirith : par séquence explicite (douze temps).
    positions: x.positions,
    bellirithMoods: x.bellirithMoods,
    chapters: {
      tendre: beats,
      suggestif: beats.map((chapter, i) => i === 1 ? [VALURN_REVEAL, ...chapter] : chapter),
      explicite: x.chapters.map((chapter, i) => i === 1 ? [VALURN_REVEAL, ...chapter] : chapter),
      ellipse: [
        [male ? "Bellirith vous rapproche de son fauteuil. Valurn reste près d’elle." : "Valurn rapproche son fauteuil des vôtres."],
        [two ? (male ? "Valurn prend votre main quand vous la lui tendez." : "Bellirith se tourne vers vous quand vous l’appelez.") : "Le chandelier s’éteint."],
        ["Plus tard, vous cherchez la carafe par terre.", v("Je la tiens."), b("C’est le chandelier, ça.")],
      ],
    },
    d: {
      variant, choiceAfter: 2, rhythmChapters: [3, 4, 5],
      branches: {
        pareille: {
          label: "Reprendre la main", detail: "Vous donnez le prochain mouvement.",
          lines: [p("Attendez. C’est moi qui commence."), b("Vas-y. Je te regarde.")],
        },
        ralentir: {
          label: "Ralentir", detail: "Ils vous laissent donner le tempo.",
          lines: [p("Doucement. Laissez-moi souffler."), v("Bien sûr."), "Valurn recule d’un pas. Bellirith se rassoit et vous laisse l’espace."],
        },
        seconde: {
          label: "« Une seconde. »", detail: "Tout s’arrête, à l’instant.",
          lines: [p("Une seconde."), "Tout s’arrête. Bellirith retire sa main. Valurn recule et pousse la carafe vers vous.", b("Prends-en deux.", "thoughtful")],
        },
      },
      seconde: {
        resume: { label: "Reprendre", detail: "Ils attendent votre premier geste.", lines: [p("C’est bon. On reprend ?"), b("Si tu veux."), v("Oui. À votre rythme.")] },
        stop: { label: "En rester là", detail: "La nuit s’arrête ici.", lines: [p("Finalement, je vais en rester là.")] },
      },
      stop: { label: "Arrêter ici", detail: "La nuit s’arrête ici.", lines: [p("Je préfère qu’on s’arrête.")] },
      stopped: [b("D’accord."), v("Je vous laisse la carafe. Vous voulez que j’ouvre la porte ?"), "Le salon retrouve le bruit du feu."],
      valurnMoods: ["", "taquin", "joute", "complice", "sourire-essouffle", "souffle-court", "yeux-fermes", "provocateur"],
      explicite: { temps: BV_D_EXPLICIT_TEMPS, valurnMoods: x.valurnMoods, rhythmChapters: BV_D_EXPLICIT_RHYTHM_CHAPTERS },
    },
  };
}

export const BV_D_FEMME = buildD("femme", "hetero");
export const BV_D_HOMME = buildD("homme", "hetero");
const BV_D_FEMME_BI = buildD("femme", "bi");
const BV_D_HOMME_BI = buildD("homme", "bi");
export const BV_D_SCENES: readonly BVIntimacySceneD[] = [BV_D_FEMME, BV_D_HOMME, BV_D_FEMME_BI, BV_D_HOMME_BI];

/** Humeurs de Valurn torse nu selon le mode : l’Explicite a ses douze temps, les autres modes huit. */
export function bvDValurnMoods(scene: BVIntimacySceneD, mode: IntimacyMode): readonly string[] {
  return mode === "explicite" ? scene.d.explicite.valurnMoods : scene.d.valurnMoods;
}

export function bvDIntimacyScene(sex: PlayerSex, variant: BVDVariant): BVIntimacySceneD {
  return sex === "homme" ? (variant === "bi" ? BV_D_HOMME_BI : BV_D_HOMME) : (variant === "bi" ? BV_D_FEMME_BI : BV_D_FEMME);
}
