import { estimatedOneRepMax } from "./oneRepMax";

export interface Suggestion {
  weightKg: number;
  reps: number;
}

const WEIGHT_INCREMENT = 2.5;
const REPS_LOW = 8;
const REPS_HIGH = 12;
const RPE_EASY = 7;
const RPE_HARD = 9;

export function suggestNext(
  recent: { weightKg: number; reps: number; rpe?: number | null }[]
): Suggestion | null {
  if (recent.length === 0) return null;

  const withE1rm = recent.map((r) => ({ ...r, e1rm: estimatedOneRepMax(r.weightKg, r.reps) }));
  const best = withE1rm.reduce((a, b) => (b.e1rm > a.e1rm ? b : a));
  const atBestWeight = withE1rm.filter((r) => r.weightKg === best.weightKg);
  const topSetAtBestWeight = atBestWeight.reduce((a, b) => (b.reps > a.reps ? b : a));
  const maxRepsAtBestWeight = topSetAtBestWeight.reps;
  const rpe = topSetAtBestWeight.rpe ?? null;

  const easy = rpe != null && rpe <= RPE_EASY;
  const hard = rpe != null && rpe >= RPE_HARD;

  if (hard && maxRepsAtBestWeight < REPS_HIGH) {
    return { weightKg: best.weightKg, reps: maxRepsAtBestWeight };
  }

  if (maxRepsAtBestWeight >= REPS_HIGH || (easy && maxRepsAtBestWeight >= REPS_HIGH - 1)) {
    return { weightKg: best.weightKg + WEIGHT_INCREMENT, reps: REPS_LOW };
  }

  const step = easy ? 2 : 1;
  return { weightKg: best.weightKg, reps: Math.min(maxRepsAtBestWeight + step, REPS_HIGH) };
}
