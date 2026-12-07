import type { PlayerSex } from "./date-scenes";
import type { BVIntimacyScene, BVVoie } from "./bellirith-valurn-intimacy-kit";
import { BV_A_FEMME, BV_A_HOMME } from "./bellirith-valurn-intimacy-a";
import { BV_B_FEMME, BV_B_HOMME } from "./bellirith-valurn-intimacy-b";
import { BV_C_FEMME, BV_C_HOMME } from "./bellirith-valurn-intimacy-c";
import { BV_D_FEMME, BV_D_HOMME, BV_D_SCENES } from "./bellirith-valurn-intimacy-d";

export const BV_INTIMACY_SCENES: readonly BVIntimacyScene[] = [BV_A_FEMME, BV_A_HOMME, BV_B_FEMME, BV_B_HOMME, BV_C_FEMME, BV_C_HOMME];

/** Voie D, à part : huit séquences en Tendre et Suggestif, douze en Explicite, un choix de cadence et un jeu de rythme dédié. */
export { BV_D_SCENES };

export function bvIntimacyScene(voie: BVVoie, sex: PlayerSex): BVIntimacyScene {
  if (voie === "d") return sex === "homme" ? BV_D_HOMME : BV_D_FEMME;
  return BV_INTIMACY_SCENES.find((scene) => scene.voie === voie && scene.sex === sex) ?? BV_A_FEMME;
}
