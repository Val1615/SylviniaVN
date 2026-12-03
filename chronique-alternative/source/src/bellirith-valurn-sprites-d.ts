/*
 * Voie D · sprites de Valurn torse nu (module technique, exclu de l'enveloppe Studio).
 *
 * Sept PNG fournis par Valentin, copiés octet pour octet (seuls les noms changent ; empreintes
 * sha256 dans docs/BV_VOIE_D.md). Même cadrage en buste que ses sprites habillés ; la brûlure
 * est sur son flanc gauche, à droite de l'image, bas des côtes. Ces sprites ne servent qu'à la
 * voie D : Valurn n'entre pas dans le registre intime commun (INTIMATE_SPRITE_MOODS), ses autres
 * scènes restent donc inchangées.
 */

export const BV_D_VALURN_MOODS = ["joute", "taquin", "provocateur", "complice", "sourire-essouffle", "souffle-court", "yeux-fermes"] as const;
export type BVDValurnMood = (typeof BV_D_VALURN_MOODS)[number];

export function isBVDValurnMood(mood: string | undefined): mood is BVDValurnMood {
  return Boolean(mood) && (BV_D_VALURN_MOODS as readonly string[]).includes(mood!);
}

export function bvDValurnSpritePath(mood: BVDValurnMood): string {
  return `/assets/sprites-intimate/valurn/${mood}.png`;
}

/**
 * Humeur torse nu pendant le jeu de rythme, par phase : complice à la prise en main,
 * sourire essoufflé au croisement, souffle court à la retombée.
 */
export const BV_D_RHYTHM_VALURN: readonly BVDValurnMood[] = ["complice", "sourire-essouffle", "souffle-court"];
