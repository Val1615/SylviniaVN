import type { DateScene } from "./date-scenes";

const ROMANTIC_CHOICE: Readonly<Record<string, string>> = {
  "date-iriana-market": "dim-a",
  "date-iriana-ballroom": "dib-a",
};

export function irianaDateRomanceChosen(dateId: string, choiceId?: string): boolean {
  return typeof choiceId === "string" && ROMANTIC_CHOICE[dateId] === choiceId;
}

export function irianaDateContinuationReady(
  date: Pick<DateScene, "id" | "minDesire">,
  choiceId: string | undefined,
  desire: number,
  debugUnlock = false,
): boolean {
  return irianaDateRomanceChosen(date.id, choiceId) && (debugUnlock || desire >= (date.minDesire ?? 22));
}
