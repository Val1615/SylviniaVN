import type { DialogueLine } from "./game-data";
import { B, P, T, V } from "./bellirith-valurn-kit";
import { bvFindNpcClaim, bvFindPlayerClaim, bvIvresse, type BVActor, type BVNeverState, type BVNpc, type BVTurnRecord } from "./bellirith-valurn-never-game";

/**
 * Voie D « La troisième chaise reste » : déblocage et relance.
 *
 * La D naît de la partie elle-même. Trois conditions, toutes nécessaires :
 * 1. les deux voies individuelles sont ouvertes (critères A et B réutilisés tels quels) ;
 * 2. la partie, terminée, s’est emballée vers la fin, avec chacun des deux ;
 * 3. les trois ont bu et sont nettement désinhibés, sans avoir dépassé la plage.
 * Rien n’est lu sur la somme de la table : chaque convive est jugé sur son propre compteur.
 */

/** Seuils retenus (voir docs/BV_VOIE_D.md). */
export const BV_D_SEUILS = {
  /** Dernier mouvement : le dernier tiers des tours joués, jamais moins de trois tours. */
  mouvementMin: 3,
  mouvementPart: 3,
  /** Échanges significatifs avec chaque convive dans ce mouvement : provocations, ripostes et réactions cumulées. */
  echanges: 3,
  /**
   * Plage d’ivresse, par convive. Plancher : le palier « gris » de son propre barème (palier existant,
   * déjà proportionné à la version abrégée). Plafond : verres par tour de table joué, indépendant
   * du nombre de tours ; au-delà, la soirée a tourné à la beuverie et plus personne n’est en état de choisir.
   */
  plafondParTour: { player: 1, bellirith: 2.2, valurn: 2.2 } as Record<BVActor, number>,
} as const;

export type BVDCheckId = "voies" | "partie" | "style" | "bellirith" | "valurn" | "joueur" | "ivresse-bellirith" | "ivresse-valurn" | "ivresse-joueur" | "plafond";
export type BVDCheck = { id: BVDCheckId; label: string; ok: boolean };

/** Fenêtre du dernier mouvement (numéros de tours inclus). */
export function bvDMovement(never: Pick<BVNeverState, "round">) {
  const size = Math.max(BV_D_SEUILS.mouvementMin, Math.ceil(never.round / BV_D_SEUILS.mouvementPart));
  return { from: Math.max(1, never.round - size + 1), to: never.round };
}

/** Provocations, ripostes et réactions d’un convive avec le joueur pendant le dernier mouvement. */
export function bvDExchanges(never: BVNeverState, npc: BVNpc) {
  const { from } = bvDMovement(never);
  const last = never.log.filter((entry) => entry.round >= from && !entry.beat);
  const provocations = last.filter((entry) => entry.speaker === "player" && entry.target === npc).length;
  const ripostes = last.filter((entry) => entry.speaker === npc && entry.target === "player").length;
  // Réactions : le convive boit sur votre provocation, ou vous reconnaissez sa question.
  const reactions = last.filter((entry) => (entry.speaker === "player" && entry.target === npc && entry.drinkers.includes(npc))
    || (entry.speaker === npc && entry.target === "player" && (entry.answer === "acknowledge" || entry.drinkers.includes("player")))).length;
  return { provocations, ripostes, reactions, total: provocations + ripostes + reactions };
}

/** Le joueur a-t-il décroché ? Toutes les questions du mouvement esquivées, ou aucune provocation. */
function playerEngaged(never: BVNeverState) {
  const { from } = bvDMovement(never);
  const last = never.log.filter((entry) => entry.round >= from && !entry.beat);
  const asked = last.filter((entry) => entry.answer);
  const dodgedAll = asked.length > 0 && asked.every((entry) => entry.answer === "dodge");
  const provoked = last.some((entry) => entry.speaker === "player" && (entry.target === "bellirith" || entry.target === "valurn"));
  return provoked && !dodgedAll;
}

export type BVDContext = { pathA: boolean; pathB: boolean; never?: BVNeverState };

export function bvVoieDChecks(ctx: BVDContext): BVDCheck[] {
  const n = ctx.never;
  const done = Boolean(n?.completed);
  const style = n?.style;
  const ex = (npc: BVNpc) => (n && done ? bvDExchanges(n, npc) : undefined);
  const engaged = (npc: BVNpc) => { const e = ex(npc); return Boolean(e && e.provocations >= 1 && e.ripostes >= 1 && e.total >= BV_D_SEUILS.echanges); };
  const level = (actor: BVActor) => (n ? bvIvresse(n.drinks[actor], n.mode, actor) : "sobre");
  const rounds = Math.max(1, n?.round || 1);
  const underCeiling = Boolean(n) && (["bellirith", "valurn", "player"] as BVActor[]).every((actor) => n!.drinks[actor] <= BV_D_SEUILS.plafondParTour[actor] * rounds);
  return [
    { id: "voies", label: "Voies de Bellirith et de Valurn ouvertes", ok: ctx.pathA && ctx.pathB },
    { id: "partie", label: "Partie terminée", ok: done },
    { id: "style", label: "Style équilibré ou double provocateur", ok: done && (style === "equilibre" || style === "double-provocateur") },
    { id: "bellirith", label: "Échanges vifs avec Bellirith à la fin", ok: engaged("bellirith") },
    { id: "valurn", label: "Échanges vifs avec Valurn à la fin", ok: engaged("valurn") },
    { id: "joueur", label: "Vous n’avez pas décroché", ok: Boolean(n && done && playerEngaged(n)) },
    { id: "ivresse-bellirith", label: "Bellirith au moins grise", ok: done && level("bellirith") !== "sobre" },
    { id: "ivresse-valurn", label: "Valurn au moins gris", ok: done && level("valurn") !== "sobre" },
    { id: "ivresse-joueur", label: "Vous au moins gris", ok: done && level("player") !== "sobre" },
    { id: "plafond", label: "Personne au-delà de la plage d’ivresse", ok: done && underCeiling },
  ];
}

export function bvVoieDOpen(ctx: BVDContext) {
  return bvVoieDChecks(ctx).every((check) => check.ok);
}

/* ------------------------------------------------------------------------ */
/* La relance : une provocation réellement survenue pendant la partie        */
/* ------------------------------------------------------------------------ */

const claimText = (entry: BVTurnRecord) => entry.speaker === "player" ? bvFindPlayerClaim(entry.claimId)?.text : bvFindNpcClaim(entry.claimId)?.text;

/** Dernière provocation du joueur qui a fait boire ce convive (à défaut, la dernière qui le visait). */
export function bvDProvocation(never: BVNeverState | undefined, npc: BVNpc): string | undefined {
  if (!never) return undefined;
  const aimed = never.log.filter((entry) => entry.speaker === "player" && entry.target === npc && !entry.beat);
  const hit = [...aimed].reverse().find((entry) => entry.drinkers.includes(npc)) || aimed.at(-1);
  return hit ? claimText(hit) : undefined;
}

/** Dernière question de ce convive qui vous visait. */
export function bvDRiposte(never: BVNeverState | undefined, npc: BVNpc): string | undefined {
  if (!never) return undefined;
  const entry = [...never.log].reverse().find((record) => record.speaker === npc && record.target === "player" && !record.beat);
  return entry ? claimText(entry) : undefined;
}

/** Réplique de relance : la provocation citée est celle de cette partie précise. */
export function bvDRelance(never: BVNeverState | undefined): DialogueLine[] {
  const toB = bvDProvocation(never, "bellirith");
  const toV = bvDProvocation(never, "valurn");
  const fromV = bvDRiposte(never, "valurn");
  return [
    T("Bellirith attrape votre verre par erreur, goûte l’eau puis le repose trop près du bord. Vous le rattrapez. Elle rit avant même de s’excuser."),
    toB
      ? B(`Tu te rappelles ? « ${toB} » J’ai encore envie de te répondre.`, "seductive")
      : B("Tu m’as bien eue tantôt. Ne fais pas cette tête : j’ai dit tantôt, pas tout le temps.", "seductive"),
    V("Il restait un tour. Où est mon verre ?", "amused"),
    P("Dans votre main."),
    T("Valurn regarde sa main. Vous commencez à rire et renversez trois gouttes sur la table en vous resservant."),
    toV
      ? V(`Oui. Bon. Quand vous avez dit : « ${toV} », j’ai bu pour ne pas avoir à vous répondre.`, "amused")
      : fromV
        ? V(`J’aurais dû vous laisser finir quand j’ai demandé : « ${fromV} » On ne faisait plus grand cas des règles, à la fin.`, "amused")
        : V("J’ai bu pour ne pas avoir à vous répondre. Ça a plutôt bien marché jusqu’au dernier verre.", "amused"),
    B("Tu avais déjà ce sourire avant le vin. Tu faisais juste plus d’efforts pour le cacher.", "smirk"),
    V("Je ne vais pas me donner ce mal ce soir.", "charming"),
    P("Alors restez. Tous les deux. Je vais chercher une chaise qui ne penche pas."),
    B("Celle-là ne penche pas. Pose-la et viens, va.", "seductive"),
  ];
}
